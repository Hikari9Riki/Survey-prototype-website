/* ==========================================================================
   RoadSense V4 — Interactive Survey Controller (Bahagian A & B)
   - Intro card (KENALI KARAKTER ANDA SEBAGAI PEMANDU / PENUNGGANG MOTOSIKAL)
   - Bahagian A: Nama, No. ID, Jawatan (+ Others), Syif (+ Others),
                 Shop / Jabatan (+ Others) — Phone Number removed
   - Bahagian B: 30 workplace/road scenarios with bilingual BM/EN rendering
     (auto-default matches questionnaire language) + moving vehicle progress
   - Bahagian C redirect to result.html upon submission
   ========================================================================== */

(function () {
  'use strict';

  const Config = window.RoadSenseConfig;
  const I18n = window.RoadSenseI18n;
  const Scoring = window.RoadSenseScoring;
  const Questionnaire = window.RoadSenseQuestionnaire;
  const DB = window.RoadSenseDB;

  document.querySelectorAll('[data-rq-icon]').forEach(function (el) {
    const name = el.getAttribute('data-rq-icon');
    const cls = el.getAttribute('data-rq-cls') || 'icon';
    el.innerHTML = getRQIcon(name, cls);
  });

  const introCard = document.getElementById('survey-intro-card');
  const introHeading = document.getElementById('survey-intro-heading');
  const introBody = document.getElementById('survey-intro-body');

  const stepDetails = document.getElementById('step-details');
  const stepQuestions = document.getElementById('step-questions');
  const stepReview = document.getElementById('step-review');
  const questionStage = document.getElementById('question-stage');
  const detailsForm = document.getElementById('details-form');

  const fullNameInput = document.getElementById('fullName');
  const employeeIdInput = document.getElementById('employeeId');
  const positionSelect = document.getElementById('position');
  const positionOtherWrap = document.getElementById('position-other-wrap');
  const positionOtherInput = document.getElementById('positionOther');
  const departmentSelect = document.getElementById('department');
  const departmentOtherWrap = document.getElementById('department-other-wrap');
  const departmentOtherInput = document.getElementById('departmentOther');
  const shiftHidden = document.getElementById('shift');
  const shiftSelector = document.getElementById('shift-selector');
  const shiftOtherWrap = document.getElementById('shift-other-wrap');
  const shiftOtherInput = document.getElementById('shiftOther');

  const stageLabel = document.getElementById('journey-stage-label');
  const pctPill = document.getElementById('journey-pct-pill');
  const roadFill = document.getElementById('road-fill');
  const vehicleMarker = document.getElementById('road-vehicle-marker');
  const cpJumpBar = document.getElementById('cp-jump-bar');
  const cpAnsweredSummary = document.getElementById('cp-answered-summary');
  const cpJumpToggle = document.getElementById('cp-jump-toggle');
  const cpGrid30 = document.getElementById('cp-grid-30');

  const reviewList = document.getElementById('review-list');
  const reviewStatusCount = document.getElementById('review-status-count');
  const reviewMissingAlert = document.getElementById('review-missing-alert');
  const reviewBackBtn = document.getElementById('review-back');
  const submitBtn = document.getElementById('questions-submit');

  let questions = [];
  let mode = 'details'; // 'details' | 'question' | 'review'
  let currentIndex = 0;
  let lastDirection = 'forward';
  let answers = {};
  let isSubmitting = false;
  const submissionToken = 'RS4-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);

  function getLang() {
    return I18n ? I18n.getLang() : 'ms';
  }

  function toast(msg, type) {
    const c = document.getElementById('toast-container');
    const t = document.createElement('div');
    t.className = 'toast ' + (type || '');
    t.textContent = msg;
    c.appendChild(t);
    setTimeout(function () { t.remove(); }, 3200);
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  vehicleMarker.innerHTML = getMiniVehicleSVG('car');

  function animateVehicleLaunch() {
    vehicleMarker.classList.remove('entering');
    void vehicleMarker.offsetWidth;
    vehicleMarker.classList.add('entering');
  }

  function renderIntro() {
    const lang = getLang();
    const pack = (Config.intro && Config.intro[lang]) || Config.intro.ms;
    if (introHeading) introHeading.textContent = pack.heading;
    if (introBody) {
      introBody.innerHTML = pack.paragraphs.map(function (p) {
        return '<p>' + escapeHtml(p) + '</p>';
      }).join('');
    }
  }

  function renderSectionAOptions() {
    const lang = getLang();
    const prevPos = positionSelect.value;
    positionSelect.innerHTML = '<option value="">' + escapeHtml(lang === 'ms' ? '-- Pilih Jawatan --' : '-- Select Position --') + '</option>';
    Config.positions.forEach(function (p) {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = (lang === 'ms' ? p.labelMs : p.labelEn) || p.label;
      positionSelect.appendChild(opt);
    });
    positionSelect.value = prevPos;

    const prevDept = departmentSelect.value;
    departmentSelect.innerHTML = '<option value="">' + escapeHtml(lang === 'ms' ? '-- Pilih Shop / Jabatan --' : '-- Select Shop / Department --') + '</option>';
    Config.getAvailableDepartments().forEach(function (d) {
      const opt = document.createElement('option');
      opt.value = d.id;
      opt.textContent = (lang === 'ms' ? d.labelMs : d.labelEn) || d.label;
      departmentSelect.appendChild(opt);
    });
    departmentSelect.value = prevDept;

    const selectedShift = shiftHidden.value;
    shiftSelector.innerHTML = '';
    Config.shifts.forEach(function (s) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vehicle-card' + (selectedShift === s.code ? ' selected' : '');
      btn.setAttribute('data-shift', s.code);
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', selectedShift === s.code ? 'true' : 'false');
      const sLabel = (lang === 'ms' ? s.labelMs : s.labelEn) || s.label;
      btn.innerHTML =
        '<span class="vehicle-card-check">' + getRQIcon('check', 'icon icon-sm') + '</span>' +
        '<span class="shift-badge-circle">' + escapeHtml(s.shortCode || s.code) + '</span>' +
        '<span class="vehicle-card-title">' + escapeHtml(sLabel) + '</span>';
      btn.addEventListener('click', function () {
        selectShift(s.code);
      });
      shiftSelector.appendChild(btn);
    });

    syncConditionalOtherFields();
  }

  function syncConditionalOtherFields() {
    positionOtherWrap.classList.toggle('hidden', positionSelect.value !== 'OTHERS');
    departmentOtherWrap.classList.toggle('hidden', departmentSelect.value !== 'OTHERS');
    shiftOtherWrap.classList.toggle('hidden', shiftHidden.value !== 'OTHERS');
  }

  function selectShift(code) {
    shiftHidden.value = code;
    shiftSelector.querySelectorAll('.vehicle-card').forEach(function (card) {
      const isSel = card.getAttribute('data-shift') === code;
      card.classList.toggle('selected', isSel);
      card.setAttribute('aria-checked', isSel ? 'true' : 'false');
    });
    clearFieldError('shift');
    clearFieldError('shiftOther');
    syncConditionalOtherFields();
    if (code === 'OTHERS') {
      shiftOtherInput.focus();
    }
  }

  function setFieldError(field, message) {
    const errEl = document.getElementById('err-' + field);
    const inputEl = document.getElementById(field);
    if (errEl) errEl.textContent = message;
    if (inputEl && inputEl.classList) inputEl.classList.add('invalid');
  }

  function clearFieldError(field) {
    const errEl = document.getElementById('err-' + field);
    const inputEl = document.getElementById(field);
    if (errEl) errEl.textContent = '';
    if (inputEl && inputEl.classList) inputEl.classList.remove('invalid');
  }

  [fullNameInput, employeeIdInput, positionSelect, positionOtherInput, departmentSelect, departmentOtherInput, shiftOtherInput].forEach(function (el) {
    el.addEventListener('input', function () { clearFieldError(el.id); });
    el.addEventListener('change', function () {
      clearFieldError(el.id);
      syncConditionalOtherFields();
    });
  });

  function getRespondentInput() {
    return {
      fullName: fullNameInput.value,
      employeeId: employeeIdInput.value,
      position: positionSelect.value,
      positionOther: positionOtherInput.value,
      department: departmentSelect.value,
      departmentOther: departmentOtherInput.value,
      shift: shiftHidden.value,
      shiftOther: shiftOtherInput.value
    };
  }

  function validateSectionA() {
    ['fullName', 'employeeId', 'position', 'positionOther', 'department', 'departmentOther', 'shift', 'shiftOther'].forEach(clearFieldError);
    syncConditionalOtherFields();
    const res = Scoring.validateRespondentDetails(getRespondentInput(), Config);
    if (!res.valid) {
      Object.keys(res.errors).forEach(function (field) {
        setFieldError(field, res.errors[field]);
      });
      const firstKey = Object.keys(res.errors)[0];
      const focusEl = document.getElementById(firstKey);
      if (focusEl && typeof focusEl.focus === 'function') focusEl.focus();
      const lang = getLang();
      toast(lang === 'ms' ? 'Sila lengkapkan semua maklumat Bahagian A yang diperlukan.' : 'Please complete all required Section A fields.', 'error');
      return false;
    }
    return true;
  }

  function countAnswered() {
    return Object.keys(answers).length;
  }

  function renderRoadProgress() {
    const lang = getLang();
    const total = questions.length || 30;
    const answered = countAnswered();
    const answeredPct = Math.round((answered / total) * 100);
    pctPill.textContent = answeredPct + '% ' + (lang === 'ms' ? 'Siap' : 'Complete');
    cpAnsweredSummary.textContent = answered + ' / ' + total + (lang === 'ms' ? ' soalan dijawab' : ' checkpoints answered');
    const isGridHidden = cpGrid30.classList.contains('hidden');
    cpJumpToggle.textContent = lang === 'ms'
      ? (isGridHidden ? 'Papar semua 30 soalan' : 'Sembunyi senarai')
      : (isGridHidden ? 'Show all 30 checkpoints' : 'Hide checkpoints');

    let posPct = 0;
    if (mode === 'details') {
      stageLabel.textContent = lang === 'ms' ? 'Bahagian A · Maklumat Pekerja' : 'Section A · Employee Information';
      posPct = 0;
      cpJumpBar.classList.add('hidden');
      cpGrid30.classList.add('hidden');
    } else if (mode === 'question') {
      const q = questions[currentIndex];
      const prefix = lang === 'ms' ? 'Bahagian B · Soalan ' : 'Section B · Checkpoint ';
      stageLabel.textContent = prefix + (currentIndex + 1) + ' / ' + total + ' · ' + (q ? q.dimension : '');
      posPct = ((currentIndex + 1) / total) * 100;
      cpJumpBar.classList.remove('hidden');
    } else {
      stageLabel.textContent = (lang === 'ms' ? 'Semakan Akhir · ' : 'Final Review · ') + answered + ' / ' + total;
      posPct = 100;
      cpJumpBar.classList.remove('hidden');
    }

    roadFill.style.width = posPct + '%';
    vehicleMarker.style.left = posPct + '%';
    renderCheckpointGrid();
  }

  function renderCheckpointGrid() {
    if (!questions.length) return;
    cpGrid30.innerHTML = '';
    questions.forEach(function (q, idx) {
      const isDone = Boolean(answers[String(q.id)]);
      const isActive = mode === 'question' && idx === currentIndex;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cp-dot' + (isActive ? ' active' : isDone ? ' completed' : '');
      btn.title = 'Q' + q.id;
      btn.setAttribute('aria-label', 'Go to question ' + q.id);
      btn.innerHTML = isDone && !isActive ? getRQIcon('check', 'icon icon-sm') : String(q.id);
      btn.addEventListener('click', function () {
        lastDirection = idx < currentIndex ? 'back' : 'forward';
        currentIndex = idx;
        showQuestion(false);
      });
      cpGrid30.appendChild(btn);
    });
  }

  cpJumpToggle.addEventListener('click', function () {
    const isHidden = cpGrid30.classList.toggle('hidden');
    cpJumpToggle.setAttribute('aria-expanded', isHidden ? 'false' : 'true');
    const lang = getLang();
    cpJumpToggle.textContent = lang === 'ms'
      ? (isHidden ? 'Papar semua 30 soalan' : 'Sembunyi senarai')
      : (isHidden ? 'Show all 30 checkpoints' : 'Hide checkpoints');
  });

  function showView(nextMode) {
    mode = nextMode;
    if (introCard) introCard.classList.toggle('hidden', mode !== 'details');
    stepDetails.classList.toggle('hidden', mode !== 'details');
    stepQuestions.classList.toggle('hidden', mode !== 'question');
    stepReview.classList.toggle('hidden', mode !== 'review');
    renderRoadProgress();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showQuestion(isLaunch) {
    renderCurrentQuestion();
    if (isLaunch) animateVehicleLaunch();
    showView('question');
  }

  function getQuestionText(q) {
    return getLang() === 'en' && q.question_en ? q.question_en : q.question;
  }

  function getOptionText(opt) {
    return getLang() === 'en' && opt.text_en ? opt.text_en : opt.text;
  }

  function renderCurrentQuestion() {
    if (!questions.length) return;
    const lang = getLang();
    const q = questions[currentIndex];
    const selected = answers[String(q.id)] || null;
    const isLast = currentIndex === questions.length - 1;

    const optionsHtml = q.options.map(function (opt) {
      const isSel = selected === opt.key;
      return (
        '<label class="option-card' + (isSel ? ' selected' : '') + '" data-opt="' + opt.key + '">' +
          '<input type="radio" name="q_' + q.id + '" value="' + opt.key + '"' + (isSel ? ' checked' : '') + ' />' +
          '<span class="option-letter">' + opt.key + '</span>' +
          '<span class="option-text">' + escapeHtml(getOptionText(opt)) + '</span>' +
          '<span class="option-check-icon" aria-hidden="true">' + getRQIcon('check', 'icon icon-sm') + '</span>' +
        '</label>'
      );
    }).join('');

    const qLabel = lang === 'ms' ? 'Soalan ' : 'Checkpoint ';
    const prevLabel = currentIndex === 0
      ? (lang === 'ms' ? ' Bahagian A' : ' Section A')
      : (lang === 'ms' ? ' Sebelum' : ' Previous');
    const reviewLabel = lang === 'ms' ? 'Semak Semua' : 'Review All';
    const nextLabel = isLast
      ? (lang === 'ms' ? 'Semak &amp; Hantar ' : 'Review &amp; Submit ')
      : (lang === 'ms' ? 'Seterusnya ' : 'Continue ');

    questionStage.innerHTML =
      '<div class="checkpoint-card' + (lastDirection === 'back' ? ' slide-back' : '') + '">' +
        '<div class="checkpoint-header">' +
          '<span class="badge tabular">' + qLabel + String(q.id).padStart(2, '0') + ' / ' + questions.length + '</span>' +
          '<span class="checkpoint-title-tag">' + escapeHtml(q.dimension) + '</span>' +
        '</div>' +
        '<div class="scenario-art-frame">' +
          getScenarioIllustration(q.id, 'car') +
        '</div>' +
        '<h2 class="scenario-question">' + escapeHtml(getQuestionText(q)) + '</h2>' +
        '<div class="options-list" role="radiogroup" aria-label="Question ' + q.id + ' options">' +
          optionsHtml +
        '</div>' +
        '<div class="checkpoint-footer">' +
          '<button type="button" class="btn btn-outline" id="q-prev">' +
            getRQIcon('arrowLeft', 'icon icon-sm') +
            prevLabel +
          '</button>' +
          '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
            '<button type="button" class="btn btn-ghost btn-sm" id="q-review-btn">' + reviewLabel + '</button>' +
            '<button type="button" class="btn btn-primary" id="q-next">' +
              nextLabel +
              getRQIcon('arrowRight', 'icon icon-sm') +
            '</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    questionStage.querySelectorAll('.option-card').forEach(function (card) {
      card.addEventListener('click', function () {
        const chosen = card.getAttribute('data-opt');
        answers[String(q.id)] = chosen;
        questionStage.querySelectorAll('.option-card').forEach(function (c) {
          c.classList.toggle('selected', c === card);
          const inp = c.querySelector('input');
          if (inp) inp.checked = (c === card);
        });
        renderRoadProgress();
      });
    });

    document.getElementById('q-prev').addEventListener('click', function () {
      lastDirection = 'back';
      if (currentIndex === 0) {
        showView('details');
      } else {
        currentIndex -= 1;
        showQuestion(false);
      }
    });

    document.getElementById('q-review-btn').addEventListener('click', openReview);

    document.getElementById('q-next').addEventListener('click', function () {
      if (!answers[String(q.id)]) {
        toast(getLang() === 'ms' ? 'Sila pilih satu jawapan sebelum meneruskan.' : 'Please select an answer before continuing.', 'error');
        return;
      }
      if (isLast) {
        openReview();
      } else {
        lastDirection = 'forward';
        currentIndex += 1;
        showQuestion(false);
      }
    });
  }

  function renderReviewList() {
    const lang = getLang();
    const total = questions.length;
    const answered = countAnswered();
    const missing = questions.filter(function (q) { return !answers[String(q.id)]; });

    reviewStatusCount.textContent = answered + ' / ' + total + (lang === 'ms' ? ' dijawab' : ' answered');

    if (missing.length > 0) {
      reviewMissingAlert.classList.remove('hidden');
      reviewMissingAlert.innerHTML =
        '<span><strong>' + missing.length + (lang === 'ms' ? ' soalan belum dijawab: ' : ' unanswered checkpoint(s): ') + '</strong>' +
        missing.map(function (m) { return 'Q' + m.id; }).join(', ') +
        (lang === 'ms' ? '. Sila jawab semua 30 soalan.' : '. Please answer all 30 questions before submitting.') + '</span>';
      submitBtn.disabled = true;
    } else {
      reviewMissingAlert.classList.add('hidden');
      reviewMissingAlert.textContent = '';
      submitBtn.disabled = false;
    }

    reviewList.innerHTML = '';
    questions.forEach(function (q, idx) {
      const ansKey = answers[String(q.id)];
      const optObj = q.options.find(function (o) { return o.key === ansKey; });
      const row = document.createElement('div');
      row.className = 'review-item' + (!ansKey ? ' missing' : '');
      row.innerHTML =
        '<div style="flex:1;">' +
          '<div class="review-q"><strong>Q' + q.id + '.</strong> ' + escapeHtml(getQuestionText(q)) + '</div>' +
          '<div class="review-a">' +
            (optObj
              ? '[' + ansKey + '] ' + escapeHtml(getOptionText(optObj))
              : '<span style="color:#8A5400;">' + (lang === 'ms' ? 'Belum dijawab' : 'Not answered yet') + '</span>') +
          '</div>' +
        '</div>' +
        '<button type="button" class="btn btn-outline btn-sm">' +
          (ansKey ? (lang === 'ms' ? 'Tukar' : 'Change') : (lang === 'ms' ? 'Jawab' : 'Answer')) +
        '</button>';

      row.querySelector('button').addEventListener('click', function () {
        lastDirection = 'back';
        currentIndex = idx;
        showQuestion(false);
      });
      reviewList.appendChild(row);
    });
  }

  function openReview() {
    renderReviewList();
    showView('review');
  }

  detailsForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validateSectionA()) return;
    if (!questions.length) {
      toast(getLang() === 'ms' ? 'Soalan sedang dimuatkan. Sila tunggu sebentar.' : 'Questionnaire is still loading. Please wait a moment.', 'error');
      return;
    }
    lastDirection = 'forward';
    showQuestion(true);
  });

  reviewBackBtn.addEventListener('click', function () {
    lastDirection = 'back';
    currentIndex = questions.length - 1;
    showQuestion(false);
  });

  submitBtn.addEventListener('click', async function () {
    if (isSubmitting) return;
    if (!validateSectionA()) {
      showView('details');
      return;
    }
    const missing = questions.filter(function (q) { return !answers[String(q.id)]; });
    if (missing.length > 0) {
      openReview();
      toast(getLang() === 'ms' ? 'Sila lengkapkan semua 30 soalan dahulu.' : 'Please complete all 30 checkpoints before submitting.', 'error');
      return;
    }

    isSubmitting = true;
    submitBtn.disabled = true;
    const origHtml = submitBtn.innerHTML;
    submitBtn.textContent = getLang() === 'ms' ? 'Mengira & Menyimpan...' : 'Calculating & Saving...';

    try {
      await DB.submitAssessment({
        submissionToken: submissionToken,
        respondent: getRespondentInput(),
        answers: answers
      });
      window.location.href = 'result.html';
    } catch (err) {
      isSubmitting = false;
      submitBtn.disabled = false;
      submitBtn.innerHTML = origHtml;
      toast(err.message || 'Unable to submit assessment.', 'error');
    }
  });

  window.addEventListener('roadsense:langchange', function () {
    renderIntro();
    renderSectionAOptions();
    renderRoadProgress();
    if (mode === 'question') renderCurrentQuestion();
    if (mode === 'review') renderReviewList();
  });

  renderIntro();
  renderSectionAOptions();

  Questionnaire.load()
    .then(function (data) {
      questions = data.questions;
      if (I18n) {
        I18n.initLang({ questionnaire: data });
      }
      renderIntro();
      renderSectionAOptions();
      renderRoadProgress();
    })
    .catch(function (err) {
      toast('Failed to load questionnaire: ' + err.message, 'error');
    });
})();
