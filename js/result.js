/* ==========================================================================
   RoadSense V3 — RoadQuest Results Page Controller (Section C)
   Renders overall score out of 150, percentage, provisional classification,
   animated 5-segment SVG donut chart (D/S/T/R/H mix), 10-group Behaviour
   Trigger Analysis, Excel intervention guide, constructive disclaimer, and
   privacy-safe PNG result card download (excludes employee PII).
   ========================================================================== */

(function () {
  'use strict';

  const Config = window.RoadSenseConfig;
  const DB = window.RoadSenseDB;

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
  const iconKey = (typeof RQ_CLASS_ICONS !== 'undefined' && RQ_CLASS_ICONS[cls.id]) || 'defensive';

  document.getElementById('result-classification').textContent = cls.label;
  document.getElementById('result-personality-art').innerHTML = getPersonalityIllustration(cls.id);

  document.getElementById('result-badges').innerHTML =
    '<span class="result-official-cat" style="margin-top:0;background:' + cls.color + '1A;color:' + cls.color + ';">' +
      getRQIcon(iconKey, 'icon icon-sm') +
      escapeHtml(cls.shortLabel) + ' (Provisional)' +
    '</span>' +
    '<span class="badge">' +
      (record.storageMode === 'centralized-api' ? 'Saved to Centralized Database' : 'Saved Locally (Demo Mode)') +
    '</span>';

  document.getElementById('result-meta-line').textContent =
    'Completed on ' + formatDateTime(record.submittedAt) +
    ' · Reference ID: ' + record.submissionId +
    ' · Shift ' + (record.respondent && record.respondent.shift ? record.respondent.shift : '—');

  document.getElementById('result-desc').textContent = cls.description;
  document.getElementById('provisional-notice-text').textContent = Config.provisionalScoringNotice;
  document.getElementById('result-intervention').textContent = record.intervention || cls.intervention;
  document.getElementById('result-disclaimer').innerHTML =
    '<strong>Assessment Notice:</strong> ' + escapeHtml(Config.assessmentDisclaimer);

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

  // Animated 5-Segment SVG Donut Chart (Response Profile Mix D, S, T, R, H)
  const counts = record.profileCodeCounts || { D: 0, S: 0, T: 0, R: 0, H: 0 };
  const codeOrder = ['D', 'S', 'T', 'R', 'H'];

  function renderDonut() {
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
  renderDonut();

  // Exact Response Profile Code Breakdown Bars
  const barsWrap = document.getElementById('result-bars');
  barsWrap.innerHTML = '';
  codeOrder.forEach(function (code) {
    const meta = Config.profileCodes[code];
    const count = counts[code] || 0;
    const pct = Math.round((count / 30) * 100);
    const item = document.createElement('div');
    item.innerHTML =
      '<div class="bar-item-head">' +
        '<span class="bar-item-label">' +
          '<span style="width:10px;height:10px;border-radius:3px;background:' + meta.color + ';display:inline-block;"></span>' +
          escapeHtml(meta.name) + ' <span style="color:var(--text-muted);font-weight:400;">(' + code + ' · ' + meta.score + ' pts)</span>' +
        '</span>' +
        '<span class="bar-item-pct tabular">' + count + '/30 (' + pct + '%)</span>' +
      '</div>' +
      '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%;background:' + meta.color + ';"></div></div>';
    barsWrap.appendChild(item);
  });

  // Constructive Safety Guidance List
  const tipsEl = document.getElementById('result-tips');
  tipsEl.innerHTML = '';
  (cls.guidance || []).forEach(function (tip) {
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
    else if (t.percentage < 84) color = '#0D9488';

    const item = document.createElement('div');
    item.innerHTML =
      '<div class="bar-item-head">' +
        '<span class="bar-item-label">' + escapeHtml(t.name) + '</span>' +
        '<span class="bar-item-pct tabular">' + t.score + '/' + t.maxScore + ' (' + Number(t.percentage).toFixed(1) + '%)</span>' +
      '</div>' +
      '<div class="bar-track"><div class="bar-fill" style="width:' + Math.min(100, t.percentage) + '%;background:' + color + ';"></div></div>';
    trigWrap.appendChild(item);
  });

  // Privacy-Safe Downloadable PNG Result Card (No employee PII included)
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

  document.getElementById('btn-download-card').addEventListener('click', function () {
    const canvas = document.createElement('canvas');
    const w = 960;
    const h = 600;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#F8F7F2';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#183D36';
    ctx.fillRect(0, 0, w, 134);

    ctx.fillStyle = '#FFB648';
    ctx.fillRect(0, 134, w, 6);

    ctx.fillStyle = '#FFB648';
    ctx.font = '700 15px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('ROADSENSE V3 · ROAD SAFETY PROGRAM RESULT (PROVISIONAL)', 48, 48);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 32px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(cls.label, 48, 96);

    const scoreBadge = record.totalScore + ' / ' + record.maxScore + ' (' + Number(record.percentage).toFixed(1) + '%)';
    ctx.font = '700 18px "DM Sans", system-ui, sans-serif';
    const bw = ctx.measureText(scoreBadge).width + 36;
    ctx.fillStyle = cls.color;
    roundRect(ctx, w - 48 - bw, 56, bw, 44, 22);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(scoreBadge, w - 48 - bw + 18, 84);

    ctx.fillStyle = '#183D36';
    ctx.font = '700 17px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Recommended Intervention: ' + (record.intervention || cls.intervention), 48, 184);

    ctx.fillStyle = '#61766B';
    ctx.font = '500 14px "DM Sans", system-ui, sans-serif';
    ctx.fillText('Top 5 Behaviour Trigger Scores (30 Workplace Scenarios)', 48, 214);

    const triggers = (record.triggerAnalysis || []).slice(0, 5);
    let y = 258;
    triggers.forEach(function (t) {
      ctx.fillStyle = '#202B27';
      ctx.font = '700 15px "DM Sans", system-ui, sans-serif';
      ctx.fillText(t.name, 48, y);

      const valStr = t.score + '/' + t.maxScore + ' (' + Number(t.percentage).toFixed(1) + '%)';
      ctx.fillStyle = '#183D36';
      ctx.font = '700 15px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(valStr, w - 48 - ctx.measureText(valStr).width, y);

      ctx.fillStyle = '#E3EDE3';
      roundRect(ctx, 48, y + 10, w - 96, 13, 6.5);
      ctx.fill();

      const fillW = Math.max(12, ((w - 96) * Math.min(100, t.percentage)) / 100);
      ctx.fillStyle = t.percentage >= 84 ? '#10B981' : (t.percentage >= 70 ? '#0D9488' : (t.percentage >= 50 ? '#D97706' : '#EF4444'));
      roundRect(ctx, 48, y + 10, fillW, 13, 6.5);
      ctx.fill();
      y += 56;
    });

    ctx.fillStyle = '#61766B';
    ctx.font = '400 12.5px "DM Sans", system-ui, sans-serif';
    ctx.fillText(
      'Self-reported workplace behaviour assessment for safety coaching only. Employee personal details excluded.',
      48,
      h - 24
    );

    const a = document.createElement('a');
    a.download = 'roadsense-v3-result-card.png';
    a.href = canvas.toDataURL('image/png');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast('Privacy-safe result card downloaded (no employee PII included).', 'success');
  });
})();
