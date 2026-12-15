/* ============================================================================
 * RoadSense V2 — Automated Scoring & Validation Test Suite
 * Run with: node tests/scoring.test.mjs
 * ============================================================================ */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const Config = require(path.join(rootDir, 'js', 'config.js'));
const Scoring = require(path.join(rootDir, 'js', 'scoring.js'));

const questionnaire = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'questionnaire.json'), 'utf8'));
const scoringKey = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'scoring-key.json'), 'utf8'));

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  PASS  ${name}`);
    passed++;
  } catch (err) {
    console.error(`  FAIL  ${name}`);
    console.error(`        ${err.message}`);
    failed++;
  }
}

console.log('\n=== RoadSense V2 Automated Scoring & Data Tests ===\n');

// 1. Questionnaire & Scoring Key Extraction Verification
test('Questionnaire contains exactly 30 questions ordered 1..30', () => {
  assert.equal(questionnaire.totalQuestions, 30);
  assert.equal(questionnaire.questions.length, 30);
  for (let i = 0; i < 30; i++) {
    const q = questionnaire.questions[i];
    assert.equal(q.id, i + 1);
    assert.ok(q.question && q.question.length > 10, `Q${q.id} text missing`);
    assert.equal(q.options.length, 4, `Q${q.id} must have 4 options`);
    assert.deepEqual(q.options.map(o => o.key), ['A', 'B', 'C', 'D']);
    assert.ok(q.dimension, `Q${q.id} dimension missing`);
    assert.ok(q.trigger, `Q${q.id} trigger missing`);
    // Ensure public questionnaire does NOT expose scoring codes or scores
    assert.equal(q.codes, undefined, `Q${q.id} must not expose codes in public questionnaire`);
    assert.equal(q.scores, undefined, `Q${q.id} must not expose scores in public questionnaire`);
  }
});

test('Scoring key contains all 30 questions and 120 valid answer mappings', () => {
  const codeScores = { D: 5, S: 4, T: 3, R: 2, H: 1 };
  let mappingCount = 0;
  for (let id = 1; id <= 30; id++) {
    const q = scoringKey.questions[String(id)];
    assert.ok(q, `Scoring key missing Q${id}`);
    for (const opt of ['A', 'B', 'C', 'D']) {
      const code = q.codes[opt];
      const score = q.scores[opt];
      assert.ok(codeScores[code] !== undefined, `Invalid code ${code} for Q${id}${opt}`);
      assert.equal(score, codeScores[code], `Code/score mismatch for Q${id}${opt}`);
      mappingCount++;
    }
  }
  assert.equal(mappingCount, 120);
});

test('Question 1 matches exact Excel mapping (A=R/2, B=D/5, C=S/4, D=T/3)', () => {
  assert.deepEqual(scoringKey.questions['1'].codes, { A: 'R', B: 'D', C: 'S', D: 'T' });
  assert.deepEqual(scoringKey.questions['1'].scores, { A: 2, B: 5, C: 4, D: 3 });
});

// 2. Expected Workbook Totals
function makeUniformAnswers(letter) {
  const map = {};
  for (let i = 1; i <= 30; i++) map[String(i)] = letter;
  return map;
}

test('All answers A => total score 103 (Situational)', () => {
  const res = Scoring.calculateAssessment(makeUniformAnswers('A'), scoringKey);
  assert.equal(res.totalScore, 103);
  assert.equal(res.maxScore, 150);
  assert.equal(res.classification.label, 'Situational');
});

test('All answers B => total score 106 (Safety-Conscious)', () => {
  const res = Scoring.calculateAssessment(makeUniformAnswers('B'), scoringKey);
  assert.equal(res.totalScore, 106);
  assert.equal(res.classification.label, 'Safety-Conscious');
});

test('All answers C => total score 106 (Safety-Conscious)', () => {
  const res = Scoring.calculateAssessment(makeUniformAnswers('C'), scoringKey);
  assert.equal(res.totalScore, 106);
  assert.equal(res.classification.label, 'Safety-Conscious');
});

test('All answers D => total score 104 (Situational)', () => {
  const res = Scoring.calculateAssessment(makeUniformAnswers('D'), scoringKey);
  assert.equal(res.totalScore, 104);
  assert.equal(res.classification.label, 'Situational');
});

test('Highest-scoring available answer per question => total score 150 (100%, Defensive)', () => {
  const best = {};
  for (let i = 1; i <= 30; i++) {
    const scores = scoringKey.questions[String(i)].scores;
    best[String(i)] = Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
  }
  const res = Scoring.calculateAssessment(best, scoringKey);
  assert.equal(res.totalScore, 150);
  assert.equal(res.rawPercentage, 100);
  assert.equal(res.classification.label, 'Defensive Driver/Operator');
  assert.equal(res.intervention, 'Recognition / peer safety role');
  // Every trigger must be 100%
  for (const t of res.triggerAnalysis) {
    assert.equal(t.score, t.maxScore, `Trigger ${t.name} should be max`);
    assert.equal(t.percentage, 100);
  }
});

test('Lowest-scoring available answer per question => total score 59 (High-Risk Decision Pattern)', () => {
  const worst = {};
  for (let i = 1; i <= 30; i++) {
    const scores = scoringKey.questions[String(i)].scores;
    worst[String(i)] = Object.entries(scores).sort((a, b) => a[1] - b[1])[0][0];
  }
  const res = Scoring.calculateAssessment(worst, scoringKey);
  assert.equal(res.totalScore, 59);
  assert.equal(res.classification.label, 'High-Risk Decision Pattern');
  assert.equal(res.intervention, 'Individual review + retraining + close follow-up');
});

// 3. Classification Boundaries
const boundaryCases = [
  [59, 'High-Risk Decision Pattern'],
  [60, 'Risk-Taking'],
  [83, 'Risk-Taking'],
  [84, 'Situational'],
  [104, 'Situational'],
  [105, 'Safety-Conscious'],
  [125, 'Safety-Conscious'],
  [126, 'Defensive Driver/Operator'],
  [150, 'Defensive Driver/Operator']
];

for (const [score, expectedLabel] of boundaryCases) {
  test(`Classification boundary: score ${score} => ${expectedLabel}`, () => {
    const cls = Scoring.classifyScore(score);
    assert.equal(cls.label, expectedLabel);
  });
}

// 4. Trigger Analysis Verification
test('Trigger analysis matches exact 10 Dashboard groupings and independent calculation', () => {
  const res = Scoring.calculateAssessment(makeUniformAnswers('A'), scoringKey);
  assert.equal(res.triggerAnalysis.length, 10);

  const byName = Object.fromEntries(res.triggerAnalysis.map(t => [t.name, t]));
  // Time Pressure: Q1(A=2) + Q30(A=3) = 5 / 10 (50%)
  assert.equal(byName['Time Pressure'].score, 5);
  assert.equal(byName['Time Pressure'].maxScore, 10);
  assert.equal(byName['Time Pressure'].percentage, 50);

  // Distraction: Q8(A=5) = 5 / 5 (100%)
  assert.equal(byName['Distraction'].score, 5);
  assert.equal(byName['Distraction'].maxScore, 5);
  assert.equal(byName['Distraction'].percentage, 100);

  // Verify trigger max scores sum to 120 (not 150) and overall score is independent (103)
  const triggerMaxSum = res.triggerAnalysis.reduce((acc, t) => acc + t.maxScore, 0);
  assert.equal(triggerMaxSum, 120);
  assert.equal(res.totalScore, 103);
});

// 5. Validation & Error Rejection Tests
test('Rejects missing answers', () => {
  const incomplete = makeUniformAnswers('A');
  delete incomplete['15'];
  assert.throws(() => Scoring.calculateAssessment(incomplete, scoringKey), /Missing answers.*Q15/);
});

test('Rejects duplicate question IDs in array format', () => {
  const arr = [];
  for (let i = 1; i <= 30; i++) arr.push({ questionId: i, answer: 'A' });
  arr.push({ questionId: 5, answer: 'B' });
  assert.throws(() => Scoring.calculateAssessment(arr, scoringKey), /Duplicate question ID.*Q5/);
});

test('Rejects invalid answer identifiers', () => {
  const invalid = makeUniformAnswers('A');
  invalid['10'] = 'E';
  assert.throws(() => Scoring.calculateAssessment(invalid, scoringKey), /Invalid answer identifier.*Q10/);
});

test('Rejects invalid question IDs', () => {
  const invalid = makeUniformAnswers('A');
  invalid['31'] = 'A';
  assert.throws(() => Scoring.calculateAssessment(invalid, scoringKey), /Invalid question ID.*31/);
});

// 6. Respondent Details & Leading Zero Preservation
test('Validates Section A fields and preserves leading zeros in Employee ID & Phone', () => {
  const v = Scoring.validateRespondentDetails({
    fullName: 'Aiman bin Aziz',
    employeeId: '004821',
    department: Config.departments[0].id,
    shift: 'A',
    phoneNumber: '012-3456789'
  });
  assert.equal(v.valid, true);
  assert.equal(v.sanitized.employeeId, '004821');
  assert.equal(v.sanitized.phoneNumber, '012-3456789');
  assert.equal(typeof v.sanitized.employeeId, 'string');
  assert.equal(typeof v.sanitized.phoneNumber, 'string');
});

test('Rejects invalid shift and missing mandatory Section A fields', () => {
  const v = Scoring.validateRespondentDetails({
    fullName: '',
    employeeId: '',
    department: '',
    shift: 'C',
    phoneNumber: '123'
  });
  assert.equal(v.valid, false);
  assert.ok(v.errors.fullName);
  assert.ok(v.errors.employeeId);
  assert.ok(v.errors.department);
  assert.ok(v.errors.shift);
  assert.ok(v.errors.phoneNumber);
});

// 7. Spreadsheet Formula Injection Protection
test('Sanitizes spreadsheet formula injection payloads', () => {
  assert.equal(Scoring.sanitizeSpreadsheetCell('=CMD|"/C calc"!A0'), "'=CMD|\"/C calc\"!A0");
  assert.equal(Scoring.sanitizeSpreadsheetCell('+123456789'), "'+123456789");
  assert.equal(Scoring.sanitizeSpreadsheetCell('-2+3'), "'-2+3");
  assert.equal(Scoring.sanitizeSpreadsheetCell('@SUM(A1:A2)'), "'@SUM(A1:A2)");
  assert.equal(Scoring.sanitizeSpreadsheetCell('004821'), '004821');
  assert.equal(Scoring.sanitizeSpreadsheetCell('Aiman bin Aziz'), 'Aiman bin Aziz');
});

console.log(`\nResult: ${passed} passed, ${failed} failed.\n`);
if (failed > 0) process.exit(1);
