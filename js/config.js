/* ============================================================================
 * RoadSense V4 — Centralized Configuration Module
 * Driver Behaviour & Risk Profiling (Road Safety Program)
 *
 * Includes:
 * - Logo slot definitions (icon/logo1 main + icon/logo2, icon/logo3 sub)
 * - Bilingual intro (Bahasa Melayu verbatim + English translation)
 * - Bahagian A options: Jawatan (10), Syif (7), Shop / Jabatan (31)
 * - 4 Driver Behaviour Profiles + Verbatim Legend (1..4)
 * - 10-group Behaviour Trigger Analysis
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
    appName: 'RoadSense V4',
    surveyTitle: 'Driver Behaviour & Risk Profiling',
    programTitle: 'Driver Behaviour & Risk Profiling — Road Safety Program',
    questionnaireVersion: '4.0.0-v4',
    scoringVersion: '4.0.0-4profile',

    environment: 'development-preview',
    deploymentUrl: null,
    persistenceMode: 'auto',
    apiBasePath: '/.netlify/functions',

    logos: {
      directory: 'icon',
      main: 'logo1',
      sub: ['logo2', 'logo3'],
      extensions: ['png', 'svg', 'webp', 'jpg', 'jpeg']
    },

    provisionalScoringNotice:
      'Provisional Profiling: Score thresholds (126 / 105 / 84 out of 150) map the workbook score scale onto the 4 Driver Behaviour Profiles and should be validated with pilot data.',
    provisionalScoringNoticeMs:
      'Profil Sementara: Julat markah (126 / 105 / 84 daripada 150) memetakan skala skor ke 4 Profil Tingkah Laku Pemandu dan disarankan untuk disahkan melalui data rintis.',

    assessmentDisclaimer:
      'This assessment evaluates self-reported driving and riding/operating behaviour for coaching and road safety awareness purposes only. There are no right or wrong answers, and it must not be used as the sole basis for disciplinary action.',
    assessmentDisclaimerMs:
      'Penilaian ini mengukur sikap dan kecenderungan tingkah laku pemanduan kenderaan atau penunggangan motosikal secara kendiri bagi tujuan bimbingan dan kesedaran keselamatan jalan raya sahaja. Tiada jawapan betul atau salah, dan ia tidak boleh dijadikan asas tunggal untuk tindakan tatatertib.',

    // ========================================================================
    // VERBATIM SURVEY INTRO (Malay default + English translation)
    // ========================================================================
    intro: {
      ms: {
        heading: 'KENALI KARAKTER ANDA SEBAGAI PEMANDU / PENUNGGANG MOTOSIKAL',
        paragraphs: [
          'Setiap individu mempunyai sikap, tabiat dan cara tersendiri ketika berada di jalan raya. Ada yang sentiasa berhati-hati, ada yang yakin dengan kemahiran sendiri, dan ada juga yang kadangkala mengambil risiko tanpa menyedarinya.',
          'Melalui survey ini, kita ingin mengenali karakteristik dan kecenderungan tingkah laku anda sebagai seorang pemandu atau penunggang motosikal.',
          'Tiada jawapan betul atau salah. Jawablah setiap soalan berdasarkan sikap, tindakan dan situasi sebenar yang biasa anda lakukan ketika memandu atau menunggang motosikal.',
          'Jawapan anda akan membantu mengenal pasti profil tingkah laku pemanduan, tahap kesedaran risiko serta aspek keselamatan yang boleh diperbaiki.'
        ]
      },
      en: {
        heading: 'DISCOVER YOUR CHARACTER AS A DRIVER / MOTORCYCLIST',
        paragraphs: [
          'Every individual has their own attitude, habits, and approach on the road. Some are consistently cautious, some rely strongly on their own skills, and others occasionally take risks without realizing it.',
          'Through this survey, we aim to understand your behavioural characteristics and tendencies as a driver or motorcyclist.',
          'There are no right or wrong answers. Answer each question honestly based on the real attitudes, actions, and situations you typically practise when driving or riding.',
          'Your responses will help identify your driving behaviour profile, risk awareness level, and safety areas that can be strengthened.'
        ]
      }
    },

    // ========================================================================
    // BAHAGIAN A: JAWATAN / POSITION (10 options)
    // ========================================================================
    positions: [
      { id: 'TM_NON_EXEC', label: 'TM/Non Exec' },
      { id: 'TEAM_LEADER', label: 'Team Leader' },
      { id: 'TECHNICIAN', label: 'Technician' },
      { id: 'SUPERVISOR', label: 'Supervisor' },
      { id: 'EXEC_ENGINEER', label: 'Executive / Engineer' },
      { id: 'ASST_MANAGER', label: 'Asst Manager' },
      { id: 'ENG_TECH_LEADER_SNR_ENG', label: 'Eng Leader / Tech. Leader / Snr Engineer' },
      { id: 'MANAGER_SNR_MANAGER', label: 'Manager / Snr Manager' },
      { id: 'DGM_AGM_GM_SGM', label: 'DGM / AGM / GM / SGM' },
      { id: 'OTHERS', label: 'Others', labelMs: 'Others (Nyatakan)', labelEn: 'Others (Please specify)', isOther: true }
    ],

    // ========================================================================
    // BAHAGIAN A: SYIF / SHIFT (7 options)
    // ========================================================================
    shifts: [
      { code: 'SYIF_A', shortCode: 'A', label: 'Syif A', labelMs: 'Syif A', labelEn: 'Shift A', color: '#183D36' },
      { code: 'SYIF_B', shortCode: 'B', label: 'Syif B', labelMs: 'Syif B', labelEn: 'Shift B', color: '#0D9488' },
      { code: 'SYIF_N', shortCode: 'N', label: 'Syif N', labelMs: 'Syif N', labelEn: 'Shift N', color: '#FFB648' },
      { code: 'G1', shortCode: 'G1', label: 'G1', labelMs: 'G1', labelEn: 'G1', color: '#0284C7' },
      { code: 'G2', shortCode: 'G2', label: 'G2', labelMs: 'G2', labelEn: 'G2', color: '#6366F1' },
      { code: 'G3', shortCode: 'G3', label: 'G3', labelMs: 'G3', labelEn: 'G3', color: '#8B5CF6' },
      { code: 'OTHERS', shortCode: '+', label: 'Others', labelMs: 'Others', labelEn: 'Others', color: '#64748B', isOther: true }
    ],

    // ========================================================================
    // BAHAGIAN A: SHOP / JABATAN (31 options in exact client order)
    // ========================================================================
    officialDepartmentsConfirmed: true,
    departments: [
      { id: 'PRESS', label: 'Press' },
      { id: 'BODY', label: 'Body' },
      { id: 'PAINT_BUMPER', label: 'Paint / Bumper' },
      { id: 'ASSY', label: 'Assy' },
      { id: 'CASTING', label: 'Casting' },
      { id: 'MACHINING', label: 'Machining' },
      { id: 'ENGINE', label: 'Engine' },
      { id: 'MSD', label: 'MSD' },
      { id: 'LOGISTICS', label: 'Logistics' },
      { id: 'VFM', label: 'VFM' },
      { id: 'UECTS', label: 'UECTS' },
      { id: 'UFM', label: 'UFM' },
      { id: 'VQC', label: 'VQC' },
      { id: 'UQC', label: 'UQC' },
      { id: 'NAC', label: 'NAC' },
      { id: 'PE', label: 'PE' },
      { id: 'MTAD', label: 'MTAD' },
      { id: 'HR', label: 'HR' },
      { id: 'ADMIN', label: 'Admin' },
      { id: 'FCMS', label: 'FCMS' },
      { id: 'BPP', label: 'BPP' },
      { id: 'G_SECURITY', label: 'G. Security' },
      { id: 'G_PROPERTY', label: 'G. Property' },
      { id: 'SHE', label: 'SHE' },
      { id: 'DDE', label: 'DDE' },
      { id: 'RND', label: 'R&D' },
      { id: 'CSQ', label: 'CSQ' },
      { id: 'PPC_PCD', label: 'PPC / PCD' },
      { id: 'MIT', label: 'MIT' },
      { id: 'VMA', label: 'VMA' },
      { id: 'OTHERS', label: 'Others', labelMs: 'Others (Nyatakan)', labelEn: 'Others (Please specify)', isOther: true }
    ],

    // ========================================================================
    // SCORING PROFILE CODES (Excel Scoring_Key)
    // ========================================================================
    profileCodes: {
      D: { code: 'D', name: 'Defensive', nameMs: 'Defensif', score: 5, color: '#10B981' },
      S: { code: 'S', name: 'Safety-Conscious', nameMs: 'Peka Keselamatan', score: 4, color: '#0284C7' },
      T: { code: 'T', name: 'Situational', nameMs: 'Situasi / Reaktif', score: 3, color: '#D97706' },
      R: { code: 'R', name: 'Risk-Taking', nameMs: 'Mengambil Risiko', score: 2, color: '#F97316' },
      H: { code: 'H', name: 'High-Risk', nameMs: 'Risiko Tinggi', score: 1, color: '#EF4444' }
    },

    // ========================================================================
    // 4 DRIVER BEHAVIOUR PROFILES (V4 Classification + Legend 1..4)
    // Ordered descending by score band for distribution charts;
    // use getLegendProfiles() for the client's 1..4 Legend sequence.
    // ========================================================================
    classificationMode: 'v4-4-driver-profiles',
    maxScore: 150,
    totalQuestions: 30,

    classifications: [
      {
        id: 'defensive',
        legendOrder: 2,
        label: 'DEFENSIVE DRIVER',
        shortLabel: 'Defensive Driver',
        subtitle: 'Safety-conscious',
        minScore: 126,
        maxScore: 150,
        color: '#10B981',
        badgeClass: 'badge-defensive',
        focus: 'Hazard anticipation & IPDA',
        focusMs: 'Jangkaan bahaya & IPDA',
        tempo: 'Calm & measured',
        tempoMs: 'Tenang & terkawal',
        priority: 'Proactive safety margin',
        priorityMs: 'Jarak & kelajuan selamat',
        bulletsMs: [
          'Sentiasa menjangka kemungkinan bahaya.',
          'Menjaga jarak selamat dan mengawal kelajuan.',
          'Peka terhadap persekitaran dan pengguna jalan raya lain.',
          'Mengamalkan prinsip IPDA sebelum bertindak.'
        ],
        bulletsEn: [
          'Consistently anticipates potential hazards.',
          'Maintains a safe distance and controls speed.',
          'Stays alert to surroundings and other road users.',
          'Practises the IPDA principle before taking action.'
        ],
        description:
          'Consistently anticipates potential hazards, maintains safe distance and speed, remains alert to surroundings, and practises IPDA before acting.',
        descriptionMs:
          'Sentiasa menjangka kemungkinan bahaya, menjaga jarak selamat dan mengawal kelajuan, peka terhadap persekitaran serta mengamalkan prinsip IPDA sebelum bertindak.',
        intervention: 'Recognition / peer safety role',
        interventionMs: 'Pengiktirafan / peranan rakan keselamatan',
        guidance: [
          'Recognize proactive hazard anticipation and consistent defensive driving habits.',
          'Involve as a peer safety buddy or toolbox-talk contributor.',
          'Sustain defensive IPDA awareness through periodic refreshers.'
        ],
        guidanceMs: [
          'Iktiraf tabiat pemanduan defensif yang konsisten dan proaktif menjangka bahaya.',
          'Libatkan sebagai rakan pembimbing keselamatan atau penyumbang toolbox talk.',
          'Kekalkan kesedaran prinsip IPDA melalui sesi penyegaran berkala.'
        ]
      },
      {
        id: 'rule-compliant',
        legendOrder: 4,
        label: 'RULE-COMPLIANT DRIVER',
        shortLabel: 'Rule-Compliant Driver',
        subtitle: 'Compliance-oriented',
        minScore: 105,
        maxScore: 125,
        color: '#0284C7',
        badgeClass: 'badge-safety',
        focus: 'SOP & traffic law compliance',
        focusMs: 'Pematuhan undang-undang & SOP',
        tempo: 'Disciplined & steady',
        tempoMs: 'Berdisiplin & bertanggungjawab',
        priority: 'Protective gear & speed limits',
        priorityMs: 'PPE & had laju dipatuhi',
        bulletsMs: [
          'Mengutamakan pematuhan undang-undang dan SOP.',
          'Memakai peralatan perlindungan yang sesuai.',
          'Mematuhi had laju dan peraturan jalan raya.',
          'Mengamalkan disiplin serta tanggungjawab sebagai pengguna jalan raya.'
        ],
        bulletsEn: [
          'Prioritizes compliance with traffic laws and SOPs.',
          'Wears appropriate protective equipment.',
          'Obeys speed limits and road regulations.',
          'Practises discipline and responsibility as a road user.'
        ],
        description:
          'Prioritizes compliance with traffic laws and SOPs, wears proper protective gear, respects speed limits, and acts responsibly on the road.',
        descriptionMs:
          'Mengutamakan pematuhan undang-undang dan SOP, memakai peralatan perlindungan yang sesuai, mematuhi had laju serta berdisiplin di jalan raya.',
        intervention: 'Compliance reinforcement + IPDA practice',
        interventionMs: 'Pengukuhan pematuhan + latihan IPDA',
        guidance: [
          'Reinforce strong SOP discipline while building proactive IPDA hazard anticipation.',
          'Strengthen blind-spot checking and pedestrian anticipation in routine areas.',
          'Review any lower-scoring trigger groups during team safety briefings.'
        ],
        guidanceMs: [
          'Kukuhkan disiplin SOP sambil meningkatkan keupayaan menjangka bahaya melalui prinsip IPDA.',
          'Perkukuh pemeriksaan titik buta dan kepekaan terhadap pejalan kaki di laluan rutin.',
          'Semak mana-mana kumpulan pencetus skor rendah semasa taklimat keselamatan pasukan.'
        ]
      },
      {
        id: 'distracted-reactive',
        legendOrder: 3,
        label: 'DISTRACTED / REACTIVE DRIVER',
        shortLabel: 'Distracted / Reactive',
        subtitle: 'Attention-related risk',
        minScore: 84,
        maxScore: 104,
        color: '#D97706',
        badgeClass: 'badge-situational',
        focus: 'Focus & early hazard perception',
        focusMs: 'Fokus & kepekaan awal',
        tempo: 'Reactive to hazards',
        tempoMs: 'Bertindak selepas bahaya berlaku',
        priority: 'Eliminate phone, fatigue & emotional distractions',
        priorityMs: 'Kawal gangguan telefon, letih & emosi',
        bulletsMs: [
          'Mudah hilang fokus ketika memandu.',
          'Kurang peka terhadap perubahan keadaan jalan.',
          'Bertindak hanya apabila bahaya sudah berlaku.',
          'Mudah terganggu oleh telefon, fikiran, keletihan atau emosi.'
        ],
        bulletsEn: [
          'Easily loses focus while driving or riding.',
          'Less alert to changing road conditions.',
          'Reacts only after a hazard has already occurred.',
          'Easily distracted by phone, wandering thoughts, fatigue, or emotion.'
        ],
        description:
          'Prone to losing focus, missing changing road cues, and reacting late due to distractions from phones, fatigue, wandering thoughts, or emotions.',
        descriptionMs:
          'Mudah hilang fokus ketika memandu, kurang peka terhadap perubahan keadaan jalan, dan bertindak hanya selepas bahaya berlaku akibat gangguan telefon, fikiran, keletihan atau emosi.',
        intervention: 'Focus coaching + IPDA + distraction control',
        interventionMs: 'Latihan fokus + IPDA + kawalan gangguan',
        guidance: [
          'Practise IPDA scanning so hazards are spotted early instead of reacted to late.',
          'Keep mobile phones secured and pull over safely before checking notifications.',
          'Pause and reset when fatigued, mentally distracted, or emotionally frustrated.'
        ],
        guidanceMs: [
          'Amalkan imbasan IPDA supaya bahaya dikenal pasti awal sebelum tindakan lewat diperlukan.',
          'Elakkan melihat telefon ketika bergerak; berhenti di kawasan selamat terlebih dahulu.',
          'Berhenti seketika untuk rehat apabila berasa letih, hilang tumpuan atau terganggu emosi.'
        ]
      },
      {
        id: 'risk-taker',
        legendOrder: 1,
        label: 'RISK-TAKER DRIVER',
        shortLabel: 'Risk-Taker Driver',
        subtitle: 'High-risk tendency',
        minScore: 0,
        maxScore: 83,
        color: '#EF4444',
        badgeClass: 'badge-high-risk',
        focus: 'Speed, overtaking & overconfidence',
        focusMs: 'Kelajuan, memotong & keyakinan melampau',
        tempo: 'Hurried & high-exposure',
        tempoMs: 'Tergesa-gesa & berisiko tinggi',
        priority: 'Safety over time savings',
        priorityMs: 'Keselamatan mengatasi masa',
        bulletsMs: [
          'Cenderung mengambil risiko ketika memandu.',
          'Suka mencelah, memotong atau memandu laju.',
          'Kadangkala mengutamakan masa berbanding keselamatan.',
          'Terlalu yakin dengan kemahiran sendiri.'
        ],
        bulletsEn: [
          'Inclined to take risks while driving or riding.',
          'Tends to weave, overtake, or drive too fast.',
          'Sometimes prioritizes saving time over safety.',
          'Overconfident in personal driving or riding skills.'
        ],
        description:
          'Tends to weave, overtake, or drive fast, occasionally prioritizing time over safety due to high confidence in personal skill.',
        descriptionMs:
          'Cenderung mengambil risiko, suka mencelah, memotong atau memandu laju, serta kadangkala mengutamakan masa berbanding keselamatan kerana terlalu yakin dengan kemahiran sendiri.',
        intervention: 'Targeted coaching + observation + safety reset',
        interventionMs: 'Bimbingan bersasar + pemerhatian + pemulihan keselamatan',
        guidance: [
          'Arrange supportive one-on-one coaching focused on time pressure and overconfidence.',
          'Reinforce safe following distances and avoiding tight overtakes or shortcuts.',
          'Schedule follow-up workplace observation sessions to build safer daily habits.'
        ],
        guidanceMs: [
          'Aturkan sesi bimbingan satu-sama-satu yang memfokuskan tekanan masa dan keyakinan berlebihan.',
          'Tekankan kepentingan jarak selamat serta mengelakkan tindakan memotong atau jalan pintas berisiko.',
          'Jalankan sesi pemerhatian susulan secara membina untuk mengukuhkan tabiat selamat harian.'
        ]
      }
    ],

    // ========================================================================
    // BEHAVIOUR TRIGGER ANALYSIS (10 Groups)
    // ========================================================================
    triggerGroups: [
      { id: 'time-pressure', name: 'Time Pressure', nameMs: 'Tekanan Masa', questionIds: [1, 30], maxScore: 10 },
      { id: 'peer-pressure', name: 'Peer Pressure', nameMs: 'Tekanan Rakan', questionIds: [7, 16, 26], maxScore: 15 },
      { id: 'familiarity-overconfidence', name: 'Familiarity / Overconfidence', nameMs: 'Kebiasaan / Terlalu Yakin', questionIds: [2, 5, 13, 21, 24, 28], maxScore: 30 },
      { id: 'production-pressure', name: 'Production Pressure', nameMs: 'Tekanan Pengeluaran', questionIds: [10], maxScore: 5 },
      { id: 'pedestrian', name: 'Pedestrian', nameMs: 'Pejalan Kaki', questionIds: [3, 12, 18, 23], maxScore: 20 },
      { id: 'load-handling', name: 'Load Handling', nameMs: 'Pengendalian Muatan', questionIds: [11, 14, 19], maxScore: 15 },
      { id: 'obstruction', name: 'Obstruction', nameMs: 'Halangan Laluan', questionIds: [9, 25], maxScore: 10 },
      { id: 'distraction', name: 'Distraction', nameMs: 'Gangguan Tumpuan', questionIds: [8], maxScore: 5 },
      { id: 'fatigue', name: 'Fatigue', nameMs: 'Keletihan', questionIds: [29], maxScore: 5 },
      { id: 'emotional-control', name: 'Emotional Control', nameMs: 'Kawalan Emosi', questionIds: [6], maxScore: 5 }
    ],

    // Isolated V4 storage keys
    storageKeys: {
      submissions: 'roadsense_v4_submissions',
      demoSubmissions: 'roadsense_v4_demo_submissions',
      lastResult: 'roadsense_v4_last_result',
      draft: 'roadsense_v4_survey_draft',
      adminSession: 'roadsense_v4_admin_session',
      submittedTokens: 'roadsense_v4_submitted_tokens',
      lang: 'roadsense_v4_lang',
      logoCache: 'roadsense_v4_logo_cache'
    }
  };

  CONFIG.getAvailableDepartments = function () {
    return CONFIG.departments.filter(function (d) {
      return CONFIG.environment !== 'production' || !d.isTestData;
    });
  };

  CONFIG.getLegendProfiles = function () {
    return CONFIG.classifications.slice().sort(function (a, b) {
      return (a.legendOrder || 99) - (b.legendOrder || 99);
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
