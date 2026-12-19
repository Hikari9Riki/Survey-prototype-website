/* ============================================================================
 * RoadSense V4 — Scoring & Validation Engine Module
 *
 * Implements:
 * - Exact 30-question answer -> profile code (D=5, S=4, T=3, R=2, H=1) lookup
 * - Total score (sum of 30 selected scores), Max score = 150
 * - 4 Driver Behaviour Profile classification (126 / 105 / 84 thresholds)
 * - Independent 10-group Behaviour Trigger Analysis
 * - Bahagian A validation: Nama, No. ID, Jawatan (+ Others), Syif (+ Others),
 *   Shop / Jabatan (+ Others); Phone Number removed
 * - Spreadsheet formula injection sanitization utility
 * ============================================================================ */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const config = require('./config.js');
    module.exports = factory(config);
  } else {
    root.RoadSenseScoring = factory(root.RoadSenseConfig);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Config) {
  'use strict';

  const VALID_ANSWERS = new Set(['A', 'B', 'C', 'D']);

  function normalizeAndValidateResponses(responses, scoringKey) {
    if (!scoringKey || !scoringKey.questions) {
      throw new Error('Scoring key is missing or invalid.');
    }

    const expectedIds = Object.keys(scoringKey.questions)
      .map(function (k) { return Number(k); })
      .sort(function (a, b) { return a - b; });
    const expectedSet = new Set(expectedIds);

    const answerMap = new Map();

    if (Array.isArray(responses)) {
      for (let i = 0; i < responses.length; i++) {
        const entry = responses[i];
        if (!entry || typeof entry !== 'object') {
          throw new Error('Invalid response entry at index ' + i + '.');
        }
        const qid = Number(entry.questionId);
        if (!Number.isInteger(qid) || !expectedSet.has(qid)) {
          throw new Error('Invalid question ID: ' + entry.questionId);
        }
        if (answerMap.has(qid)) {
          throw new Error('Duplicate question ID detected: Q' + qid);
        }
        const ans = typeof entry.answer === 'string' ? entry.answer.trim().toUpperCase() : '';
        if (!VALID_ANSWERS.has(ans)) {
          throw new Error('Invalid answer identifier for Q' + qid + ': ' + entry.answer);
        }
        answerMap.set(qid, ans);
      }
    } else if (responses && typeof responses === 'object') {
      const keys = Object.keys(responses);
      for (let i = 0; i < keys.length; i++) {
        const rawKey = keys[i];
        const qid = Number(rawKey);
        if (!Number.isInteger(qid) || !expectedSet.has(qid)) {
          throw new Error('Invalid question ID: ' + rawKey);
        }
        if (answerMap.has(qid)) {
          throw new Error('Duplicate question ID detected: Q' + qid);
        }
        const rawAns = responses[rawKey];
        const ans = typeof rawAns === 'string' ? rawAns.trim().toUpperCase() : '';
        if (!VALID_ANSWERS.has(ans)) {
          throw new Error('Invalid answer identifier for Q' + qid + ': ' + rawAns);
        }
        answerMap.set(qid, ans);
      }
    } else {
      throw new Error('Responses must be an array or an object map.');
    }

    const missing = [];
    for (let i = 0; i < expectedIds.length; i++) {
      if (!answerMap.has(expectedIds[i])) {
        missing.push(expectedIds[i]);
      }
    }
    if (missing.length > 0) {
      throw new Error('Missing answers for question(s): ' + missing.map(function (id) { return 'Q' + id; }).join(', '));
    }

    return { answerMap: answerMap, expectedIds: expectedIds };
  }

  function classifyScore(totalScore, configOverride) {
    const cfg = configOverride || Config;
    if (typeof totalScore !== 'number' || Number.isNaN(totalScore)) {
      throw new Error('Total score must be a valid number.');
    }

    const bands = cfg.classifications;
    for (let i = 0; i < bands.length; i++) {
      const b = bands[i];
      if (totalScore >= b.minScore && totalScore <= b.maxScore) {
        return {
          id: b.id,
          legendOrder: b.legendOrder,
          label: b.label,
          shortLabel: b.shortLabel,
          subtitle: b.subtitle,
          minScore: b.minScore,
          maxScore: b.maxScore,
          color: b.color,
          badgeClass: b.badgeClass,
          focus: b.focus,
          focusMs: b.focusMs,
          tempo: b.tempo,
          tempoMs: b.tempoMs,
          priority: b.priority,
          priorityMs: b.priorityMs,
          bulletsMs: (b.bulletsMs || []).slice(),
          bulletsEn: (b.bulletsEn || []).slice(),
          description: b.description,
          descriptionMs: b.descriptionMs,
          intervention: b.intervention,
          interventionMs: b.interventionMs,
          guidance: (b.guidance || []).slice(),
          guidanceMs: (b.guidanceMs || []).slice(),
          isProvisional: true,
          classificationMode: cfg.classificationMode
        };
      }
    }

    throw new Error('Score ' + totalScore + ' does not fall within any configured classification band.');
  }

  function calculateTriggerAnalysis(questionScoreMap, configOverride) {
    const cfg = configOverride || Config;
    return cfg.triggerGroups.map(function (group) {
      let score = 0;
      for (let i = 0; i < group.questionIds.length; i++) {
        const qid = group.questionIds[i];
        const qScore = questionScoreMap.get(qid);
        if (typeof qScore !== 'number') {
          throw new Error('Missing score for trigger question Q' + qid);
        }
        score += qScore;
      }
      const rawPercentage = group.maxScore > 0 ? (score / group.maxScore) * 100 : 0;
      return {
        id: group.id,
        name: group.name,
        nameMs: group.nameMs || group.name,
        questionIds: group.questionIds.slice(),
        score: score,
        maxScore: group.maxScore,
        rawPercentage: rawPercentage,
        percentage: Math.round(rawPercentage * 10) / 10
      };
    });
  }

  function calculateAssessment(responses, scoringKey, configOverride) {
    const cfg = configOverride || Config;
    const validated = normalizeAndValidateResponses(responses, scoringKey);
    const answerMap = validated.answerMap;
    const expectedIds = validated.expectedIds;

    const answers = {};
    const scores = {};
    const profileCodes = {};
    const profileCodeCounts = { D: 0, S: 0, T: 0, R: 0, H: 0 };
    const questionScoreMap = new Map();
    const itemResults = [];

    let totalScore = 0;

    for (let i = 0; i < expectedIds.length; i++) {
      const qid = expectedIds[i];
      const keyStr = String(qid);
      const qMeta = scoringKey.questions[keyStr];
      const selected = answerMap.get(qid);
      const code = qMeta.codes[selected];
      const score = qMeta.scores[selected];

      if (!code || typeof score !== 'number') {
        throw new Error('Scoring metadata missing for Q' + qid + ' option ' + selected);
      }

      answers[keyStr] = selected;
      scores[keyStr] = score;
      profileCodes[keyStr] = code;
      if (Object.prototype.hasOwnProperty.call(profileCodeCounts, code)) {
        profileCodeCounts[code] += 1;
      }

      questionScoreMap.set(qid, score);
      totalScore += score;

      itemResults.push({
        questionId: qid,
        answer: selected,
        score: score,
        profileCode: code,
        dimension: qMeta.dimension,
        trigger: qMeta.trigger
      });
    }

    const maxScore = cfg.maxScore || 150;
    const rawPercentage = (totalScore / maxScore) * 100;
    const displayPercentage = Math.round(rawPercentage * 10) / 10;

    const classification = classifyScore(totalScore, cfg);
    const triggerAnalysis = calculateTriggerAnalysis(questionScoreMap, cfg);

    return {
      questionnaireVersion: cfg.questionnaireVersion,
      scoringVersion: cfg.scoringVersion,
      totalScore: totalScore,
      maxScore: maxScore,
      rawPercentage: rawPercentage,
      percentage: displayPercentage,
      classification: classification,
      intervention: classification.intervention,
      triggerAnalysis: triggerAnalysis,
      profileCodeCounts: profileCodeCounts,
      answers: answers,
      scores: scores,
      profileCodes: profileCodes,
      items: itemResults
    };
  }

  function sanitizeSpreadsheetCell(value) {
    if (value === null || value === undefined) return '';
    const str = String(value);
    if (/^[=+\-@\t\r]/.test(str)) {
      return "'" + str;
    }
    return str;
  }

  /**
   * Validate Bahagian A respondent details:
   * - Nama (fullName)
   * - No. ID (employeeId, string preserving leading zeros)
   * - Jawatan (position + positionOther when OTHERS)
   * - Syif (shift + shiftOther when OTHERS)
   * - Shop / Jabatan (department + departmentOther when OTHERS)
   */
  function validateRespondentDetails(details, configOverride) {
    const cfg = configOverride || Config;
    const errors = {};

    const fullName = String((details && details.fullName) || '').trim();
    const employeeId = String((details && details.employeeId) || '').trim();
    const position = String((details && details.position) || '').trim();
    const positionOther = String((details && details.positionOther) || '').trim();
    const shift = String((details && details.shift) || '').trim().toUpperCase();
    const shiftOther = String((details && details.shiftOther) || '').trim();
    const department = String((details && details.department) || '').trim();
    const departmentOther = String((details && details.departmentOther) || '').trim();

    if (fullName.length < 2 || fullName.length > 120) {
      errors.fullName = 'Sila masukkan Nama penuh (2–120 aksara) / Please enter your full name (2–120 chars).';
    }

    if (employeeId.length < 1 || employeeId.length > 40 || !/^[A-Za-z0-9\-_/]+$/.test(employeeId)) {
      errors.employeeId = 'Sila masukkan No. ID yang sah / Please enter a valid Employee ID.';
    }

    const posList = Array.isArray(cfg.positions) ? cfg.positions : [];
    const posObj = posList.find(function (p) { return p.id === position; });
    if (!position || !posObj) {
      errors.position = 'Sila pilih Jawatan anda / Please select your Position.';
    } else if (posObj.isOther && (positionOther.length < 2 || positionOther.length > 80)) {
      errors.positionOther = 'Sila nyatakan Jawatan anda (2–80 aksara) / Please specify your Position.';
    }

    const shiftList = Array.isArray(cfg.shifts) ? cfg.shifts : [];
    const shiftObj = shiftList.find(function (s) { return s.code === shift; });
    if (!shift || !shiftObj) {
      errors.shift = 'Sila pilih Syif anda / Please select your Shift.';
    } else if (shiftObj.isOther && (shiftOther.length < 1 || shiftOther.length > 60)) {
      errors.shiftOther = 'Sila nyatakan Syif anda (1–60 aksara) / Please specify your Shift.';
    }

    const deptList = cfg.getAvailableDepartments();
    const deptObj = deptList.find(function (d) { return d.id === department; });
    if (!department || (deptList.length > 0 && !deptObj)) {
      errors.department = 'Sila pilih Shop / Jabatan anda / Please select your Shop / Department.';
    } else if (deptObj && deptObj.isOther && (departmentOther.length < 2 || departmentOther.length > 80)) {
      errors.departmentOther = 'Sila nyatakan Shop / Jabatan anda (2–80 aksara) / Please specify your Shop / Department.';
    }

    const positionLabel = posObj
      ? (posObj.isOther ? 'Others: ' + positionOther : posObj.label)
      : position;
    const shiftLabel = shiftObj
      ? (shiftObj.isOther ? 'Others: ' + shiftOther : shiftObj.label)
      : shift;
    const departmentLabel = deptObj
      ? (deptObj.isOther ? 'Others: ' + departmentOther : deptObj.label)
      : department;

    return {
      valid: Object.keys(errors).length === 0,
      errors: errors,
      sanitized: {
        fullName: fullName,
        employeeId: employeeId,
        position: position,
        positionOther: posObj && posObj.isOther ? positionOther : '',
        positionLabel: positionLabel,
        shift: shift,
        shiftOther: shiftObj && shiftObj.isOther ? shiftOther : '',
        shiftLabel: shiftLabel,
        department: department,
        departmentOther: deptObj && deptObj.isOther ? departmentOther : '',
        departmentLabel: departmentLabel
      }
    };
  }

  return {
    VALID_ANSWERS: VALID_ANSWERS,
    normalizeAndValidateResponses: normalizeAndValidateResponses,
    classifyScore: classifyScore,
    calculateTriggerAnalysis: calculateTriggerAnalysis,
    calculateAssessment: calculateAssessment,
    sanitizeSpreadsheetCell: sanitizeSpreadsheetCell,
    validateRespondentDetails: validateRespondentDetails
  };
});
