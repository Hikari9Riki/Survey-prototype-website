/* ==========================================================================
   RoadSense V3 — RoadQuest Interactive Survey Controller (Sections A & B)
   - Section A: Full Name, Employee ID (string), Phone Number (string),
                Shop/Department dropdown, Shift cards (A, B, N).
   - Section B: 30 verbatim Excel workplace scenarios with RoadQuest's
                animated moving vehicle, illustrated checkpoint cards,
                30-checkpoint jump grid, and pre-submission review.
   - Zero score/profile-code disclosure during assessment.
   - Duplicate-submission prevention via submissionToken + button lock.
   ========================================================================== */

(function () {
  'use strict';

  const Config = window.RoadSenseConfig;
  const Scoring = window.RoadSenseScoring;
  const Questionnaire = window.RoadSenseQuestionnaire;
  const DB = window.RoadSenseDB;

  // Hydrate static RoadQuest icons
  document.querySelectorAll('[data-rq-icon]').forEach(function (el) {
    const name = el.getAttribute('data-rq-icon');
    const cls = el.getAttribute('data-rq-cls') || 'icon';
    el.innerHTML = getRQIcon(name, cls);
  });

  // DOM References
  const stepDetails = document.getElementById('step-details');
  const stepQuestions = document.getElementById('step-questions');
  const stepReview = document.getElementById('step-review');
  const questionStage = document.getElementById('question-stage');
  const detailsForm = document.getElementById('details-form');

  const fullNameInput = document.getElementById('fullName');
  const employeeIdInput = document.getElementById('employeeId');
  const phoneInput = document.getElementById('phoneNumber');
  const departmentSelect = document.getElementById('department');
  const deptTestNotice = document.getElementById('dept-test-notice');
  const shiftHidden = document.getElementById('shift');
  const shiftSelector = document.getElementById('shift-selector');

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

  // State
  let questions = [];
  let mode = 'details'; // 'details' | 'question' | 'review'
  let currentIndex = 0; // 0..29
  let lastDirection = 'forward';
  let answers = {}; // { "1": "A", ... }
  let isSubmitting = false;
  const submissionToken = 'RS3-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);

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

  // Set default RoadQuest vehicle marker sprite
  vehicleMarker.innerHTML = getMiniVehicleSVG('car');

  function animateVehicleLaunch() {
    vehicleMarker.classList.remove('entering');
    void vehicleMarker.offsetWidth;
    vehicleMarker.classList.add('entering');
  }

  // Initialize Section A inputs
  function initSectionA() {
    const depts = Config.getAvailableDepartments();
    if (depts.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'Official department list not configured yet';
      departmentSelect.appendChild(opt);
      departmentSelect.disabled = true;
    } else {
      let hasTest = false;
      depts.forEach(function (d) {
        const opt = document.createElement('option');
        opt.value = d.id;
        opt.textContent = d.label;
        departmentSelect.appendChild(opt);
        if (d.isTestData) hasTest = true;
      });
      if (hasTest && deptTestNotice) deptTestNotice.classList.remove('hidden');
    }

    // Shift A, B, N cards styled like RoadQuest vehicle cards
    shiftSelector.innerHTML = '';
    Config.shifts.forEach(function (s) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vehicle-card';
      btn.setAttribute('data-shift', s.code);
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', 'false');
      btn.innerHTML =
        '<span class="vehicle-card-check">' + getRQIcon('check', 'icon icon-sm') + '</span>' +
        '<span class="shift-badge-circle">' + escapeHtml(s.code) + '</span>' +
        '<span class="vehicle-card-title">' + escapeHtml(s.label) + '</span>';
      btn.addEventListener('click', function () {
        selectShift(s.code);
      });
      shiftSelector.appendChild(btn);
    });
  }

  function selectShift(code) {
    shiftHidden.value = code;
    shiftSelector.querySelectorAll('.vehicle-card').forEach(function (card) {
      const isSel = card.getAttribute('data-shift') === code;
      card.classList.toggle('selected', isSel);
      card.setAttribute('aria-checked', isSel ? 'true' : 'false');
    });
    clearFieldError('shift');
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

  [fullNameInput, employeeIdInput, phoneInput, departmentSelect].forEach(function (el) {
    el.addEventListener('input', function () { clearFieldError(el.id); });
    el.addEventListener('change', function () { clearFieldError(el.id); });
  });

  function getRespondentInput() {
    return {
      fullName: fullNameInput.value,
      employeeId: employeeIdInput.value,
      department: departmentSelect.value,
      shift: shiftHidden.value,
      phoneNumber: phoneInput.value
    };
  }

  function validateSectionA() {
    ['fullName', 'employeeId', 'department', 'shift', 'phoneNumber'].forEach(clearFieldError);
    const res = Scoring.validateRespondentDetails(getRespondentInput(), Config);
    if (!res.valid) {
      Object.keys(res.errors).forEach(function (field) {
        setFieldError(field, res.errors[field]);
      });
      const firstKey = Object.keys(res.errors)[0];
      const focusEl = document.getElementById(firstKey);
      if (focusEl && typeof focusEl.focus === 'function') focusEl.focus();
      toast('Please complete all required employee details.', 'error');
      return false;
    }
    return true;
  }

  function countAnswered() {
    return Object.keys(answers).length;
  }

  function renderRoadProgress() {
    const total = questions.length || 30;
    const answered = countAnswered();
    const answeredPct = Math.round((answered / total) * 100);
    pctPill.textContent = answeredPct + '% Complete';
    cpAnsweredSummary.textContent = answered + ' of ' + total + ' checkpoints answered';

    let posPct = 0;
    if (mode === 'details') {
      stageLabel.textContent = 'Section A · Respondent Information';
      posPct = 0;
      cpJumpBar.classList.add('hidden');
      cpGrid30.classList.add('hidden');
    } else if (mode === 'question') {
      const q = questions[currentIndex];
      stageLabel.textContent = 'Checkpoint ' + (currentIndex + 1) + ' of ' + total + ' · ' + (q ? q.dimension : '');
      posPct = ((currentIndex + 1) / total) * 100;
      cpJumpBar.classList.remove('hidden');
    } else {
      stageLabel.textContent = 'Final Review · ' + answered + ' of ' + total + ' Completed';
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
      btn.title = 'Checkpoint ' + q.id + (isDone ? ' (Answered)' : ' (Unanswered)');
      btn.setAttribute('aria-label', 'Go to checkpoint ' + q.id);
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
    cpJumpToggle.textContent = isHidden ? 'Show all 30 checkpoints' : 'Hide checkpoints';
  });

  function showView(nextMode) {
    mode = nextMode;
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

  function renderCurrentQuestion() {
    const q = questions[currentIndex];
    const selected = answers[String(q.id)] || null;
    const isLast = currentIndex === questions.length - 1;

    const optionsHtml = q.options.map(function (opt) {
      const isSel = selected === opt.key;
      return (
        '<label class="option-card' + (isSel ? ' selected' : '') + '" data-opt="' + opt.key + '">' +
          '<input type="radio" name="q_' + q.id + '" value="' + opt.key + '"' + (isSel ? ' checked' : '') + ' />' +
          '<span class="option-letter">' + opt.key + '</span>' +
          '<span class="option-text">' + escapeHtml(opt.text) + '</span>' +
          '<span class="option-check-icon" aria-hidden="true">' + getRQIcon('check', 'icon icon-sm') + '</span>' +
        '</label>'
      );
    }).join('');

    questionStage.innerHTML =
      '<div class="checkpoint-card' + (lastDirection === 'back' ? ' slide-back' : '') + '">' +
        '<div class="checkpoint-header">' +
          '<span class="badge tabular">Checkpoint ' + String(q.id).padStart(2, '0') + ' / ' + questions.length + '</span>' +
          '<span class="checkpoint-title-tag">' + escapeHtml(q.dimension) + '</span>' +
        '</div>' +
        '<div class="scenario-art-frame">' +
          getScenarioIllustration(q.id, 'car') +
        '</div>' +
        '<h2 class="scenario-question">' + escapeHtml(q.question) + '</h2>' +
        '<div class="options-list" role="radiogroup" aria-label="Checkpoint ' + q.id + ' options">' +
          optionsHtml +
        '</div>' +
        '<div class="checkpoint-footer">' +
          '<button type="button" class="btn btn-outline" id="q-prev">' +
            getRQIcon('arrowLeft', 'icon icon-sm') +
            (currentIndex === 0 ? ' Section A' : ' Previous') +
          '</button>' +
          '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
            '<button type="button" class="btn btn-ghost btn-sm" id="q-review-btn">Review All</button>' +
            '<button type="button" class="btn btn-primary" id="q-next">' +
              (isLast ? 'Review &amp; Submit ' : 'Continue ') +
              getRQIcon('arrowRight', 'icon icon-sm') +
            '</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    // Selection handler (never reveals score or profile code)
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
        toast('Please select an answer before continuing.', 'error');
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

  function openReview() {
    const total = questions.length;
    const answered = countAnswered();
    const missing = questions.filter(function (q) { return !answers[String(q.id)]; });

    reviewStatusCount.textContent = answered + ' of ' + total + ' answered';

    if (missing.length > 0) {
      reviewMissingAlert.classList.remove('hidden');
      reviewMissingAlert.innerHTML =
        '<span><strong>' + missing.length + ' unanswered checkpoint(s):</strong> ' +
        missing.map(function (m) { return 'Q' + m.id; }).join(', ') +
        '. Please answer all 30 questions before submitting.</span>';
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
          '<div class="review-q"><strong>Q' + q.id + '.</strong> ' + escapeHtml(q.question) + '</div>' +
          '<div class="review-a">' +
            (optObj
              ? '[' + ansKey + '] ' + escapeHtml(optObj.text)
              : '<span style="color:#8A5400;">Not answered yet</span>') +
          '</div>' +
        '</div>' +
        '<button type="button" class="btn btn-outline btn-sm">' + (ansKey ? 'Change' : 'Answer') + '</button>';

      row.querySelector('button').addEventListener('click', function () {
        lastDirection = 'back';
        currentIndex = idx;
        showQuestion(false);
      });
      reviewList.appendChild(row);
    });

    showView('review');
  }

  detailsForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validateSectionA()) return;
    if (!questions.length) {
      toast('Questionnaire is still loading. Please wait a moment.', 'error');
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
      toast('Please complete all 30 checkpoints before submitting.', 'error');
      return;
    }

    isSubmitting = true;
    submitBtn.disabled = true;
    const origHtml = submitBtn.innerHTML;
    submitBtn.textContent = 'Calculating & Saving...';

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

  initSectionA();
  Questionnaire.load()
    .then(function (data) {
      questions = data.questions;
      renderRoadProgress();
    })
    .catch(function (err) {
      toast('Failed to load questionnaire: ' + err.message, 'error');
    });
})();
