/* ==========================================================================
   RoadSense V4 — Bahagian C: Survey Result Controller
   - Displays achieved Driver Profile (Risk-Taker, Defensive, Distracted/Reactive,
     or Rule-Compliant Driver), score /150, response donut, 10 triggers
   - Renders official 1..4 Profile Legend highlighting respondent's profile
   - Exports privacy-safe PNG card with logo1 (if uploaded) and zero PII
   ========================================================================== */

(function () {
  'use strict';

  const Config = window.RoadSenseConfig;
  const I18n = window.RoadSenseI18n;
  const DB = window.RoadSenseDB;
  const Logos = window.RoadSenseLogos;

  document.querySelectorAll('[data-rq-icon]').forEach(function (el) {
    const name = el.getAttribute('data-rq-icon');
    const cls = el.getAttribute('data-rq-cls') || 'icon';
    el.innerHTML = getRQIcon(name, cls);
  });

  const emptySection = document.getElementById('result-empty');
  const contentSection = document.getElementById('result-content');
  const record = DB.getLastResult();

  if (!record || !record.classification) {
    emptySection.classList.remove('hidden');
    contentSection.classList.add('hidden');
    return;
  }

  emptySection.classList.add('hidden');
  contentSection.classList.remove('hidden');

  function getLang() {
    return I18n ? I18n.getLang() : 'ms';
  }

  function toast(msg, type) {
    const c = document.getElementById('toast-container');
    const t = document.createElement('div');
    t.className = 'toast ' + (type || '');
    t.textContent = msg;
    c.appendChild(t);
    setTimeout(function () { t.remove(); }, 2800);
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatDateTime(iso) {
    try {
      return new Date(iso).toLocaleString('en-MY', {
        year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit'
      });
    } catch (_) {
      return String(iso || '');
    }
  }

  const cls = record.classification;
  const bandDef = Config.classifications.find(function (b) { return b.id === cls.id; }) || cls;
  const iconKey = (typeof RQ_CLASS_ICONS !== 'undefined' && RQ_CLASS_ICONS[cls.id]) || 'defensive';

  function renderResultContent() {
    const lang = getLang();
    const resp = record.respondent || {};

    document.getElementById('result-classification').textContent = cls.label;
    document.getElementById('result-personality-art').innerHTML = getPersonalityIllustration(cls.id);

    document.getElementById('result-badges').innerHTML =
      '<span class="result-official-cat" style="margin-top:0;background:' + cls.color + '1A;color:' + cls.color + ';">' +
        getRQIcon(iconKey, 'icon icon-sm') +
        escapeHtml(cls.subtitle || cls.shortLabel) +
      '</span>' +
      '<span class="badge">' +
        (record.storageMode === 'centralized-api'
          ? (lang === 'ms' ? 'Disimpan di Pangkalan Data Pusat' : 'Saved to Centralized Database')
          : (lang === 'ms' ? 'Mod Pratonton Tempatan' : 'Local Preview Storage')) +
      '</span>';

    const posLabel = resp.positionLabel || resp.position || '—';
    const shiftLabel = resp.shiftLabel || resp.shift || '—';
    const deptLabel = resp.departmentLabel || resp.department || '—';
    document.getElementById('result-meta-line').textContent =
      (lang === 'ms' ? 'Diselesaikan pada ' : 'Completed on ') + formatDateTime(record.submittedAt) +
      ' · ID: ' + record.submissionId +
      ' · ' + posLabel + ' · ' + deptLabel + ' · ' + shiftLabel;

    document.getElementById('result-desc').textContent =
      lang === 'ms' ? (bandDef.descriptionMs || cls.description) : (bandDef.description || cls.description);

    const heroBullets = lang === 'ms'
      ? (bandDef.bulletsMs || cls.bulletsMs || [])
      : (bandDef.bulletsEn || cls.bulletsEn || bandDef.bulletsMs || []);
    document.getElementById('result-hero-bullets').innerHTML = heroBullets.map(function (b) {
      return '<li>' + escapeHtml(b) + '</li>';
    }).join('');

    document.getElementById('provisional-notice-text').textContent =
      lang === 'ms' ? Config.provisionalScoringNoticeMs : Config.provisionalScoringNotice;

    document.getElementById('result-intervention').textContent =
      lang === 'ms'
        ? (bandDef.interventionMs || cls.interventionMs || cls.intervention)
        : (bandDef.intervention || record.intervention || cls.intervention);

    document.getElementById('result-disclaimer').innerHTML =
      '<strong>' + (lang === 'ms' ? 'Makluman Penilaian:' : 'Assessment Notice:') + '</strong> ' +
      escapeHtml(lang === 'ms' ? Config.assessmentDisclaimerMs : Config.assessmentDisclaimer);

    // 4-Profile Legend (1..4)
    const legendWrap = document.getElementById('profile-legend-grid');
    legendWrap.innerHTML = '';
    Config.getLegendProfiles().forEach(function (item) {
      const isCurrent = item.id === cls.id;
      const bullets = lang === 'ms' ? item.bulletsMs : (item.bulletsEn || item.bulletsMs);
      const card = document.createElement('div');
      card.className = 'legend-card' + (isCurrent ? ' is-current-profile' : '');
      card.style.setProperty('--legend-color', item.color);
      card.innerHTML =
        '<div class="legend-card-head">' +
          '<div style="display:flex;align-items:center;gap:10px;">' +
            '<span class="legend-num-badge" style="background:' + item.color + '1A;color:' + item.color + ';">' + item.legendOrder + '</span>' +
            '<div>' +
              '<div style="font-family:var(--font-display);font-weight:800;font-size:15.5px;color:var(--primary);">' + escapeHtml(item.label) + '</div>' +
              '<div style="font-size:12.5px;font-weight:600;color:' + item.color + ';">' + escapeHtml(item.subtitle) + ' · ' + item.minScore + '–' + item.maxScore + '/150</div>' +
            '</div>' +
          '</div>' +
          (isCurrent
            ? '<span class="badge" style="background:' + item.color + ';color:#FFFFFF;">' + (lang === 'ms' ? 'Profil Anda' : 'Your Profile') + '</span>'
            : '') +
        '</div>' +
        '<ul class="legend-bullets">' +
          bullets.map(function (b) { return '<li>' + escapeHtml(b) + '</li>'; }).join('') +
        '</ul>';
      legendWrap.appendChild(card);
    });

    // Profile Code Breakdown Bars
    const counts = record.profileCodeCounts || { D: 0, S: 0, T: 0, R: 0, H: 0 };
    const codeOrder = ['D', 'S', 'T', 'R', 'H'];
    const barsWrap = document.getElementById('result-bars');
    barsWrap.innerHTML = '';
    codeOrder.forEach(function (code) {
      const meta = Config.profileCodes[code];
      const count = counts[code] || 0;
      const pct = Math.round((count / 30) * 100);
      const codeLabel = lang === 'ms' ? (meta.nameMs || meta.name) : meta.name;
      const item = document.createElement('div');
      item.innerHTML =
        '<div class="bar-item-head">' +
          '<span class="bar-item-label">' +
            '<span style="width:10px;height:10px;border-radius:3px;background:' + meta.color + ';display:inline-block;"></span>' +
            escapeHtml(codeLabel) + ' <span style="color:var(--text-muted);font-weight:400;">(' + code + ' · ' + meta.score + ' pts)</span>' +
          '</span>' +
          '<span class="bar-item-pct tabular">' + count + '/30 (' + pct + '%)</span>' +
        '</div>' +
        '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%;background:' + meta.color + ';"></div></div>';
      barsWrap.appendChild(item);
    });

    // Constructive Safety Guidance List
    const tipsEl = document.getElementById('result-tips');
    tipsEl.innerHTML = '';
    const guidance = lang === 'ms'
      ? (bandDef.guidanceMs || cls.guidanceMs || cls.guidance || [])
      : (bandDef.guidance || cls.guidance || []);
    guidance.forEach(function (tip) {
      const li = document.createElement('li');
      li.innerHTML =
        '<span style="color:var(--primary);margin-top:2px;">' + getRQIcon('checkCircle', 'icon icon-sm') + '</span>' +
        '<span>' + escapeHtml(tip) + '</span>';
      tipsEl.appendChild(li);
    });

    // 10-Group Behaviour Trigger Analysis
    const trigWrap = document.getElementById('trigger-bars');
    trigWrap.innerHTML = '';
    (record.triggerAnalysis || []).forEach(function (t) {
      let color = '#10B981';
      if (t.percentage < 50) color = '#EF4444';
      else if (t.percentage < 70) color = '#D97706';
      else if (t.percentage < 84) color = '#0284C7';

      const trigMeta = Config.triggerGroups.find(function (g) { return g.id === t.id; });
      const tName = lang === 'ms'
        ? ((trigMeta && trigMeta.nameMs) || t.nameMs || t.name)
        : ((trigMeta && trigMeta.name) || t.name);

      const item = document.createElement('div');
      item.innerHTML =
        '<div class="bar-item-head">' +
          '<span class="bar-item-label">' + escapeHtml(tName) + '</span>' +
          '<span class="bar-item-pct tabular">' + t.score + '/' + t.maxScore + ' (' + Number(t.percentage).toFixed(1) + '%)</span>' +
        '</div>' +
        '<div class="bar-track"><div class="bar-fill" style="width:' + Math.min(100, t.percentage) + '%;background:' + color + ';"></div></div>';
      trigWrap.appendChild(item);
    });
  }

  // Animated score counter
  const scoreEl = document.getElementById('result-score-num');
  const pctEl = document.getElementById('result-pct');
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    scoreEl.textContent = record.totalScore + '/' + record.maxScore;
    pctEl.textContent = Number(record.percentage).toFixed(1) + '%';
  } else {
    const start = performance.now();
    const duration = 700;
    function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      scoreEl.textContent = Math.round(record.totalScore * eased) + '/' + record.maxScore;
      pctEl.textContent = (record.percentage * eased).toFixed(1) + '%';
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // Animated 5-Segment SVG Donut Chart
  function renderDonut() {
    const counts = record.profileCodeCounts || { D: 0, S: 0, T: 0, R: 0, H: 0 };
    const codeOrder = ['D', 'S', 'T', 'R', 'H'];
    const container = document.getElementById('donut-stage');
    const size = 240;
    const cx = size / 2;
    const cy = size / 2;
    const r = 84;
    const strokeW = 28;
    const circ = 2 * Math.PI * r;
    const total = 30;
    let cumulative = 0;

    const segments = codeOrder
      .filter(function (c) { return (counts[c] || 0) > 0; })
      .map(function (c) {
        const frac = (counts[c] || 0) / total;
        const segLen = frac * circ;
        const offset = -cumulative * circ;
        cumulative += frac;
        return { code: c, color: Config.profileCodes[c].color, segLen: segLen, offset: offset };
      });

    const circlesSvg = segments.map(function (s) {
      return (
        '<circle class="donut-segment" data-target-dash="' + s.segLen.toFixed(2) + ' ' + (circ - s.segLen).toFixed(2) + '" ' +
        'cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + s.color + '" stroke-width="' + strokeW + '" ' +
        'stroke-dasharray="0 ' + circ.toFixed(2) + '" stroke-dashoffset="' + s.offset.toFixed(2) + '" ' +
        'transform="rotate(-90 ' + cx + ' ' + cy + ')" />'
      );
    }).join('');

    container.innerHTML =
      '<svg class="donut-svg" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Five-segment response profile donut chart">' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#E3EDE3" stroke-width="' + strokeW + '" />' +
        circlesSvg +
        '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" fill="#183D36" font-family="Plus Jakarta Sans, sans-serif" font-size="26" font-weight="800">' + Number(record.percentage).toFixed(1) + '%</text>' +
        '<text x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle" fill="#61766B" font-family="DM Sans, sans-serif" font-size="12" font-weight="600">' + record.totalScore + ' / ' + record.maxScore + '</text>' +
      '</svg>';

    const els = container.querySelectorAll('.donut-segment');
    if (reduced) {
      els.forEach(function (el) { el.setAttribute('stroke-dasharray', el.getAttribute('data-target-dash')); });
    } else {
      requestAnimationFrame(function () {
        setTimeout(function () {
          els.forEach(function (el) { el.setAttribute('stroke-dasharray', el.getAttribute('data-target-dash')); });
        }, 60);
      });
    }
  }

  function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  document.getElementById('btn-download-card').addEventListener('click', async function () {
    const lang = getLang();
    if (Logos && typeof Logos.resolveAll === 'function') {
      await Logos.resolveAll().catch(function () {});
    }
    const mainLogoImg = Logos && typeof Logos.getMainLogoImage === 'function' ? Logos.getMainLogoImage() : null;

    const canvas = document.createElement('canvas');
    const w = 960;
    const h = 620;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#F8F7F2';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#183D36';
    ctx.fillRect(0, 0, w, 140);

    ctx.fillStyle = '#FFB648';
    ctx.fillRect(0, 140, w, 6);

    let textStartX = 48;
    if (mainLogoImg && mainLogoImg.naturalWidth > 0) {
      const maxH = 64;
      const ratio = mainLogoImg.naturalWidth / mainLogoImg.naturalHeight;
      const drawH = maxH;
      const drawW = Math.min(130, Math.round(drawH * ratio));
      ctx.fillStyle = '#FFFFFF';
      roundRect(ctx, 48, 36, drawW + 16, drawH + 12, 12);
      ctx.fill();
      ctx.drawImage(mainLogoImg, 56, 42, drawW, drawH);
      textStartX = 48 + drawW + 32;
    }

    ctx.fillStyle = '#FFB648';
    ctx.font = '700 14px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('DRIVER BEHAVIOUR & RISK PROFILING · BAHAGIAN C', textStartX, 50);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(cls.label, textStartX, 92);

    ctx.fillStyle = '#D5DFD8';
    ctx.font = '600 15px "DM Sans", system-ui, sans-serif';
    ctx.fillText(cls.subtitle || '', textStartX, 118);

    const scoreBadge = record.totalScore + ' / ' + record.maxScore + ' (' + Number(record.percentage).toFixed(1) + '%)';
    ctx.font = '700 18px "DM Sans", system-ui, sans-serif';
    const bw = ctx.measureText(scoreBadge).width + 36;
    ctx.fillStyle = cls.color;
    roundRect(ctx, w - 48 - bw, 56, bw, 44, 22);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(scoreBadge, w - 48 - bw + 18, 84);

    const focusText = lang === 'ms'
      ? (bandDef.interventionMs || cls.interventionMs || cls.intervention)
      : (bandDef.intervention || cls.intervention);
    ctx.fillStyle = '#183D36';
    ctx.font = '700 17px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText((lang === 'ms' ? 'Fokus Bimbingan: ' : 'Recommended Focus: ') + focusText, 48, 188);

    ctx.fillStyle = '#61766B';
    ctx.font = '500 14px "DM Sans", system-ui, sans-serif';
    ctx.fillText(lang === 'ms' ? '5 Pencetus Tingkah Laku Teratas' : 'Top 5 Behaviour Trigger Scores', 48, 218);

    const triggers = (record.triggerAnalysis || []).slice(0, 5);
    let y = 262;
    triggers.forEach(function (t) {
      const trigMeta = Config.triggerGroups.find(function (g) { return g.id === t.id; });
      const tName = lang === 'ms' ? ((trigMeta && trigMeta.nameMs) || t.name) : t.name;

      ctx.fillStyle = '#202B27';
      ctx.font = '700 15px "DM Sans", system-ui, sans-serif';
      ctx.fillText(tName, 48, y);

      const valStr = t.score + '/' + t.maxScore + ' (' + Number(t.percentage).toFixed(1) + '%)';
      ctx.fillStyle = '#183D36';
      ctx.font = '700 15px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(valStr, w - 48 - ctx.measureText(valStr).width, y);

      ctx.fillStyle = '#E3EDE3';
      roundRect(ctx, 48, y + 10, w - 96, 13, 6.5);
      ctx.fill();

      const fillW = Math.max(12, ((w - 96) * Math.min(100, t.percentage)) / 100);
      ctx.fillStyle = t.percentage >= 84 ? '#10B981' : (t.percentage >= 70 ? '#0284C7' : (t.percentage >= 50 ? '#D97706' : '#EF4444'));
      roundRect(ctx, 48, y + 10, fillW, 13, 6.5);
      ctx.fill();
      y += 58;
    });

    ctx.fillStyle = '#61766B';
    ctx.font = '400 12.5px "DM Sans", system-ui, sans-serif';
    ctx.fillText(
      'Driver Behaviour & Risk Profiling (RoadSense V4). Self-reported awareness profile only; employee personal details excluded.',
      48,
      h - 24
    );

    const a = document.createElement('a');
    a.download = 'driver-behaviour-risk-profile-v4.png';
    a.href = canvas.toDataURL('image/png');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast(lang === 'ms' ? 'Kad keputusan dimuat turun tanpa maklumat peribadi.' : 'Privacy-safe result card downloaded (no employee PII included).', 'success');
  });

  window.addEventListener('roadsense:langchange', renderResultContent);
  renderDonut();
  renderResultContent();
})();
