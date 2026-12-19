/* ============================================================================
 * RoadSense V4 — Bilingual Language & Auto-Detection Module (BM / EN)
 *
 * - Default language follows the questionnaire language:
 *   if questions are in Bahasa Melayu, default is 'ms'; otherwise 'en'.
 * - Users can switch anytime between BM and EN via the topbar toggle.
 * ============================================================================ */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const config = require('./config.js');
    module.exports = factory(config);
  } else {
    root.RoadSenseI18n = factory(root.RoadSenseConfig);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Config) {
  'use strict';

  const MALAY_PATTERN = /\b(anda|ketika|kerana|tetapi|sebelum|adalah|dengan|untuk|laluan|memandu|menunggang|perlu|sedang|kenderaan|kelajuan|bahaya|pekerja)\b/i;
  const STORAGE_KEY = (Config && Config.storageKeys && Config.storageKeys.lang) || 'roadsense_v4_lang';

  let currentLang = 'ms';

  function detectQuestionnaireLanguage(questionnaire) {
    if (!questionnaire) return 'ms';
    if (questionnaire.defaultLanguage === 'en' || questionnaire.defaultLanguage === 'ms') {
      return questionnaire.defaultLanguage;
    }
    const questions = Array.isArray(questionnaire.questions) ? questionnaire.questions : [];
    if (!questions.length) return 'en';
    const sampleCount = Math.min(5, questions.length);
    let malayHits = 0;
    for (let i = 0; i < sampleCount; i++) {
      const qText = questions[i] && questions[i].question ? String(questions[i].question) : '';
      if (MALAY_PATTERN.test(qText)) {
        malayHits++;
      }
    }
    return malayHits >= Math.ceil(sampleCount / 2) ? 'ms' : 'en';
  }

  const DICT = {
    ms: {
      brandName: 'Driver Behaviour & Risk Profiling',
      brandTag: 'Program Keselamatan Jalan Raya',
      brandTagAdmin: 'Admin',
      brandTagAnalytics: 'Analitik',
      navHome: 'Utama',
      navAdminLogin: 'Log Masuk Admin',
      navStartSurvey: 'Mula Survey',
      navNewSurvey: 'Survey Baru',
      heroEyebrow: 'Kakitangan Dalaman · Program Keselamatan Jalan Raya',
      heroTitleStart: 'Driver Behaviour &',
      heroTitleHighlight: 'Risk Profiling',
      heroSubtitle:
        '30 senario situasi pemanduan dan pengendalian. Kenali profil tingkah laku anda serta tahap kesedaran risiko di jalan raya.',
      heroStat1: 'Soalan senario',
      heroStat2: 'Profil pemandu',
      heroStat3: 'Anggaran masa',
      heroCaptionLeft: 'Driver Behaviour & Risk Profiling',
      heroCaptionRight: 'Skala 150 Mata · Imbasan QR',
      aboutEyebrow: 'Pengenalan Survey',
      stepsEyebrow: 'Aliran Survey (Bahagian A, B & C)',
      stepsTitle: 'Tiga bahagian ringkas dari mula hingga keputusan',
      stepsLead: 'Isi maklumat pekerja pada Bahagian A, jawab 30 soalan di Bahagian B, dan lihat profil anda di Bahagian C.',
      stepATitle: 'Bahagian A · Maklumat Pekerja',
      stepAHeading: 'Lengkapkan maklumat diri & jabatan',
      stepADesc: 'Masukkan Nama, No. ID, Jawatan, Syif (Syif A/B/N, G1–G3, Others), dan Shop / Jabatan sebelum memulakan soalan.',
      stepBTitle: 'Bahagian B · Jawab Survey',
      stepBHeading: 'Jawab 30 soalan situasi sebenar',
      stepBDesc: 'Tiada jawapan betul atau salah—pilih tindakan yang paling menggambarkan amalan anda ketika memandu atau menunggang.',
      stepCTitle: 'Bahagian C · Keputusan Survey',
      stepCHeading: 'Lihat profil pemandu & legenda',
      stepCDesc: 'Keputusan terus memaparkan profil anda daripada 4 kategori (Risk-Taker, Defensive, Distracted/Reactive, Rule-Compliant).',
      profilesEyebrow: '4 Kategori Profil Pemandu (Legenda Rasmi)',
      profilesTitle: 'Kenali 4 profil tingkah laku pemandu',
      profilesLead: 'Pilih mana-mana profil di bawah untuk melihat ciri-ciri tingkah laku dan rujukan legenda keputusan.',
      noticeBadge: 'Makluman Kesedaran & Bimbingan',
      noticeHeading: 'Mengenai penilaian ini',
      adminPortalEyebrow: 'Portal Pentadbir',
      adminPortalHeading: 'Akses analitik, QR & eksport Excel',
      adminPortalDesc: 'Semak penyertaan kakitangan mengikut jabatan, jawatan, syif, statistik 4 profil, kod QR, dan muat turun Excel 4 helaian.',
      adminPortalBtn: 'Buka Portal Admin',
      surveyStageA: 'Bahagian A · Maklumat Pekerja',
      surveyStageReview: 'Semakan Akhir · Bahagian B',
      surveyHeadingA: 'Bahagian A: Maklumat Pekerja',
      surveySubA: 'Lengkapkan maklumat pekerja anda di bawah sebelum menjawab 30 soalan Bahagian B.',
      labelFullName: 'Nama',
      phFullName: 'cth. Aiman bin Aziz',
      labelEmployeeId: 'No. ID',
      phEmployeeId: 'cth. 004821',
      labelPosition: 'Jawatan',
      optSelectPosition: '-- Pilih Jawatan --',
      phPositionOther: 'Nyatakan jawatan anda',
      labelDepartment: 'Shop / Jabatan',
      optSelectDept: '-- Pilih Shop / Jabatan --',
      phDepartmentOther: 'Nyatakan Shop / Jabatan anda',
      labelShift: 'Syif',
      phShiftOther: 'Nyatakan syif anda (cth. Normal / Khas)',
      btnBack: 'Kembali',
      btnBeginB: 'Terus ke Bahagian B',
      btnReviewAll: 'Semak Semua',
      btnPrev: 'Sebelum',
      btnNext: 'Seterusnya',
      btnReviewSubmit: 'Semak & Hantar',
      reviewHeading: 'Semak jawapan anda sebelum menghantar',
      reviewSub: 'Klik mana-mana soalan di bawah untuk menukar jawapan. Semua 30 soalan wajib dijawab sebelum mengira keputusan Bahagian C.',
      reviewBackBtn: 'Kembali ke Soalan 30',
      submitBtn: 'Hantar & Lihat Keputusan',
      resultEyebrow: 'Bahagian C · Keputusan Survey',
      resultOverallLabel: 'Skor Keseluruhan',
      resultDownloadBtn: 'Muat Turun Kad Keputusan (PNG)',
      resultNewBtn: 'Jawab Semula',
      resultPrivacyNote: 'Nota privasi: Kad PNG yang dimuat turun hanya memaparkan skor, profil pemandu dan pencetus utama tanpa Nama atau No. ID.',
      resultLegendHeading: 'Legenda Profil Pemandu (4 Kategori)',
      resultLegendSub: 'Rujukan lengkap bagi keempat-empat profil tingkah laku pemanduan dan penunggangan.',
      resultMixHeading: 'Taburan Profil Jawapan',
      resultMixSub: 'Pecahan 30 jawapan anda mengikut kod profil D, S, T, R dan H.',
      resultBarsHeading: 'Perincian Kod Skor',
      resultBarsSub: 'Kiraan bagi setiap kod penilaian (D=5, S=4, T=3, R=2, H=1).',
      resultGuideHeading: 'Cadangan Bimbingan & Tindakan',
      resultGuideSub: 'Langkah susulan membina selaras dengan profil tingkah laku anda.',
      resultInterventionLabel: 'Fokus Bimbingan Disyorkan',
      resultTipsHeading: 'Panduan Keselamatan Praktikal',
      resultTipsSub: 'Amalan harian untuk pemanduan dan penunggangan yang lebih selamat.',
      resultTriggersHeading: 'Analisis Pencetus Tingkah Laku (10 Kumpulan)',
      resultTriggersSub: 'Pecahan skor merentasi 10 situasi pencetus risiko di jalan raya dan tempat kerja.',
      resultEmptyHeading: 'Lengkapkan Bahagian A & B dahulu',
      resultEmptyDesc: 'Tiada keputusan penilaian ditemui dalam sesi ini. Lengkapkan borang dan 30 soalan untuk melihat profil anda.',
      loginHeading: 'Log Masuk Portal Admin',
      loginSub: 'Masukkan nama pengguna dan kata laluan pentadbir untuk melihat analitik Driver Behaviour & Risk Profiling.',
      loginBtn: 'Log Masuk ke Dashboard',
      dashLogout: 'Log Keluar',
      dashPrint: 'Cetak Laporan',
      dashExport: 'Eksport Excel (4 Helaian)'
    },
    en: {
      brandName: 'Driver Behaviour & Risk Profiling',
      brandTag: 'Road Safety Program',
      brandTagAdmin: 'Admin',
      brandTagAnalytics: 'Analytics',
      navHome: 'Home',
      navAdminLogin: 'Admin Login',
      navStartSurvey: 'Start Survey',
      navNewSurvey: 'New Survey',
      heroEyebrow: 'Internal Staff · Road Safety Program',
      heroTitleStart: 'Driver Behaviour &',
      heroTitleHighlight: 'Risk Profiling',
      heroSubtitle:
        '30 driving and operating scenarios. Discover your driver behaviour profile and road risk awareness level.',
      heroStat1: 'Scenario checkpoints',
      heroStat2: 'Driver profiles',
      heroStat3: 'Estimated time',
      heroCaptionLeft: 'Driver Behaviour & Risk Profiling',
      heroCaptionRight: '150-Point Scale · QR Ready',
      aboutEyebrow: 'Survey Introduction',
      stepsEyebrow: 'Survey Flow (Sections A, B & C)',
      stepsTitle: 'Three clear sections from start to result',
      stepsLead: 'Complete employee information in Section A, answer 30 scenarios in Section B, and view your profile in Section C.',
      stepATitle: 'Section A · Employee Information',
      stepAHeading: 'Enter employee & department details',
      stepADesc: 'Fill in Name, Employee ID, Position (Jawatan), Shift (Syif A/B/N, G1–G3, Others), and Shop / Department before starting.',
      stepBTitle: 'Section B · Answer Survey',
      stepBHeading: 'Answer 30 real-world scenarios',
      stepBDesc: 'There are no right or wrong answers—choose the response that best reflects your real habits while driving or riding.',
      stepCTitle: 'Section C · Survey Result',
      stepCHeading: 'View your driver profile & legend',
      stepCDesc: 'Results immediately show your profile across 4 categories (Risk-Taker, Defensive, Distracted/Reactive, Rule-Compliant).',
      profilesEyebrow: '4 Driver Behaviour Categories (Official Legend)',
      profilesTitle: 'Explore the 4 driver behaviour profiles',
      profilesLead: 'Select any profile below to inspect its behavioural traits and official legend summary.',
      noticeBadge: 'Awareness & Coaching Notice',
      noticeHeading: 'About this assessment',
      adminPortalEyebrow: 'Administrator Portal',
      adminPortalHeading: 'Access analytics, QR & Excel exports',
      adminPortalDesc: 'Review staff submissions by department, position, shift, 4-profile metrics, QR poster, and 4-sheet Excel exports.',
      adminPortalBtn: 'Open Admin Portal',
      surveyStageA: 'Section A · Employee Information',
      surveyStageReview: 'Final Review · Section B',
      surveyHeadingA: 'Section A: Employee Information',
      surveySubA: 'Complete your employee information below before answering the 30 scenarios in Section B.',
      labelFullName: 'Full Name (Nama)',
      phFullName: 'e.g. Aiman bin Aziz',
      labelEmployeeId: 'Employee ID (No. ID)',
      phEmployeeId: 'e.g. 004821',
      labelPosition: 'Position (Jawatan)',
      optSelectPosition: '-- Select Position --',
      phPositionOther: 'Specify your position',
      labelDepartment: 'Shop / Department',
      optSelectDept: '-- Select Shop / Department --',
      phDepartmentOther: 'Specify your Shop / Department',
      labelShift: 'Shift (Syif)',
      phShiftOther: 'Specify your shift (e.g. Normal / Special)',
      btnBack: 'Back',
      btnBeginB: 'Continue to Section B',
      btnReviewAll: 'Review All',
      btnPrev: 'Previous',
      btnNext: 'Continue',
      btnReviewSubmit: 'Review & Submit',
      reviewHeading: 'Review your responses before submitting',
      reviewSub: 'Click any checkpoint below to update your choice. All 30 scenarios must be answered to view Section C.',
      reviewBackBtn: 'Back to Checkpoint 30',
      submitBtn: 'Submit & View Result',
      resultEyebrow: 'Section C · Survey Result',
      resultOverallLabel: 'Overall Score',
      resultDownloadBtn: 'Download Result Card (PNG)',
      resultNewBtn: 'New Assessment',
      resultPrivacyNote: 'Privacy note: The downloaded PNG card shows only your score, driver profile, and top triggers—no Name or Employee ID is included.',
      resultLegendHeading: 'Driver Profile Legend (4 Categories)',
      resultLegendSub: 'Complete reference guide for all four driving and riding behaviour profiles.',
      resultMixHeading: 'Response Profile Mix',
      resultMixSub: 'Distribution of your 30 responses across profile codes D, S, T, R, and H.',
      resultBarsHeading: 'Profile Code Breakdown',
      resultBarsSub: 'Count and share across all 30 scenarios (D=5, S=4, T=3, R=2, H=1).',
      resultGuideHeading: 'Coaching & Intervention Guide',
      resultGuideSub: 'Constructive next steps aligned with your driver behaviour profile.',
      resultInterventionLabel: 'Recommended Focus',
      resultTipsHeading: 'Constructive Safety Guidance',
      resultTipsSub: 'Practical everyday habits for safer driving and riding.',
      resultTriggersHeading: 'Behaviour Trigger Analysis (10 Groups)',
      resultTriggersSub: 'Score breakdown across the 10 workplace and road risk trigger groups.',
      resultEmptyHeading: 'Complete Sections A & B first',
      resultEmptyDesc: 'No assessment result was found in this session. Complete your employee details and 30 scenarios to view your profile.',
      loginHeading: 'Admin Portal Sign In',
      loginSub: 'Enter your administrator username and password to review Driver Behaviour & Risk Profiling analytics.',
      loginBtn: 'Sign In to Dashboard',
      dashLogout: 'Logout',
      dashPrint: 'Print Report',
      dashExport: 'Export Excel (4 Sheets)'
    }
  };

  function getSavedLang() {
    try {
      if (typeof localStorage !== 'undefined') {
        const val = localStorage.getItem(STORAGE_KEY);
        if (val === 'ms' || val === 'en') return val;
      }
    } catch (_) {}
    return null;
  }

  function getLang() {
    return currentLang;
  }

  function t(key) {
    const pack = DICT[currentLang] || DICT.ms;
    return pack[key] !== undefined ? pack[key] : (DICT.ms[key] || key);
  }

  function applyDomTranslations() {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = currentLang === 'ms' ? 'ms' : 'en';

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) el.setAttribute('placeholder', t(key));
    });

    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      const bLang = btn.getAttribute('data-lang');
      const active = bLang === currentLang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function setLang(nextLang, persist) {
    if (nextLang !== 'ms' && nextLang !== 'en') return;
    currentLang = nextLang;
    if (persist !== false) {
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(STORAGE_KEY, currentLang);
        }
      } catch (_) {}
    }
    applyDomTranslations();
    if (typeof window !== 'undefined' && typeof CustomEvent === 'function') {
      window.dispatchEvent(new CustomEvent('roadsense:langchange', { detail: { lang: currentLang } }));
    }
  }

  function initLang(options) {
    const opts = options || {};
    const saved = getSavedLang();
    if (saved) {
      currentLang = saved;
    } else if (opts.questionnaire) {
      currentLang = detectQuestionnaireLanguage(opts.questionnaire);
    } else {
      currentLang = 'ms';
    }
    applyDomTranslations();

    // Auto-detect from data/questionnaire.json when no explicit user preference exists
    if (!saved && !opts.questionnaire && typeof fetch === 'function' && typeof window !== 'undefined') {
      fetch('data/questionnaire.json', { cache: 'no-cache' })
        .then(function (res) { return res.ok ? res.json() : null; })
        .then(function (qData) {
          if (!qData || getSavedLang()) return;
          const detected = detectQuestionnaireLanguage(qData);
          if (detected !== currentLang) {
            setLang(detected, false);
          }
        })
        .catch(function () {});
    }
    return currentLang;
  }

  function bindLangSwitcher() {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      if (btn.getAttribute('data-lang-bound') === 'true') return;
      btn.setAttribute('data-lang-bound', 'true');
      btn.addEventListener('click', function () {
        const chosen = btn.getAttribute('data-lang');
        setLang(chosen, true);
      });
    });
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        bindLangSwitcher();
        initLang();
      });
    } else {
      bindLangSwitcher();
      initLang();
    }
  }

  return {
    detectQuestionnaireLanguage: detectQuestionnaireLanguage,
    getLang: getLang,
    setLang: setLang,
    initLang: initLang,
    applyDomTranslations: applyDomTranslations,
    t: t,
    DICT: DICT
  };
});
