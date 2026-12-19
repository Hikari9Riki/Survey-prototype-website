/* ============================================================================
 * RoadSense V4 — Automated Scoring, Bilingual & Bahagian A Test Suite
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
const I18n = require(path.join(rootDir, 'js', 'i18n.js'));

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

console.log('\n=== RoadSense V4 Automated Scoring & Validation Tests ===\n');

// 1. Questionnaire Bilingual & Scoring Key Verification
test('Questionnaire contains 30 BM + EN questions ordered 1..30 without exposing scores', () => {
  assert.equal(questionnaire.totalQuestions, 30);
  assert.equal(questionnaire.questions.length, 30);
  for (let i = 0; i < 30; i++) {
    const q = questionnaire.questions[i];
    assert.equal(q.id, i + 1);
    assert.ok(q.question && q.question.length > 10, `Q${q.id} BM text missing`);
    assert.ok(q.question_en && q.question_en.length > 10, `Q${q.id} EN text missing`);
    assert.equal(q.options.length, 4, `Q${q.id} must have 4 options`);
    assert.deepEqual(q.options.map(o => o.key), ['A', 'B', 'C', 'D']);
    for (const opt of q.options) {
      assert.ok(opt.text && opt.text.length > 3, `Q${q.id}${opt.key} BM option missing`);
      assert.ok(opt.text_en && opt.text_en.length > 3, `Q${q.id}${opt.key} EN option missing`);
    }
    assert.ok(q.dimension, `Q${q.id} dimension missing`);
    assert.ok(q.trigger, `Q${q.id} trigger missing`);
    assert.equal(q.codes, undefined, `Q${q.id} must not expose codes`);
    assert.equal(q.scores, undefined, `Q${q.id} must not expose scores`);
  }
});

test('Auto-detects Malay default from questionnaire and English when English questions are given', () => {
  assert.equal(I18n.detectQuestionnaireLanguage(questionnaire), 'ms');
  const enMock = {
    questions: [
      { question: 'You are driving toward the loading bay while running late.' },
      { question: 'A pedestrian suddenly steps out between two storage racks.' },
      { question: 'Your vehicle load partially obstructs your forward vision.' }
    ]
  };
  assert.equal(I18n.detectQuestionnaireLanguage(enMock), 'en');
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

// 2. Expected Totals Mapped to V4 4 Driver Profiles
function makeUniformAnswers(letter) {
  const map = {};
  for (let i = 1; i <= 30; i++) map[String(i)] = letter;
  return map;
}

test('All answers A => total score 103 (DISTRACTED / REACTIVE DRIVER)', () => {
  const res = Scoring.calculateAssessment(makeUniformAnswers('A'), scoringKey);
  assert.equal(res.totalScore, 103);
  assert.equal(res.maxScore, 150);
  assert.equal(res.classification.id, 'distracted-reactive');
  assert.equal(res.classification.label, 'DISTRACTED / REACTIVE DRIVER');
});

test('All answers B => total score 106 (RULE-COMPLIANT DRIVER)', () => {
  const res = Scoring.calculateAssessment(makeUniformAnswers('B'), scoringKey);
  assert.equal(res.totalScore, 106);
  assert.equal(res.classification.id, 'rule-compliant');
  assert.equal(res.classification.label, 'RULE-COMPLIANT DRIVER');
});

test('All answers C => total score 106 (RULE-COMPLIANT DRIVER)', () => {
  const res = Scoring.calculateAssessment(makeUniformAnswers('C'), scoringKey);
  assert.equal(res.totalScore, 106);
  assert.equal(res.classification.id, 'rule-compliant');
  assert.equal(res.classification.label, 'RULE-COMPLIANT DRIVER');
});

test('All answers D => total score 104 (DISTRACTED / REACTIVE DRIVER)', () => {
  const res = Scoring.calculateAssessment(makeUniformAnswers('D'), scoringKey);
  assert.equal(res.totalScore, 104);
  assert.equal(res.classification.id, 'distracted-reactive');
  assert.equal(res.classification.label, 'DISTRACTED / REACTIVE DRIVER');
});

test('Highest-scoring answers => total score 150 (100%, DEFENSIVE DRIVER)', () => {
  const best = {};
  for (let i = 1; i <= 30; i++) {
    const scores = scoringKey.questions[String(i)].scores;
    best[String(i)] = Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
  }
  const res = Scoring.calculateAssessment(best, scoringKey);
  assert.equal(res.totalScore, 150);
  assert.equal(res.rawPercentage, 100);
  assert.equal(res.classification.id, 'defensive');
  assert.equal(res.classification.label, 'DEFENSIVE DRIVER');
  for (const t of res.triggerAnalysis) {
    assert.equal(t.score, t.maxScore);
    assert.equal(t.percentage, 100);
  }
});

test('Lowest-scoring answers => total score 59 (RISK-TAKER DRIVER)', () => {
  const worst = {};
  for (let i = 1; i <= 30; i++) {
    const scores = scoringKey.questions[String(i)].scores;
    worst[String(i)] = Object.entries(scores).sort((a, b) => a[1] - b[1])[0][0];
  }
  const res = Scoring.calculateAssessment(worst, scoringKey);
  assert.equal(res.totalScore, 59);
  assert.equal(res.classification.id, 'risk-taker');
  assert.equal(res.classification.label, 'RISK-TAKER DRIVER');
});

// 3. V4 4-Profile Boundaries & Legend 1..4 Order
const boundaryCases = [
  [59, 'risk-taker', 'RISK-TAKER DRIVER'],
  [83, 'risk-taker', 'RISK-TAKER DRIVER'],
  [84, 'distracted-reactive', 'DISTRACTED / REACTIVE DRIVER'],
  [104, 'distracted-reactive', 'DISTRACTED / REACTIVE DRIVER'],
  [105, 'rule-compliant', 'RULE-COMPLIANT DRIVER'],
  [125, 'rule-compliant', 'RULE-COMPLIANT DRIVER'],
  [126, 'defensive', 'DEFENSIVE DRIVER'],
  [150, 'defensive', 'DEFENSIVE DRIVER']
];

for (const [score, expectedId, expectedLabel] of boundaryCases) {
  test(`4-Profile boundary: score ${score} => ${expectedLabel}`, () => {
    const cls = Scoring.classifyScore(score);
    assert.equal(cls.id, expectedId);
    assert.equal(cls.label, expectedLabel);
  });
}

test('Legend profiles return exact 1..4 order and 4 bullet points each', () => {
  const legend = Config.getLegendProfiles();
  assert.deepEqual(legend.map(p => p.id), ['risk-taker', 'defensive', 'distracted-reactive', 'rule-compliant']);
  assert.deepEqual(legend.map(p => p.legendOrder), [1, 2, 3, 4]);
  for (const p of legend) {
    assert.equal(p.bulletsMs.length, 4);
    assert.equal(p.bulletsEn.length, 4);
  }
});

// 4. Trigger Analysis Verification
test('Trigger analysis matches exact 10 Dashboard groupings and independent calculation', () => {
  const res = Scoring.calculateAssessment(makeUniformAnswers('A'), scoringKey);
  assert.equal(res.triggerAnalysis.length, 10);

  const byName = Object.fromEntries(res.triggerAnalysis.map(t => [t.name, t]));
  assert.equal(byName['Time Pressure'].score, 5);
  assert.equal(byName['Time Pressure'].maxScore, 10);
  assert.equal(byName['Time Pressure'].percentage, 50);

  assert.equal(byName['Distraction'].score, 5);
  assert.equal(byName['Distraction'].maxScore, 5);
  assert.equal(byName['Distraction'].percentage, 100);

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

test('Rejects invalid answer identifiers and question IDs', () => {
  const invalidAns = makeUniformAnswers('A');
  invalidAns['10'] = 'E';
  assert.throws(() => Scoring.calculateAssessment(invalidAns, scoringKey), /Invalid answer identifier.*Q10/);

  const invalidQ = makeUniformAnswers('A');
  invalidQ['31'] = 'A';
  assert.throws(() => Scoring.calculateAssessment(invalidQ, scoringKey), /Invalid question ID.*31/);
});

// 6. V4 Bahagian A Config & Validation (Jawatan, Syif, Shop / Jabatan, Others, No Phone)
test('Config defines exact 10 Jawatan, 7 Syif, and 31 Shop / Jabatan options', () => {
  assert.equal(Config.positions.length, 10);
  assert.equal(Config.shifts.length, 7);
  assert.equal(Config.departments.length, 31);
  assert.equal(Config.positions[0].label, 'TM/Non Exec');
  assert.equal(Config.positions[9].id, 'OTHERS');
  assert.deepEqual(Config.shifts.map(s => s.label), ['Syif A', 'Syif B', 'Syif N', 'G1', 'G2', 'G3', 'Others']);
  assert.equal(Config.departments[0].label, 'Press');
  assert.equal(Config.departments[30].id, 'OTHERS');
});

test('Validates Bahagian A across all Jawatan, Syif, and Shop/Jabatan without Phone Number', () => {
  for (const pos of Config.positions) {
    const res = Scoring.validateRespondentDetails({
      fullName: 'Aiman bin Aziz',
      employeeId: '004821',
      position: pos.id,
      positionOther: pos.isOther ? 'Senior Specialist' : '',
      shift: 'SYIF_A',
      department: 'PRESS'
    });
    assert.equal(res.valid, true, `Position ${pos.id} should be valid`);
    assert.equal(res.sanitized.employeeId, '004821');
    assert.equal(res.sanitized.phoneNumber, undefined);
  }

  for (const sh of Config.shifts) {
    const res = Scoring.validateRespondentDetails({
      fullName: 'Nurul Huda',
      employeeId: '001185',
      position: 'SUPERVISOR',
      shift: sh.code,
      shiftOther: sh.isOther ? 'Normal 8am-5pm' : '',
      department: 'MTAD'
    });
    assert.equal(res.valid, true, `Shift ${sh.code} should be valid`);
  }

  for (const dept of Config.departments) {
    const res = Scoring.validateRespondentDetails({
      fullName: 'Siti Aishah',
      employeeId: '002314',
      position: 'TECHNICIAN',
      shift: 'G1',
      department: dept.id,
      departmentOther: dept.isOther ? 'Facility Maintenance' : ''
    });
    assert.equal(res.valid, true, `Department ${dept.id} should be valid`);
  }
});

test('Requires specify text when Others is chosen in Jawatan, Syif, or Shop/Jabatan', () => {
  const missingOthers = Scoring.validateRespondentDetails({
    fullName: 'Ahmad Faris',
    employeeId: '001042',
    position: 'OTHERS',
    positionOther: '',
    shift: 'OTHERS',
    shiftOther: '',
    department: 'OTHERS',
    departmentOther: ''
  });
  assert.equal(missingOthers.valid, false);
  assert.ok(missingOthers.errors.positionOther);
  assert.ok(missingOthers.errors.shiftOther);
  assert.ok(missingOthers.errors.departmentOther);

  const filledOthers = Scoring.validateRespondentDetails({
    fullName: 'Ahmad Faris',
    employeeId: '001042',
    position: 'OTHERS',
    positionOther: 'Trainer',
    shift: 'OTHERS',
    shiftOther: 'Weekend Shift',
    department: 'OTHERS',
    departmentOther: 'Training Hub'
  });
  assert.equal(filledOthers.valid, true);
  assert.equal(filledOthers.sanitized.positionLabel, 'Others: Trainer');
  assert.equal(filledOthers.sanitized.shiftLabel, 'Others: Weekend Shift');
  assert.equal(filledOthers.sanitized.departmentLabel, 'Others: Training Hub');
});

// 7. Spreadsheet Formula Injection Protection
test('Sanitizes spreadsheet formula injection payloads', () => {
  assert.equal(Scoring.sanitizeSpreadsheetCell('=CMD|"/C calc"!A0'), "'=CMD|\"/C calc\"!A0");
  assert.equal(Scoring.sanitizeSpreadsheetCell('+123456789'), "'+123456789");
  assert.equal(Scoring.sanitizeSpreadsheetCell('-2+3'), "'-2+3");
  assert.equal(Scoring.sanitizeSpreadsheetCell('@SUM(A1:A2)'), "'@SUM(A1:A2)");
  assert.equal(Scoring.sanitizeSpreadsheetCell('004821'), '004821');
});

console.log(`\nResult: ${passed} passed, ${failed} failed.\n`);
if (failed > 0) process.exit(1);
