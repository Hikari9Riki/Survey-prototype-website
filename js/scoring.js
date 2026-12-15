/* ============================================================================
 * RoadSense V2 — Scoring Engine Module
 *
 * Implements the exact Excel workbook scoring algorithm:
 * - Per-question answer -> profile code (D=5, S=4, T=3, R=2, H=1) lookup
 * - Strict validation (all 30 questions, no duplicates, valid A/B/C/D keys)
 * - Total score (sum of 30 selected scores), Max score = 150
 * - Unrounded score classification against centralized thresholds
 * - Independent 10-group Behaviour Trigger Analysis matching Dashboard!A10:D19
 * - Spreadsheet formula injection sanitization utility
 *
 * Compatible with Browser (window.RoadSenseScoring), Node.js (CommonJS),
 * and Netlify Functions.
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

  /**
   * Normalize response input into a Map<number, string> while rejecting:
   * - missing answers
   * - duplicate question IDs
   * - invalid question IDs
   * - invalid answer keys (not A/B/C/D)
   *
   * Accepts either:
   * 1. Array of { questionId: number, answer: 'A'|'B'|'C'|'D' }
   * 2. Plain object { "1": "A", "2": "B", ... }
   */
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

    // Check completeness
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

  /**
   * Classify an exact unrounded total score using the centralized config thresholds.
   */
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
          label: b.label,
          shortLabel: b.shortLabel,
          minScore: b.minScore,
          maxScore: b.maxScore,
          color: b.color,
          badgeClass: b.badgeClass,
          description: b.description,
          intervention: b.intervention,
          guidance: b.guidance.slice(),
          isProvisional: true,
          classificationMode: cfg.classificationMode
        };
      }
    }

    throw new Error('Score ' + totalScore + ' does not fall within any configured classification band.');
  }

  /**
   * Calculate independent 10-group Behaviour Trigger Analysis matching Dashboard!A10:D19.
   */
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
        questionIds: group.questionIds.slice(),
        score: score,
        maxScore: group.maxScore,
        rawPercentage: rawPercentage,
        percentage: Math.round(rawPercentage * 10) / 10
      };
    });
  }

  /**
   * Main scoring calculation function.
   * Returns complete assessment result matching Section 8 & Section 19 requirements.
   */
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

    // Classification strictly uses exact unrounded totalScore
    const classification = classifyScore(totalScore, cfg);

    // Trigger analysis is computed independently of totalScore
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

  /**
   * Protect against spreadsheet formula injection (CSV/Excel export).
   * Prefixes strings starting with =, +, -, @, tab, or CR with a single quote.
   */
  function sanitizeSpreadsheetCell(value) {
    if (value === null || value === undefined) return '';
    const str = String(value);
    if (/^[=+\-@\t\r]/.test(str)) {
      return "'" + str;
    }
    return str;
  }

  /**
   * Validate Section A respondent details (strings preserved for Staff ID & Phone).
   */
  function validateRespondentDetails(details, configOverride) {
    const cfg = configOverride || Config;
    const errors = {};

    const fullName = String((details && details.fullName) || '').trim();
    const employeeId = String((details && details.employeeId) || '').trim();
    const department = String((details && details.department) || '').trim();
    const shift = String((details && details.shift) || '').trim().toUpperCase();
    const phoneNumber = String((details && details.phoneNumber) || '').trim();

    if (fullName.length < 2 || fullName.length > 120) {
      errors.fullName = 'Please enter your full name (2–120 characters).';
    }

    if (employeeId.length < 1 || employeeId.length > 40 || !/^[A-Za-z0-9\-_/]+$/.test(employeeId)) {
      errors.employeeId = 'Please enter a valid Employee ID (letters, numbers, -, _, /).';
    }

    const allowedDepts = cfg.getAvailableDepartments().map(function (d) { return d.id; });
    if (!department || (allowedDepts.length > 0 && allowedDepts.indexOf(department) === -1)) {
      errors.department = 'Please select your Shop / Department.';
    }

    const allowedShifts = cfg.shifts.map(function (s) { return s.code; });
    if (allowedShifts.indexOf(shift) === -1) {
      errors.shift = 'Please select Shift A, B, or N.';
    }

    // Preserve leading zeros as string; require 8-15 digits allowing spaces, dashes, optional leading +
    const digitsOnly = phoneNumber.replace(/[\s\-()]/g, '');
    if (!/^\+?\d{8,15}$/.test(digitsOnly)) {
      errors.phoneNumber = 'Please enter a valid phone number (8–15 digits, e.g. 012-3456789).';
    }

    return {
      valid: Object.keys(errors).length === 0,
      errors: errors,
      sanitized: {
        fullName: fullName,
        employeeId: employeeId,
        department: department,
        shift: shift,
        phoneNumber: phoneNumber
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
