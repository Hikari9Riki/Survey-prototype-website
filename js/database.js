/* ============================================================================
 * RoadSense V2 — Data Persistence & API Abstraction Layer
 *
 * Supports:
 * 1. Centralized backend via Netlify Functions (when deployed with Supabase/PostgreSQL)
 * 2. Local browser demonstration mode (localStorage) with strict separation
 *    between real/local submissions and synthetic demonstration data.
 *
 * Never claims centralized database collection is active when running in
 * localStorage demo mode.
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
      return 'RS2-' + crypto.randomUUID().slice(0, 8).toUpperCase();
    }
    return 'RS2-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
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

  function getDepartmentLabel(deptId) {
    const found = Config.departments.find(function (d) { return d.id === deptId; });
    return found ? found.label : deptId;
  }

  /**
   * Checks whether a submission token was already processed to prevent
   * accidental duplicate submissions from double clicks or retries.
   */
  function hasProcessedToken(token) {
    if (!token) return false;
    const tokens = readJsonStorage(Config.storageKeys.submittedTokens, {});
    return Boolean(tokens[token]);
  }

  function markProcessedToken(token, record) {
    if (!token) return;
    const tokens = readJsonStorage(Config.storageKeys.submittedTokens, {});
    tokens[token] = record.submissionId;
    // Keep only latest 50 tokens
    const keys = Object.keys(tokens);
    if (keys.length > 50) {
      delete tokens[keys[0]];
    }
    writeJsonStorage(Config.storageKeys.submittedTokens, tokens);
  }

  /**
   * Submit a completed assessment.
   * - Validates Section A & Section B
   * - Prevents duplicate submissions (in-flight lock + submissionToken)
   * - Attempts centralized Netlify Function first if persistenceMode !== 'local'
   * - Falls back cleanly to local demo mode if backend is not configured
   */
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

      // Attempt centralized backend API first when configured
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
          // If persistenceMode is strictly 'api', do not silently fall back
          if (Config.persistenceMode === 'api') {
            const errBody = await apiRes.json().catch(function () { return {}; });
            throw new Error(errBody.error || 'Centralized submission failed (HTTP ' + apiRes.status + ').');
          }
        } catch (err) {
          if (Config.persistenceMode === 'api') throw err;
          // Auto mode: fall through to local demo storage when backend is not running
        }
      }

      // Local demo calculation & persistence
      const scoringKey = await loadScoringKey();
      const result = Scoring.calculateAssessment(payload.answers, scoringKey, Config);

      const record = {
        submissionId: generateSubmissionId(),
        submissionToken: payload.submissionToken || null,
        submittedAt: new Date().toISOString(),
        isDemoData: false,
        storageMode: 'local-demo',
        respondent: {
          fullName: respondentCheck.sanitized.fullName,
          employeeId: respondentCheck.sanitized.employeeId,
          department: respondentCheck.sanitized.department,
          departmentLabel: getDepartmentLabel(respondentCheck.sanitized.department),
          shift: respondentCheck.sanitized.shift,
          phoneNumber: respondentCheck.sanitized.phoneNumber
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

  /**
   * Stores the latest result in sessionStorage (avoids exposing employee PII in URLs).
   */
  function saveLastResult(record) {
    try {
      sessionStorage.setItem(Config.storageKeys.lastResult, JSON.stringify(record));
    } catch (_) {
      // Fallback if sessionStorage is unavailable
    }
  }

  function getLastResult() {
    try {
      const raw = sessionStorage.getItem(Config.storageKeys.lastResult);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  /**
   * Fetch all submissions for authorized admin dashboard.
   * Supports separating real/local submissions from synthetic demo submissions.
   */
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

  /**
   * Generate realistic synthetic demonstration submissions stored separately
   * in roadsense_v2_demo_submissions (never mixed into production records).
   */
  async function loadSyntheticDemoData() {
    const scoringKey = await loadScoringKey();
    const depts = Config.departments;
    const shifts = ['A', 'B', 'N'];

    const profiles = [
      { name: 'Ahmad Faris bin Rahman', id: '001042', phone: '012-3401122', deptIdx: 0, shift: 'A', bias: 'high' },
      { name: 'Nurul Huda binti Ismail', id: '001185', phone: '013-9823401', deptIdx: 1, shift: 'A', bias: 'high' },
      { name: 'Mohd Khairul bin Salleh', id: '002019', phone: '019-4412908', deptIdx: 0, shift: 'B', bias: 'mid-high' },
      { name: 'Siti Aishah binti Razak', id: '002314', phone: '017-6520194', deptIdx: 2, shift: 'B', bias: 'mid-high' },
      { name: 'Rajesh Kumar a/l Subramaniam', id: '003088', phone: '016-2298741', deptIdx: 3, shift: 'N', bias: 'mid' },
      { name: 'Tan Wei Ming', id: '003412', phone: '011-28491023', deptIdx: 1, shift: 'N', bias: 'mid' },
      { name: 'Muhammad Haziq bin Zulkifli', id: '004120', phone: '014-7781209', deptIdx: 2, shift: 'A', bias: 'mid-low' },
      { name: 'Lim Jia Yi', id: '004509', phone: '018-3329044', deptIdx: 3, shift: 'B', bias: 'low' },
      { name: 'Zainal Abidin bin Yusof', id: '005003', phone: '012-8876512', deptIdx: 0, shift: 'N', bias: 'mid-low' },
      { name: 'Fatin Nabila binti Omar', id: '005290', phone: '019-5501928', deptIdx: 1, shift: 'A', bias: 'high' },
      { name: 'Suresh a/l Raman', id: '006011', phone: '016-7102845', deptIdx: 3, shift: 'B', bias: 'mid' },
      { name: 'Amirul Hakim bin Azman', id: '006477', phone: '013-4091182', deptIdx: 2, shift: 'N', bias: 'very-low' }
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
      const dept = depts[p.deptIdx % depts.length];
      return {
        submissionId: 'DEMO-' + String(idx + 1).padStart(3, '0'),
        submittedAt: new Date(now - (idx + 1) * 3600 * 1000 * 5).toISOString(),
        isDemoData: true,
        storageMode: 'local-demo-synthetic',
        respondent: {
          fullName: p.name,
          employeeId: p.id,
          department: dept.id,
          departmentLabel: dept.label,
          shift: p.shift || shifts[idx % 3],
          phoneNumber: p.phone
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
