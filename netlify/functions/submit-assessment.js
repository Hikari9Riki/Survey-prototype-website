/* ============================================================================
 * RoadSense V2 — Netlify Function: Submit Assessment
 *
 * Validates Section A & Section B server-side, computes scores using the
 * private data/scoring-key.json, prevents duplicate submissions via
 * submission_token, and inserts into Supabase PostgreSQL.
 * ============================================================================ */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const Config = require('../../js/config.js');
const Scoring = require('../../js/scoring.js');

const scoringKeyPath = path.join(__dirname, '..', '..', 'data', 'scoring-key.json');
const scoringKey = JSON.parse(fs.readFileSync(scoringKeyPath, 'utf8'));

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return {
      statusCode: 503,
      body: JSON.stringify({ error: 'Centralized database is not configured yet.' })
    };
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch (_) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid JSON payload.' }) };
  }

  const respCheck = Scoring.validateRespondentDetails(body.respondent, Config);
  if (!respCheck.valid) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Invalid respondent details.', fields: respCheck.errors })
    };
  }

  let result;
  try {
    result = Scoring.calculateAssessment(body.answers, scoringKey, Config);
  } catch (err) {
    return { statusCode: 400, body: JSON.stringify({ error: err.message }) };
  }

  const submissionId = 'RS2-' + crypto.randomUUID().slice(0, 8).toUpperCase();
  const submittedAt = new Date().toISOString();
  const deptObj = Config.departments.find(function (d) { return d.id === respCheck.sanitized.department; });
  const deptLabel = deptObj ? deptObj.label : respCheck.sanitized.department;

  const dbRow = {
    submission_id: submissionId,
    submission_token: body.submissionToken || null,
    submitted_at: submittedAt,
    full_name: respCheck.sanitized.fullName,
    employee_id: respCheck.sanitized.employeeId,
    department: respCheck.sanitized.department,
    department_label: deptLabel,
    shift: respCheck.sanitized.shift,
    phone_number: respCheck.sanitized.phoneNumber,
    questionnaire_version: result.questionnaireVersion,
    scoring_version: result.scoringVersion,
    answers: result.answers,
    scores: result.scores,
    profile_codes: result.profileCodes,
    profile_code_counts: result.profileCodeCounts,
    total_score: result.totalScore,
    max_score: result.maxScore,
    raw_percentage: result.rawPercentage,
    percentage: result.percentage,
    classification: result.classification,
    intervention: result.intervention,
    trigger_analysis: result.triggerAnalysis
  };

  const insertRes = await fetch(supabaseUrl.replace(/\/+$/, '') + '/rest/v1/roadsense_v2_assessments', {
    method: 'POST',
    headers: {
      apikey: supabaseKey,
      Authorization: 'Bearer ' + supabaseKey,
      'Content-Type': 'application/json',
      Prefer: 'return=representation'
    },
    body: JSON.stringify(dbRow)
  });

  if (!insertRes.ok) {
    const text = await insertRes.text();
    return {
      statusCode: insertRes.status === 409 ? 409 : 502,
      body: JSON.stringify({ error: 'Database insert failed.', detail: text.slice(0, 200) })
    };
  }

  return {
    statusCode: 201,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      submissionId: submissionId,
      submittedAt: submittedAt,
      storageMode: 'centralized-api',
      isDemoData: false,
      respondent: {
        fullName: respCheck.sanitized.fullName,
        employeeId: respCheck.sanitized.employeeId,
        department: respCheck.sanitized.department,
        departmentLabel: deptLabel,
        shift: respCheck.sanitized.shift,
        phoneNumber: respCheck.sanitized.phoneNumber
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
    })
  };
};
