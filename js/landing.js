/* ==========================================================================
   RoadSense V3 — RoadQuest Landing Page Controller
   Hydrates custom SVG icons, animated Malaysian road landscape, 3-step
   illustrations, and the provisional 5-band behaviour explorer.
   ========================================================================== */

(function () {
  'use strict';

  const Config = window.RoadSenseConfig;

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

  const disclaimerEl = document.getElementById('landing-disclaimer');
  if (disclaimerEl && Config) {
    disclaimerEl.textContent = Config.assessmentDisclaimer;
  }

  const tabsWrap = document.getElementById('personality-tabs');
  const detailWrap = document.getElementById('personality-detail');
  if (!tabsWrap || !detailWrap || !Config) return;

  let activeId = Config.classifications[0].id;

  function formatRange(band) {
    return band.minScore === 0 ? 'Below 60 / 150' : band.minScore + '–' + band.maxScore + ' / 150';
  }

  function renderTabs() {
    tabsWrap.innerHTML = '';
    Config.classifications.forEach(function (band) {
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
          '<div class="personality-pill-nick">' + band.shortLabel + '</div>' +
          '<div class="personality-pill-cat tabular">' + formatRange(band) + '</div>' +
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
    const band = Config.classifications.find(function (b) { return b.id === activeId; }) || Config.classifications[0];
    const iconKey = (typeof RQ_CLASS_ICONS !== 'undefined' && RQ_CLASS_ICONS[band.id]) || 'defensive';

    detailWrap.innerHTML =
      '<div class="personality-showcase-art">' +
        getPersonalityIllustration(band.id) +
      '</div>' +
      '<div>' +
        '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
          '<span class="badge" style="background:' + band.color + '1A;color:' + band.color + ';">' +
            getRQIcon(iconKey, 'icon icon-sm') +
            ' Provisional Band · ' + formatRange(band) +
          '</span>' +
        '</div>' +
        '<h3 style="font-size:26px;color:var(--primary);margin-top:10px;">' + band.label + '</h3>' +
        '<p style="margin-top:10px;font-size:15.5px;color:var(--text);line-height:1.65;">' +
          band.description +
        '</p>' +

        '<div class="trait-row">' +
          '<div class="trait-chip">' +
            '<div class="trait-chip-label">Primary Focus</div>' +
            '<div class="trait-chip-val">' + band.focus + '</div>' +
          '</div>' +
          '<div class="trait-chip">' +
            '<div class="trait-chip-label">Decision Tempo</div>' +
            '<div class="trait-chip-val">' + band.tempo + '</div>' +
          '</div>' +
          '<div class="trait-chip">' +
            '<div class="trait-chip-label">Intervention Guide</div>' +
            '<div class="trait-chip-val">' + band.intervention + '</div>' +
          '</div>' +
        '</div>' +

        '<div style="margin-top:18px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">' +
          '<span style="font-size:13px;color:var(--text-muted);">' +
            'Provisional thresholds pending pilot data validation and client confirmation.' +
          '</span>' +
          '<a href="survey.html" class="btn btn-primary btn-sm">' +
            'Start Assessment ' + getRQIcon('arrowRight', 'icon icon-sm') +
          '</a>' +
        '</div>' +
      '</div>';
  }

  renderTabs();
  renderDetail();
})();
