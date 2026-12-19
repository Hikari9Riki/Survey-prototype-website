/* ==========================================================================
   RoadSense V4 — Landing Page Controller
   Hydrates intro, custom SVG illustrations, 4 Driver Profiles Explorer,
   and live BM/EN updates.
   ========================================================================== */

(function () {
  'use strict';

  const Config = window.RoadSenseConfig;
  const I18n = window.RoadSenseI18n;

  document.querySelectorAll('[data-rq-icon]').forEach(function (el) {
    const name = el.getAttribute('data-rq-icon');
    const cls = el.getAttribute('data-rq-cls') || 'icon';
    el.innerHTML = getRQIcon(name, cls);
  });

  const heroScene = document.getElementById('hero-road-scene');
  if (heroScene) {
    heroScene.innerHTML = getHeroRoadLandscapeSVG();
  }

  for (let i = 1; i <= 3; i++) {
    const el = document.getElementById('step-illus-' + i);
    if (el) el.innerHTML = getHowItWorksIllustration(i);
  }

  const tabsWrap = document.getElementById('personality-tabs');
  const detailWrap = document.getElementById('personality-detail');
  const legendProfiles = Config.getLegendProfiles();
  let activeId = legendProfiles[0] ? legendProfiles[0].id : 'risk-taker';

  function getLang() {
    return I18n ? I18n.getLang() : 'ms';
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatRange(band, lang) {
    if (band.minScore === 0) {
      return lang === 'ms' ? '0–' + band.maxScore + ' / 150' : '0–' + band.maxScore + ' / 150';
    }
    return band.minScore + '–' + band.maxScore + ' / 150';
  }

  function renderIntro() {
    const lang = getLang();
    const introPack = (Config.intro && Config.intro[lang]) || Config.intro.ms;
    const headingEl = document.getElementById('landing-intro-heading');
    const bodyEl = document.getElementById('landing-intro-paragraphs');
    if (headingEl) headingEl.textContent = introPack.heading;
    if (bodyEl) {
      bodyEl.innerHTML = introPack.paragraphs.map(function (p) {
        return '<p>' + escapeHtml(p) + '</p>';
      }).join('');
    }

    const disclaimerEl = document.getElementById('landing-disclaimer');
    if (disclaimerEl) {
      disclaimerEl.textContent = lang === 'ms' ? Config.assessmentDisclaimerMs : Config.assessmentDisclaimer;
    }

    const protoList = document.getElementById('landing-proto-list');
    if (protoList) {
      const items = lang === 'ms'
        ? [
            '<strong>4 Profil Pemandu Rasmi:</strong> Mengklasifikasikan keputusan kepada Risk-Taker, Defensive, Distracted/Reactive atau Rule-Compliant Driver berserta legenda penuh.',
            '<strong>Eksport Excel 4 Helaian &amp; Kod QR:</strong> Admin boleh menyemak statistik jabatan, jawatan dan syif, mencetak laporan, serta memuat turun kod QR.',
            '<strong>Mod Pratonton Tempatan:</strong> Data disimpan di pelayar secara tempatan sehingga Netlify Functions + Supabase PostgreSQL dikonfigurasi.'
          ]
        : [
            '<strong>4 Official Driver Profiles:</strong> Classifies results into Risk-Taker, Defensive, Distracted/Reactive, or Rule-Compliant Driver with full legend reference.',
            '<strong>4-Sheet Excel Exports &amp; QR Access:</strong> Authorized admins can review department, position, and shift analytics, print reports, and download QR posters.',
            '<strong>Local Preview Mode:</strong> Stores responses locally in the browser until Netlify Functions + Supabase PostgreSQL are configured.'
          ];
      protoList.innerHTML = items.map(function (html) {
        return '<li>' +
          '<span style="color:var(--primary);margin-top:2px;">' + getRQIcon('checkCircle', 'icon icon-sm') + '</span>' +
          '<span>' + html + '</span>' +
        '</li>';
      }).join('');
    }
  }

  function renderTabs() {
    if (!tabsWrap) return;
    const lang = getLang();
    tabsWrap.innerHTML = '';
    legendProfiles.forEach(function (band) {
      const isActive = band.id === activeId;
      const iconKey = (typeof RQ_CLASS_ICONS !== 'undefined' && RQ_CLASS_ICONS[band.id]) || 'defensive';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'personality-pill-card' + (isActive ? ' active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
      btn.style.setProperty('--tab-color', band.color);

      btn.innerHTML =
        '<span class="personality-pill-icon" style="background:' + band.color + '18;color:' + band.color + ';">' +
          getRQIcon(iconKey, 'icon icon-md') +
        '</span>' +
        '<div>' +
          '<div class="personality-pill-nick">' + band.legendOrder + '. ' + escapeHtml(band.shortLabel) + '</div>' +
          '<div class="personality-pill-cat tabular">' + escapeHtml(band.subtitle) + ' · ' + formatRange(band, lang) + '</div>' +
        '</div>';

      btn.addEventListener('click', function () {
        activeId = band.id;
        renderTabs();
        renderDetail();
      });

      tabsWrap.appendChild(btn);
    });
  }

  function renderDetail() {
    if (!detailWrap) return;
    const lang = getLang();
    const band = legendProfiles.find(function (b) { return b.id === activeId; }) || legendProfiles[0];
    const iconKey = (typeof RQ_CLASS_ICONS !== 'undefined' && RQ_CLASS_ICONS[band.id]) || 'defensive';
    const bullets = lang === 'ms' ? (band.bulletsMs || []) : (band.bulletsEn || band.bulletsMs || []);
    const focusVal = lang === 'ms' ? (band.focusMs || band.focus) : band.focus;
    const tempoVal = lang === 'ms' ? (band.tempoMs || band.tempo) : band.tempo;
    const intVal = lang === 'ms' ? (band.interventionMs || band.intervention) : band.intervention;

    detailWrap.innerHTML =
      '<div class="personality-showcase-art">' +
        getPersonalityIllustration(band.id) +
      '</div>' +
      '<div>' +
        '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
          '<span class="badge" style="background:' + band.color + '1A;color:' + band.color + ';">' +
            getRQIcon(iconKey, 'icon icon-sm') +
            ' #' + band.legendOrder + ' · ' + escapeHtml(band.subtitle) + ' · ' + formatRange(band, lang) +
          '</span>' +
        '</div>' +
        '<h3 style="font-size:26px;color:var(--primary);margin-top:10px;">' + band.legendOrder + '. ' + escapeHtml(band.label) + '</h3>' +
        '<ul class="legend-bullets" style="margin-top:12px;">' +
          bullets.map(function (b) { return '<li>' + escapeHtml(b) + '</li>'; }).join('') +
        '</ul>' +

        '<div class="trait-row">' +
          '<div class="trait-chip">' +
            '<div class="trait-chip-label">' + (lang === 'ms' ? 'Fokus Utama' : 'Primary Focus') + '</div>' +
            '<div class="trait-chip-val">' + escapeHtml(focusVal) + '</div>' +
          '</div>' +
          '<div class="trait-chip">' +
            '<div class="trait-chip-label">' + (lang === 'ms' ? 'Corak Keputusan' : 'Decision Tempo') + '</div>' +
            '<div class="trait-chip-val">' + escapeHtml(tempoVal) + '</div>' +
          '</div>' +
          '<div class="trait-chip">' +
            '<div class="trait-chip-label">' + (lang === 'ms' ? 'Bimbingan Disyorkan' : 'Coaching Guide') + '</div>' +
            '<div class="trait-chip-val">' + escapeHtml(intVal) + '</div>' +
          '</div>' +
        '</div>' +

        '<div style="margin-top:18px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">' +
          '<span style="font-size:13px;color:var(--text-muted);">' +
            (lang === 'ms' ? 'Julat markah sementara (skala 150) disahkan melalui data rintis.' : 'Provisional 150-point score thresholds subject to pilot validation.') +
          '</span>' +
          '<a href="survey.html" class="btn btn-primary btn-sm">' +
            (lang === 'ms' ? 'Mula Survey ' : 'Start Survey ') + getRQIcon('arrowRight', 'icon icon-sm') +
          '</a>' +
        '</div>' +
      '</div>';
  }

  function renderAll() {
    renderIntro();
    renderTabs();
    renderDetail();
  }

  window.addEventListener('roadsense:langchange', renderAll);
  renderAll();
})();
