/* ============================================================================
 * RoadSense V4 — Data Persistence & API Abstraction Layer
 *
 * Supports:
 * 1. Centralized backend via Netlify Functions (when deployed with Supabase/PostgreSQL)
 * 2. Local browser demonstration mode (localStorage) with strict separation
 *    between real/local submissions and synthetic demonstration data.
 * ============================================================================ */

(function (root) {
  'use strict';

  const Config = root.RoadSenseConfig;
  const Scoring = root.RoadSenseScoring;

  let cachedScoringKey = null;
  let activeSubmissionPromise = null;
  let lastBackendMode = 'local-demo';

  async function loadScoringKey() {
    if (cachedScoringKey) return cachedScoringKey;
    const res = await fetch('data/scoring-key.json', { cache: 'no-cache' });
    if (!res.ok) {
      throw new Error('Unable to load scoring key (HTTP ' + res.status + ').');
    }
    cachedScoringKey = await res.json();
    return cachedScoringKey;
  }

  function generateSubmissionId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return 'RS4-' + crypto.randomUUID().slice(0, 8).toUpperCase();
    }
    return 'RS4-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
  }

  function readJsonStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeJsonStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function hasProcessedToken(token) {
    if (!token) return false;
    const tokens = readJsonStorage(Config.storageKeys.submittedTokens, {});
    return Boolean(tokens[token]);
  }

  function markProcessedToken(token, record) {
    if (!token) return;
    const tokens = readJsonStorage(Config.storageKeys.submittedTokens, {});
    tokens[token] = record.submissionId;
    const keys = Object.keys(tokens);
    if (keys.length > 50) {
      delete tokens[keys[0]];
    }
    writeJsonStorage(Config.storageKeys.submittedTokens, tokens);
  }

  async function submitAssessment(payload) {
    if (activeSubmissionPromise) {
      return activeSubmissionPromise;
    }

    activeSubmissionPromise = (async function () {
      const respondentCheck = Scoring.validateRespondentDetails(payload.respondent, Config);
      if (!respondentCheck.valid) {
        const firstErr = Object.values(respondentCheck.errors)[0] || 'Invalid respondent details.';
        throw new Error(firstErr);
      }

      if (payload.submissionToken && hasProcessedToken(payload.submissionToken)) {
        const last = getLastResult();
        if (last) return last;
        throw new Error('This assessment has already been submitted.');
      }

      if (Config.persistenceMode !== 'local') {
        try {
          const apiRes = await fetch(Config.apiBasePath + '/submit-assessment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              submissionToken: payload.submissionToken,
              respondent: respondentCheck.sanitized,
              answers: payload.answers
            })
          });
          if (apiRes.ok) {
            const serverRecord = await apiRes.json();
            lastBackendMode = 'centralized-api';
            markProcessedToken(payload.submissionToken, serverRecord);
            saveLastResult(serverRecord);
            return serverRecord;
          }
          if (Config.persistenceMode === 'api') {
            const errBody = await apiRes.json().catch(function () { return {}; });
            throw new Error(errBody.error || 'Centralized submission failed (HTTP ' + apiRes.status + ').');
          }
        } catch (err) {
          if (Config.persistenceMode === 'api') throw err;
        }
      }

      const scoringKey = await loadScoringKey();
      const result = Scoring.calculateAssessment(payload.answers, scoringKey, Config);
      const s = respondentCheck.sanitized;

      const record = {
        submissionId: generateSubmissionId(),
        submissionToken: payload.submissionToken || null,
        submittedAt: new Date().toISOString(),
        isDemoData: false,
        storageMode: 'local-demo',
        respondent: {
          fullName: s.fullName,
          employeeId: s.employeeId,
          position: s.position,
          positionOther: s.positionOther,
          positionLabel: s.positionLabel,
          department: s.department,
          departmentOther: s.departmentOther,
          departmentLabel: s.departmentLabel,
          shift: s.shift,
          shiftOther: s.shiftOther,
          shiftLabel: s.shiftLabel
        },
        questionnaireVersion: result.questionnaireVersion,
        scoringVersion: result.scoringVersion,
        answers: result.answers,
        scores: result.scores,
        profileCodes: result.profileCodes,
        profileCodeCounts: result.profileCodeCounts,
        totalScore: result.totalScore,
        maxScore: result.maxScore,
        rawPercentage: result.rawPercentage,
        percentage: result.percentage,
        classification: result.classification,
        intervention: result.intervention,
        triggerAnalysis: result.triggerAnalysis
      };

      const existing = readJsonStorage(Config.storageKeys.submissions, []);
      existing.unshift(record);
      writeJsonStorage(Config.storageKeys.submissions, existing);

      lastBackendMode = 'local-demo';
      markProcessedToken(payload.submissionToken, record);
      saveLastResult(record);
      return record;
    })();

    try {
      return await activeSubmissionPromise;
    } finally {
      activeSubmissionPromise = null;
    }
  }

  function saveLastResult(record) {
    try {
      sessionStorage.setItem(Config.storageKeys.lastResult, JSON.stringify(record));
    } catch (_) {}
  }

  function getLastResult() {
    try {
      const raw = sessionStorage.getItem(Config.storageKeys.lastResult);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  async function getSubmissions(options) {
    const opts = options || {};
    const includeDemo = Boolean(opts.includeDemo);
    const authToken = opts.authToken || '';

    if (Config.persistenceMode !== 'local' && authToken && !includeDemo) {
      try {
        const res = await fetch(Config.apiBasePath + '/get-submissions', {
          headers: { Authorization: 'Bearer ' + authToken }
        });
        if (res.ok) {
          const data = await res.json();
          lastBackendMode = 'centralized-api';
          return {
            mode: 'centralized-api',
            records: Array.isArray(data.records) ? data.records : []
          };
        }
      } catch (_) {
        if (Config.persistenceMode === 'api') {
          throw new Error('Unable to reach centralized database API.');
        }
      }
    }

    lastBackendMode = 'local-demo';
    const realLocal = readJsonStorage(Config.storageKeys.submissions, []);
    const demoLocal = includeDemo ? readJsonStorage(Config.storageKeys.demoSubmissions, []) : [];
    return {
      mode: 'local-demo',
      records: realLocal.concat(demoLocal),
      realCount: realLocal.length,
      demoCount: readJsonStorage(Config.storageKeys.demoSubmissions, []).length
    };
  }

  async function loadSyntheticDemoData() {
    const scoringKey = await loadScoringKey();
    const positions = Config.positions;
    const departments = Config.departments;
    const shifts = Config.shifts;

    const profiles = [
      { name: 'Ahmad Faris bin Rahman', id: '001042', posId: 'SUPERVISOR', deptId: 'PRESS', shiftCode: 'SYIF_A', bias: 'high' },
      { name: 'Nurul Huda binti Ismail', id: '001185', posId: 'EXEC_ENGINEER', deptId: 'SHE', shiftCode: 'G1', bias: 'high' },
      { name: 'Mohd Khairul bin Salleh', id: '002019', posId: 'TEAM_LEADER', deptId: 'BODY', shiftCode: 'SYIF_B', bias: 'mid-high' },
      { name: 'Siti Aishah binti Razak', id: '002314', posId: 'TECHNICIAN', deptId: 'PAINT_BUMPER', shiftCode: 'SYIF_B', bias: 'mid-high' },
      { name: 'Rajesh Kumar a/l Subramaniam', id: '003088', posId: 'TM_NON_EXEC', deptId: 'LOGISTICS', shiftCode: 'SYIF_N', bias: 'mid' },
      { name: 'Tan Wei Ming', id: '003412', posId: 'ENG_TECH_LEADER_SNR_ENG', deptId: 'ENGINE', shiftCode: 'G2', bias: 'mid' },
      { name: 'Muhammad Haziq bin Zulkifli', id: '004120', posId: 'TM_NON_EXEC', deptId: 'ASSY', shiftCode: 'SYIF_A', bias: 'mid-low' },
      { name: 'Lim Jia Yi', id: '004509', posId: 'ASST_MANAGER', deptId: 'VQC', shiftCode: 'G3', bias: 'low' },
      { name: 'Zainal Abidin bin Yusof', id: '005003', posId: 'TEAM_LEADER', deptId: 'MTAD', shiftCode: 'SYIF_N', bias: 'mid-low' },
      { name: 'Fatin Nabila binti Omar', id: '005290', posId: 'EXEC_ENGINEER', deptId: 'HR', shiftCode: 'G1', bias: 'high' },
      { name: 'Suresh a/l Raman', id: '006011', posId: 'TECHNICIAN', deptId: 'RND', shiftCode: 'OTHERS', shiftOther: 'Normal Day', bias: 'mid-high' },
      { name: 'Amirul Hakim bin Azman', id: '006477', posId: 'TM_NON_EXEC', deptId: 'PPC_PCD', shiftCode: 'SYIF_N', bias: 'very-low' }
    ];

    function pickAnswerForBias(qScores, bias, seed) {
      const sorted = Object.entries(qScores).sort(function (a, b) { return b[1] - a[1]; });
      if (bias === 'high') return sorted[seed % 5 === 0 ? 1 : 0][0];
      if (bias === 'mid-high') return sorted[seed % 3 === 0 ? 0 : 1][0];
      if (bias === 'mid') return sorted[seed % 2 === 0 ? 1 : 2][0];
      if (bias === 'mid-low') return sorted[seed % 3 === 0 ? 2 : 3][0];
      if (bias === 'low') return sorted[seed % 4 === 0 ? 2 : 3][0];
      return sorted[3][0];
    }

    const now = Date.now();
    const generated = profiles.map(function (p, idx) {
      const answers = {};
      for (let q = 1; q <= 30; q++) {
        const qScores = scoringKey.questions[String(q)].scores;
        answers[String(q)] = pickAnswerForBias(qScores, p.bias, idx * 7 + q);
      }
      const res = Scoring.calculateAssessment(answers, scoringKey, Config);
      const posObj = positions.find(function (x) { return x.id === p.posId; }) || positions[0];
      const deptObj = departments.find(function (x) { return x.id === p.deptId; }) || departments[0];
      const shiftObj = shifts.find(function (x) { return x.code === p.shiftCode; }) || shifts[0];
      const shiftLabel = shiftObj.isOther && p.shiftOther ? 'Others: ' + p.shiftOther : shiftObj.label;

      return {
        submissionId: 'DEMO-' + String(idx + 1).padStart(3, '0'),
        submittedAt: new Date(now - (idx + 1) * 3600 * 1000 * 5).toISOString(),
        isDemoData: true,
        storageMode: 'local-demo-synthetic',
        respondent: {
          fullName: p.name,
          employeeId: p.id,
          position: posObj.id,
          positionOther: '',
          positionLabel: posObj.label,
          department: deptObj.id,
          departmentOther: '',
          departmentLabel: deptObj.label,
          shift: shiftObj.code,
          shiftOther: p.shiftOther || '',
          shiftLabel: shiftLabel
        },
        questionnaireVersion: res.questionnaireVersion,
        scoringVersion: res.scoringVersion,
        answers: res.answers,
        scores: res.scores,
        profileCodes: res.profileCodes,
        profileCodeCounts: res.profileCodeCounts,
        totalScore: res.totalScore,
        maxScore: res.maxScore,
        rawPercentage: res.rawPercentage,
        percentage: res.percentage,
        classification: res.classification,
        intervention: res.intervention,
        triggerAnalysis: res.triggerAnalysis
      };
    });

    writeJsonStorage(Config.storageKeys.demoSubmissions, generated);
    return generated;
  }

  function clearDemoData() {
    localStorage.removeItem(Config.storageKeys.demoSubmissions);
  }

  function clearLocalSubmissions() {
    localStorage.removeItem(Config.storageKeys.submissions);
    localStorage.removeItem(Config.storageKeys.submittedTokens);
  }

  function getPersistenceStatus() {
    return {
      mode: lastBackendMode,
      configuredMode: Config.persistenceMode,
      isCentralized: lastBackendMode === 'centralized-api'
    };
  }

  root.RoadSenseDB = {
    loadScoringKey: loadScoringKey,
    submitAssessment: submitAssessment,
    getLastResult: getLastResult,
    saveLastResult: saveLastResult,
    getSubmissions: getSubmissions,
    loadSyntheticDemoData: loadSyntheticDemoData,
    clearDemoData: clearDemoData,
    clearLocalSubmissions: clearLocalSubmissions,
    getPersistenceStatus: getPersistenceStatus
  };
})(typeof window !== 'undefined' ? window : globalThis);
