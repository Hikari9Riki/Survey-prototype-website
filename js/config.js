/* ============================================================================
 * RoadSense V3 — Centralized Configuration Module (RoadQuest Edition)
 * Driver & Operator Behaviour Assessment System (Road Safety Program)
 *
 * Update official Shop / Department list, Shift descriptions, classification
 * thresholds, and deployment URL here once confirmed by the client.
 * ============================================================================ */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.RoadSenseConfig = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const CONFIG = {
    appName: 'RoadSense V3',
    programTitle: 'Road Safety Program — Driver & Operator Behaviour Assessment',
    questionnaireVersion: '2.0.0-excel',
    scoringVersion: '2.0.0-excel-provisional',

    // Set to 'production' only after official departments, credentials, and backend are configured.
    environment: 'development-preview',

    // Actual deployment URL for QR Code generation.
    // Leave null to default to current window.location origin + path at runtime.
    deploymentUrl: 'https://surve-website.netlify.app',

    // 'auto' | 'api' | 'local'
    persistenceMode: 'auto',
    apiBasePath: '/.netlify/functions',

    provisionalScoringNotice:
      'Provisional Classification: Score bands are based on the supplied Excel assessment workbook and should be validated with pilot data before formal program use.',

    assessmentDisclaimer:
      'This assessment evaluates self-reported workplace driving and operating behaviour for coaching and safety intervention purposes only. It is not a medical or psychological diagnosis, certified driving ability test, or accident probability prediction, and must not be used as the sole basis for disciplinary action.',

    // ========================================================================
    // SECTION A: SHOP / DEPARTMENT OPTIONS (Awaiting Official Client List)
    // ========================================================================
    officialDepartmentsConfirmed: false,
    departments: [
      { id: 'TEST_DEPT_01', label: '[TEST DATA] Shop / Department A (Placeholder)', isTestData: true },
      { id: 'TEST_DEPT_02', label: '[TEST DATA] Shop / Department B (Placeholder)', isTestData: true },
      { id: 'TEST_DEPT_03', label: '[TEST DATA] Shop / Department C (Placeholder)', isTestData: true },
      { id: 'TEST_DEPT_04', label: '[TEST DATA] Logistics / Warehouse (Placeholder)', isTestData: true }
    ],

    // ========================================================================
    // SECTION A: SHIFT OPTIONS (A, B, N confirmed; descriptions pending)
    // ========================================================================
    shifts: [
      { code: 'A', label: 'Shift A', description: 'Description pending client confirmation' },
      { code: 'B', label: 'Shift B', description: 'Description pending client confirmation' },
      { code: 'N', label: 'Shift N', description: 'Description pending client confirmation' }
    ],

    // ========================================================================
    // SCORING PROFILE CODES (Excel Scoring_Key & Assessment!M2)
    // Semantic colors harmonized for RoadQuest light cream/white surfaces
    // ========================================================================
    profileCodes: {
      D: { code: 'D', name: 'Defensive', score: 5, color: '#10B981' },
      S: { code: 'S', name: 'Safety-Conscious', score: 4, color: '#0D9488' },
      T: { code: 'T', name: 'Situational', score: 3, color: '#D97706' },
      R: { code: 'R', name: 'Risk-Taking', score: 2, color: '#F97316' },
      H: { code: 'H', name: 'High-Risk', score: 1, color: '#EF4444' }
    },

    // ========================================================================
    // PROVISIONAL 5-CATEGORY BEHAVIOUR CLASSIFICATION (Excel Dashboard!B7 & F5:G9)
    // ========================================================================
    classificationMode: 'excel-5-category-provisional',
    maxScore: 150,
    totalQuestions: 30,

    classifications: [
      {
        id: 'defensive',
        label: 'Defensive Driver/Operator',
        shortLabel: 'Defensive',
        minScore: 126,
        maxScore: 150,
        color: '#10B981',
        badgeClass: 'badge-defensive',
        focus: 'Proactive anticipation',
        tempo: 'Calm & measured',
        priority: 'Zero-incident habits',
        description:
          'Consistently reports proactive hazard anticipation, strong rule adherence, and calm decision-making even under operational pressure.',
        intervention: 'Recognition / peer safety role',
        guidance: [
          'Recognize positive safety habits and consistent adherence to standard operating procedures.',
          'Consider involving as a peer safety buddy or toolbox-talk contributor.',
          'Maintain periodic safety awareness refreshers to sustain defensive habits.'
        ]
      },
      {
        id: 'safety-conscious',
        label: 'Safety-Conscious',
        shortLabel: 'Safety-Conscious',
        minScore: 105,
        maxScore: 125,
        color: '#0D9488',
        badgeClass: 'badge-safety',
        focus: 'Consistent compliance',
        tempo: 'Steady & attentive',
        priority: 'Routine safety discipline',
        description:
          'Demonstrates reliable safety awareness in most workplace scenarios, with occasional opportunities to strengthen consistency under routine or time-sensitive conditions.',
        intervention: 'Refresher training + reinforcement',
        guidance: [
          'Provide periodic refresher briefings on blind-spot checking and pedestrian right-of-way.',
          'Reinforce safe habits during routine tasks to prevent complacency.',
          'Review any lower-scoring trigger areas during regular team safety discussions.'
        ]
      },
      {
        id: 'situational',
        label: 'Situational',
        shortLabel: 'Situational',
        minScore: 84,
        maxScore: 104,
        color: '#D97706',
        badgeClass: 'badge-situational',
        focus: 'Context-dependent',
        tempo: 'Variable under pressure',
        priority: 'Balancing pace & safety',
        description:
          'Safety decisions vary depending on situational pressures such as schedule urgency, familiarity with the route, or peer influence.',
        intervention: 'Scenario training + IPDA + coaching',
        guidance: [
          'Conduct practical workplace scenario training focused on decision-making under time and peer pressure.',
          'Apply IPDA (Identify, Predict, Decide, Act) coaching exercises for high-risk workplace zones.',
          'Schedule supportive coaching check-ins targeting the lowest-scoring behaviour triggers.'
        ]
      },
      {
        id: 'risk-taking',
        label: 'Risk-Taking',
        shortLabel: 'Risk-Taking',
        minScore: 60,
        maxScore: 83,
        color: '#F97316',
        badgeClass: 'badge-risk',
        focus: 'Task speed & shortcuts',
        tempo: 'Pressured or hurried',
        priority: 'Immediate completion',
        description:
          'Self-reported responses indicate a tendency to accept shortcuts, rely on familiarity, or proceed despite obstructions or operational pressure.',
        intervention: 'Targeted behaviour coaching + observation',
        guidance: [
          'Arrange targeted one-on-one behaviour coaching focusing on specific trigger areas.',
          'Conduct constructive workplace observation sessions with supportive feedback.',
          'Emphasize practical risk-control habits rather than punitive measures.'
        ]
      },
      {
        id: 'high-risk',
        label: 'High-Risk Decision Pattern',
        shortLabel: 'High-Risk',
        minScore: 0,
        maxScore: 59,
        color: '#EF4444',
        badgeClass: 'badge-high-risk',
        focus: 'Immediate support needed',
        tempo: 'High-exposure decisions',
        priority: 'Structured safety reset',
        description:
          'Self-reported responses show frequent high-risk choices across multiple workplace scenarios, indicating a priority need for structured safety support.',
        intervention: 'Individual review + retraining + close follow-up',
        guidance: [
          'Conduct a constructive individual safety review to understand workplace pressures and challenges.',
          'Provide structured retraining on core safe-operating procedures and hazard controls.',
          'Schedule close, supportive follow-up observations to verify progress.'
        ]
      }
    ],

    // ========================================================================
    // BEHAVIOUR TRIGGER ANALYSIS (Excel Dashboard!A10:C19)
    // ========================================================================
    triggerGroups: [
      { id: 'time-pressure', name: 'Time Pressure', questionIds: [1, 30], maxScore: 10 },
      { id: 'peer-pressure', name: 'Peer Pressure', questionIds: [7, 16, 26], maxScore: 15 },
      { id: 'familiarity-overconfidence', name: 'Familiarity / Overconfidence', questionIds: [2, 5, 13, 21, 24, 28], maxScore: 30 },
      { id: 'production-pressure', name: 'Production Pressure', questionIds: [10], maxScore: 5 },
      { id: 'pedestrian', name: 'Pedestrian', questionIds: [3, 12, 18, 23], maxScore: 20 },
      { id: 'load-handling', name: 'Load Handling', questionIds: [11, 14, 19], maxScore: 15 },
      { id: 'obstruction', name: 'Obstruction', questionIds: [9, 25], maxScore: 10 },
      { id: 'distraction', name: 'Distraction', questionIds: [8], maxScore: 5 },
      { id: 'fatigue', name: 'Fatigue', questionIds: [29], maxScore: 5 },
      { id: 'emotional-control', name: 'Emotional Control', questionIds: [6], maxScore: 5 }
    ],

    // Isolated V3 storage keys (never collides with V1 or V2)
    storageKeys: {
      submissions: 'roadsense_v3_submissions',
      demoSubmissions: 'roadsense_v3_demo_submissions',
      lastResult: 'roadsense_v3_last_result',
      draft: 'roadsense_v3_survey_draft',
      adminSession: 'roadsense_v3_admin_session',
      submittedTokens: 'roadsense_v3_submitted_tokens'
    }
  };

  CONFIG.getAvailableDepartments = function () {
    if (CONFIG.environment === 'production' && !CONFIG.officialDepartmentsConfirmed) {
      return [];
    }
    return CONFIG.departments.filter(function (d) {
      return CONFIG.environment !== 'production' || !d.isTestData;
    });
  };

  CONFIG.getSurveyUrl = function () {
    if (CONFIG.deploymentUrl) {
      const base = CONFIG.deploymentUrl.replace(/\/+$/, '');
      return base + '/survey.html';
    }
    if (typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin !== 'null') {
      const dir = window.location.pathname.replace(/\/[^/]*$/, '');
      return window.location.origin + dir + '/survey.html';
    }
    return 'http://localhost:8080/survey.html';
  };

  return CONFIG;
});
