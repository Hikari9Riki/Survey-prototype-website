/* ============================================================================
 * RoadSense V4 — Netlify Function: Protected Get Submissions
 *
 * Verifies signed admin bearer token before fetching staff assessment records
 * from Supabase PostgreSQL.
 * ============================================================================ */

const crypto = require('crypto');

function verifyToken(token, secret) {
  if (!token || token.indexOf('.') === -1) return null;
  const parts = token.split('.');
  const data = parts[0];
  const sig = parts[1];
  const expectedSig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  const payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
  if (!payload.exp || Date.now() > payload.exp) return null;
  return payload;
}

exports.handler = async function (event) {
  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const tokenSecret = process.env.ADMIN_TOKEN_SECRET;

  if (!supabaseUrl || !supabaseKey || !tokenSecret) {
    return { statusCode: 503, body: JSON.stringify({ error: 'Centralized backend is not configured.' }) };
  }

  const authHeader = event.headers.authorization || event.headers.Authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const verified = verifyToken(token, tokenSecret);

  if (!verified) {
    return { statusCode: 401, body: JSON.stringify({ error: 'Unauthorized administrator access.' }) };
  }

  const queryRes = await fetch(
    supabaseUrl.replace(/\/+$/, '') + '/rest/v1/roadsense_v4_assessments?select=*&order=submitted_at.desc',
    {
      headers: {
        apikey: supabaseKey,
        Authorization: 'Bearer ' + supabaseKey
      }
    }
  );

  if (!queryRes.ok) {
    return { statusCode: 502, body: JSON.stringify({ error: 'Failed to retrieve submissions.' }) };
  }

  const rows = await queryRes.json();
  const records = rows.map(function (row) {
    return {
      submissionId: row.submission_id,
      submittedAt: row.submitted_at,
      storageMode: 'centralized-api',
      isDemoData: false,
      respondent: {
        fullName: row.full_name,
        employeeId: row.employee_id,
        position: row.position,
        positionOther: row.position_other || '',
        positionLabel: row.position_label || row.position,
        department: row.department,
        departmentOther: row.department_other || '',
        departmentLabel: row.department_label || row.department,
        shift: row.shift,
        shiftOther: row.shift_other || '',
        shiftLabel: row.shift_label || row.shift
      },
      questionnaireVersion: row.questionnaire_version,
      scoringVersion: row.scoring_version,
      answers: row.answers,
      scores: row.scores,
      profileCodes: row.profile_codes,
      profileCodeCounts: row.profile_code_counts,
      totalScore: row.total_score,
      maxScore: row.max_score,
      rawPercentage: Number(row.raw_percentage),
      percentage: Number(row.percentage),
      classification: row.classification,
      intervention: row.intervention,
      triggerAnalysis: row.trigger_analysis
    };
  });

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ records: records })
  };
};
