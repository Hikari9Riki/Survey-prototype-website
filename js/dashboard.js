/* ==========================================================================
   RoadSense V4 — Admin Dashboard Controller
   Protected by RoadSenseAuth.requireAuth().
   - KPIs, 4-Profile Distribution, 4-Profile Legend Reference, 7-Shift Donut,
     10-Trigger Analysis, Shop/Jabatan Summary & Jawatan Summary
   - Individual Results Table (Nama, No. ID, Jawatan, Shop/Jabatan, Syif, Skor)
   - QR Code Access + Poster (includes uploaded logo1/logo2/logo3 if present)
   - 4-Sheet Excel Export & Privacy-Safe Printable Report
   ========================================================================== */

(function () {
  'use strict';

  const Config = window.RoadSenseConfig;
  const I18n = window.RoadSenseI18n;
  const Auth = window.RoadSenseAuth;
  const DB = window.RoadSenseDB;
  const Export = window.RoadSenseExport;
  const Questionnaire = window.RoadSenseQuestionnaire;
  const Logos = window.RoadSenseLogos;

  const session = Auth.requireAuth();
  if (!session) return;

  document.querySelectorAll('[data-rq-icon]').forEach(function (el) {
    const name = el.getAttribute('data-rq-icon');
    const cls = el.getAttribute('data-rq-cls') || 'icon';
    el.innerHTML = getRQIcon(name, cls);
  });

  document.getElementById('admin-identity').textContent =
    session.username + (session.authMode === 'local-demo-only' ? ' (Demo)' : '');
  document.getElementById('logout-btn').addEventListener('click', function () {
    Auth.logout();
  });

  const shell = document.getElementById('dashboard-shell');
  const sidebar = document.getElementById('dash-sidebar');
  document.getElementById('sidebar-collapse-btn').addEventListener('click', function () {
    shell.classList.toggle('sidebar-collapsed');
  });
  document.getElementById('mobile-menu-btn').addEventListener('click', function () {
    sidebar.classList.toggle('mobile-open');
  });

  let allRecords = [];
  let includeDemo = false;
  let questionnaireMap = {};
  let currentQrUrl = Config.getSurveyUrl();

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

  function formatDate(iso) {
    try {
      return new Date(iso).toLocaleString('en-MY', {
        year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit'
      });
    } catch (_) {
      return String(iso || '');
    }
  }

  const views = {
    summary: {
      el: document.getElementById('view-summary'),
      title: 'Summary Overview',
      sub: 'Driver Behaviour & Risk Profiling — Road Safety Program analytics.'
    },
    individual: {
      el: document.getElementById('view-individual'),
      title: 'Individual Results',
      sub: 'Search, filter, and inspect all 30 responses for each staff submission.'
    },
    qrcode: {
      el: document.getElementById('view-qrcode'),
      title: 'QR Code Distribution',
      sub: 'Generate, download, or print the smartphone QR code for staff access.'
    },
    report: {
      el: document.getElementById('view-report'),
      title: 'Printable Report',
      sub: 'Clean aggregate Driver Behaviour & Risk Profiling report ready for browser Print / Save PDF.'
    }
  };

  function switchView(viewKey) {
    Object.keys(views).forEach(function (k) {
      views[k].el.classList.toggle('hidden', k !== viewKey);
    });
    document.getElementById('view-title').textContent = views[viewKey].title;
    document.getElementById('view-subtitle').textContent = views[viewKey].sub;
    document.querySelectorAll('.dash-nav-btn[data-view]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-view') === viewKey);
    });
    sidebar.classList.remove('mobile-open');
    if (viewKey === 'qrcode') renderQrCode(currentQrUrl);
    if (viewKey === 'report') renderPrintableReport();
  }

  document.querySelectorAll('.dash-nav-btn[data-view]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      switchView(btn.getAttribute('data-view'));
    });
  });

  async function refreshData() {
    try {
      const res = await DB.getSubmissions({
        includeDemo: includeDemo,
        authToken: session.token
      });
      allRecords = res.records || [];

      const isCentralized = res.mode === 'centralized-api';
      const badge = document.getElementById('storage-mode-badge');
      badge.textContent = isCentralized ? 'Centralized Database' : 'Local Demo Storage';
      badge.className = isCentralized ? 'badge' : 'badge badge-amber';

      document.getElementById('sidebar-storage-title').textContent =
        isCentralized ? 'Centralized Database Active' : 'Local Demo Storage';
      document.getElementById('sidebar-storage-desc').textContent =
        isCentralized
          ? 'Connected to Netlify Functions + Supabase PostgreSQL.'
          : 'Browser localStorage only until Supabase + Netlify Functions are configured.';

      document.getElementById('demo-active-banner').classList.toggle('hidden', !includeDemo);
      document.getElementById('toggle-demo-label').textContent =
        includeDemo ? 'Hide Demo Data' : 'Include Demo Data';

      populateFilters();
      renderSummary();
      renderTable();
      renderPrintableReport();
    } catch (err) {
      toast(err.message || 'Failed to load submissions.', 'error');
    }
  }

  function populateFilters() {
    const deptSelect = document.getElementById('filter-dept');
    const prevDept = deptSelect.value;
    const deptSet = new Map();
    Config.departments.forEach(function (d) { deptSet.set(d.id, d.label); });
    allRecords.forEach(function (r) {
      if (r.respondent && r.respondent.department) {
        deptSet.set(r.respondent.department, r.respondent.departmentLabel || r.respondent.department);
      }
    });
    deptSelect.innerHTML = '<option value="">All Shop / Jabatan</option>';
    deptSet.forEach(function (label, id) {
      const opt = document.createElement('option');
      opt.value = id;
      opt.textContent = label;
      deptSelect.appendChild(opt);
    });
    deptSelect.value = prevDept;

    const posSelect = document.getElementById('filter-pos');
    const prevPos = posSelect.value;
    const posSet = new Map();
    Config.positions.forEach(function (p) { posSet.set(p.id, p.label); });
    allRecords.forEach(function (r) {
      if (r.respondent && r.respondent.position) {
        posSet.set(r.respondent.position, r.respondent.positionLabel || r.respondent.position);
      }
    });
    posSelect.innerHTML = '<option value="">All Jawatan</option>';
    posSet.forEach(function (label, id) {
      const opt = document.createElement('option');
      opt.value = id;
      opt.textContent = label;
      posSelect.appendChild(opt);
    });
    posSelect.value = prevPos;

    const shiftSelect = document.getElementById('filter-shift');
    const prevShift = shiftSelect.value;
    shiftSelect.innerHTML = '<option value="">All Syif</option>';
    Config.shifts.forEach(function (s) {
      const opt = document.createElement('option');
      opt.value = s.code;
      opt.textContent = s.label;
      shiftSelect.appendChild(opt);
    });
    shiftSelect.value = prevShift;

    const classSelect = document.getElementById('filter-class');
    const prevClass = classSelect.value;
    classSelect.innerHTML = '<option value="">All Driver Profiles</option>';
    Config.classifications.forEach(function (c) {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = c.label;
      classSelect.appendChild(opt);
    });
    classSelect.value = prevClass;
  }

  function renderShiftDonut(shiftSummary, total) {
    const wrap = document.getElementById('shift-donut-wrap');
    const size = 156;
    const cx = size / 2;
    const cy = size / 2;
    const r = 56;
    const strokeW = 20;
    const circ = 2 * Math.PI * r;
    let cum = 0;

    const segs = total > 0
      ? shiftSummary.filter(function (s) { return s.count > 0; }).map(function (s) {
          const frac = s.count / total;
          const len = frac * circ;
          const off = -cum * circ;
          cum += frac;
          return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + s.color + '" stroke-width="' + strokeW + '" stroke-dasharray="' + len.toFixed(2) + ' ' + (circ - len).toFixed(2) + '" stroke-dashoffset="' + off.toFixed(2) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')" />';
        }).join('')
      : '';

    const legendRows = shiftSummary.map(function (s) {
      return (
        '<div class="legend-row">' +
          '<span style="display:inline-flex;align-items:center;gap:8px;font-weight:600;">' +
            '<span class="legend-swatch" style="background:' + s.color + ';"></span>' +
            escapeHtml(s.label) +
          '</span>' +
          '<span class="tabular" style="color:var(--text-muted);font-size:12.5px;">' +
            '<strong>' + s.count + '</strong> (' + s.sharePct.toFixed(0) + '%) · Avg ' + (s.count ? s.avgScore.toFixed(1) : '—') +
          '</span>' +
        '</div>'
      );
    }).join('');

    wrap.innerHTML =
      '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Shift distribution donut chart">' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#E3EDE3" stroke-width="' + strokeW + '" />' +
        segs +
        '<text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" fill="#183D36" font-family="Plus Jakarta Sans, sans-serif" font-size="20" font-weight="800">' + total + '</text>' +
      '</svg>' +
      '<div class="legend-list" style="min-width:190px;">' + legendRows + '</div>';
  }

  function renderDashboardLegend() {
    const lang = getLang();
    const wrap = document.getElementById('dash-legend-grid');
    if (!wrap) return;
    wrap.innerHTML = '';
    Config.getLegendProfiles().forEach(function (item) {
      const bullets = lang === 'ms' ? item.bulletsMs : (item.bulletsEn || item.bulletsMs);
      const card = document.createElement('div');
      card.className = 'legend-card';
      card.innerHTML =
        '<div class="legend-card-head">' +
          '<div style="display:flex;align-items:center;gap:10px;">' +
            '<span class="legend-num-badge" style="background:' + item.color + '1A;color:' + item.color + ';">' + item.legendOrder + '</span>' +
            '<div>' +
              '<div style="font-family:var(--font-display);font-weight:800;font-size:15px;color:var(--primary);">' + escapeHtml(item.label) + '</div>' +
              '<div style="font-size:12px;font-weight:600;color:' + item.color + ';">' + escapeHtml(item.subtitle) + ' · ' + item.minScore + '–' + item.maxScore + '/150</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<ul class="legend-bullets">' +
          bullets.map(function (b) { return '<li>' + escapeHtml(b) + '</li>'; }).join('') +
        '</ul>';
      wrap.appendChild(card);
    });
  }

  function renderSummary() {
    const lang = getLang();
    const stats = Export.computeAnalytics(allRecords);

    document.getElementById('stat-total').textContent = String(stats.total);
    document.getElementById('stat-avg-score').textContent = stats.total ? stats.avgScore.toFixed(1) : '—';
    document.getElementById('stat-avg-pct').textContent = stats.total ? stats.avgPct.toFixed(1) + '%' : '—';

    const safeCount = stats.classCounts
      .filter(function (c) { return c.id === 'defensive' || c.id === 'rule-compliant'; })
      .reduce(function (s, c) { return s + c.count; }, 0);
    document.getElementById('stat-safe-share').textContent =
      stats.total ? Math.round((safeCount / stats.total) * 100) + '%' : '—';

    document.getElementById('summary-empty').classList.toggle('hidden', stats.total > 0);

    // 4-Profile Distribution
    const classWrap = document.getElementById('classification-bars');
    classWrap.innerHTML = '';
    stats.classCounts.forEach(function (c) {
      const item = document.createElement('div');
      item.innerHTML =
        '<div class="bar-item-head">' +
          '<span class="bar-item-label">' +
            '<span style="width:10px;height:10px;border-radius:3px;background:' + c.color + ';display:inline-block;"></span>' +
            escapeHtml(c.label) + ' <span style="color:var(--text-muted);font-weight:400;">(' + c.range + ')</span>' +
          '</span>' +
          '<span class="bar-item-pct tabular">' + c.count + ' (' + c.percentage.toFixed(1) + '%)</span>' +
        '</div>' +
        '<div class="bar-track"><div class="bar-fill" style="width:' + c.percentage + '%;background:' + c.color + ';"></div></div>';
      classWrap.appendChild(item);
    });

    renderShiftDonut(stats.shiftSummary, stats.total);
    renderDashboardLegend();

    // 10-Group Behaviour Trigger Analysis
    const trigWrap = document.getElementById('trigger-summary-bars');
    trigWrap.innerHTML = '';
    stats.triggerSummary.forEach(function (t) {
      let color = '#10B981';
      if (t.avgPercentage < 50) color = '#EF4444';
      else if (t.avgPercentage < 70) color = '#D97706';
      else if (t.avgPercentage < 84) color = '#0284C7';

      const tLabel = lang === 'ms' ? (t.nameMs || t.name) : t.name;
      const item = document.createElement('div');
      item.innerHTML =
        '<div class="bar-item-head">' +
          '<span class="bar-item-label">' + escapeHtml(tLabel) + '</span>' +
          '<span class="bar-item-pct tabular">' +
            (stats.total ? t.avgScore.toFixed(1) + '/' + t.maxScore + ' (' + t.avgPercentage.toFixed(1) + '%)' : '—') +
          '</span>' +
        '</div>' +
        '<div class="bar-track"><div class="bar-fill" style="width:' + (stats.total ? Math.min(100, t.avgPercentage) : 0) + '%;background:' + color + ';"></div></div>';
      trigWrap.appendChild(item);
    });

    // Shop / Jabatan Summary Table
    const deptBody = document.getElementById('dept-summary-body');
    deptBody.innerHTML = '';
    if (!stats.deptSummary.length) {
      deptBody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:20px;">No department data yet.</td></tr>';
    } else {
      stats.deptSummary.forEach(function (d) {
        const tr = document.createElement('tr');
        tr.innerHTML =
          '<td><strong>' + escapeHtml(d.name) + '</strong></td>' +
          '<td class="tabular">' + d.count + '</td>' +
          '<td class="tabular">' + d.sharePct.toFixed(1) + '%</td>' +
          '<td class="tabular">' + d.avgScore.toFixed(1) + '</td>' +
          '<td class="tabular">' + d.avgPct.toFixed(1) + '%</td>';
        deptBody.appendChild(tr);
      });
    }

    // Jawatan Summary Table
    const posBody = document.getElementById('pos-summary-body');
    posBody.innerHTML = '';
    if (!stats.positionSummary.length) {
      posBody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:20px;">No position data yet.</td></tr>';
    } else {
      stats.positionSummary.forEach(function (p) {
        const tr = document.createElement('tr');
        tr.innerHTML =
          '<td><strong>' + escapeHtml(p.name) + '</strong></td>' +
          '<td class="tabular">' + p.count + '</td>' +
          '<td class="tabular">' + p.sharePct.toFixed(1) + '%</td>' +
          '<td class="tabular">' + p.avgScore.toFixed(1) + '</td>' +
          '<td class="tabular">' + p.avgPct.toFixed(1) + '%</td>';
        posBody.appendChild(tr);
      });
    }
  }

  function getFilteredRecords() {
    const q = (document.getElementById('table-search').value || '').trim().toLowerCase();
    const dept = document.getElementById('filter-dept').value;
    const pos = document.getElementById('filter-pos').value;
    const shift = document.getElementById('filter-shift').value;
    const cls = document.getElementById('filter-class').value;

    return allRecords.filter(function (r) {
      const resp = r.respondent || {};
      if (dept && resp.department !== dept) return false;
      if (pos && resp.position !== pos) return false;
      if (shift && resp.shift !== shift) return false;
      if (cls && (!r.classification || r.classification.id !== cls)) return false;
      if (q) {
        const hay = [
          resp.fullName,
          resp.employeeId,
          resp.positionLabel,
          resp.departmentLabel,
          resp.shiftLabel,
          r.submissionId
        ].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function renderTable() {
    const filtered = getFilteredRecords();
    const tbody = document.getElementById('respondents-tbody');
    const emptyEl = document.getElementById('individual-empty');
    tbody.innerHTML = '';

    if (filtered.length === 0) {
      emptyEl.classList.remove('hidden');
      return;
    }
    emptyEl.classList.add('hidden');

    filtered.forEach(function (r) {
      const resp = r.respondent || {};
      const cls = r.classification || { label: '—', shortLabel: '—', color: '#61766B' };
      const tr = document.createElement('tr');
      tr.innerHTML =
        '<td><strong>' + escapeHtml(resp.fullName) + '</strong>' +
          (r.isDemoData ? ' <span class="badge badge-amber" style="font-size:10px;padding:2px 7px;">DEMO</span>' : '') +
        '</td>' +
        '<td class="tabular">' + escapeHtml(resp.employeeId) + '</td>' +
        '<td>' + escapeHtml(resp.positionLabel || resp.position || '—') + '</td>' +
        '<td>' + escapeHtml(resp.departmentLabel || resp.department || '—') + '</td>' +
        '<td class="tabular">' + escapeHtml(resp.shiftLabel || resp.shift || '—') + '</td>' +
        '<td class="tabular"><strong>' + r.totalScore + '</strong>/' + (r.maxScore || 150) + '</td>' +
        '<td class="tabular">' + Number(r.percentage || 0).toFixed(1) + '%</td>' +
        '<td><span class="cat-pill" style="background:' + cls.color + '1A;color:' + cls.color + ';">' + escapeHtml(cls.shortLabel || cls.label) + '</span></td>' +
        '<td style="font-size:12.5px;color:var(--text-muted);">' + escapeHtml(formatDate(r.submittedAt)) + '</td>' +
        '<td><button type="button" class="btn btn-outline btn-sm">Inspect</button></td>';

      tr.addEventListener('click', function () {
        openDetailDrawer(r);
      });
      tbody.appendChild(tr);
    });
  }

  ['table-search', 'filter-dept', 'filter-pos', 'filter-shift', 'filter-class'].forEach(function (id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', renderTable);
    el.addEventListener('change', renderTable);
  });

  const drawer = document.getElementById('detail-drawer');
  document.getElementById('drawer-close').addEventListener('click', function () {
    drawer.classList.remove('open');
  });
  drawer.addEventListener('click', function (e) {
    if (e.target === drawer) drawer.classList.remove('open');
  });

  function openDetailDrawer(r) {
    const lang = getLang();
    const resp = r.respondent || {};
    const cls = r.classification || {};
    document.getElementById('drawer-name').textContent = resp.fullName || 'Respondent';
    document.getElementById('drawer-meta').textContent =
      'No. ID: ' + (resp.employeeId || '—') + ' · ' + (resp.shiftLabel || resp.shift || '—') + ' · ' + formatDate(r.submittedAt);

    let itemsHtml = '';
    for (let q = 1; q <= 30; q++) {
      const k = String(q);
      const qObj = questionnaireMap[q];
      const ans = (r.answers && r.answers[k]) || '—';
      const sc = (r.scores && r.scores[k] != null) ? r.scores[k] : '—';
      const code = (r.profileCodes && r.profileCodes[k]) || '—';
      const qText = qObj ? (lang === 'en' && qObj.question_en ? qObj.question_en : qObj.question) : 'Question ' + q;
      const optObj = qObj && qObj.options ? qObj.options.find(function (o) { return o.key === ans; }) : null;
      const optText = optObj ? (lang === 'en' && optObj.text_en ? optObj.text_en : optObj.text) : '';

      itemsHtml +=
        '<tr>' +
          '<td class="tabular"><strong>Q' + q + '</strong></td>' +
          '<td style="font-size:12.5px;">' + escapeHtml(qText) +
            (optText ? '<div style="color:var(--primary);font-weight:600;margin-top:3px;">[' + ans + '] ' + escapeHtml(optText) + '</div>' : '') +
          '</td>' +
          '<td class="tabular"><strong>' + escapeHtml(ans) + '</strong></td>' +
          '<td class="tabular">' + escapeHtml(code) + '</td>' +
          '<td class="tabular"><strong>' + escapeHtml(sc) + '</strong></td>' +
        '</tr>';
    }

    const triggersHtml = (r.triggerAnalysis || []).map(function (t) {
      return '<span class="badge" style="font-size:11.5px;">' + escapeHtml(t.name) + ': ' + t.score + '/' + t.maxScore + ' (' + Number(t.percentage).toFixed(0) + '%)</span>';
    }).join('');

    document.getElementById('drawer-body').innerHTML =
      '<div class="card-mint" style="padding:16px;margin-bottom:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;font-size:13px;">' +
        '<div><span style="color:var(--text-muted);display:block;font-size:11px;">Jawatan</span><strong>' + escapeHtml(resp.positionLabel || resp.position || '—') + '</strong></div>' +
        '<div><span style="color:var(--text-muted);display:block;font-size:11px;">Shop / Jabatan</span><strong>' + escapeHtml(resp.departmentLabel || resp.department || '—') + '</strong></div>' +
        '<div><span style="color:var(--text-muted);display:block;font-size:11px;">Syif</span><strong>' + escapeHtml(resp.shiftLabel || resp.shift || '—') + '</strong></div>' +
        '<div><span style="color:var(--text-muted);display:block;font-size:11px;">Overall Score</span><strong class="tabular">' + r.totalScore + '/150 (' + Number(r.percentage || 0).toFixed(1) + '%)</strong></div>' +
        '<div style="grid-column:1/-1;"><span style="color:var(--text-muted);display:block;font-size:11px;">Driver Profile</span><strong style="color:' + (cls.color || '#183D36') + ';">' + escapeHtml(cls.label) + (cls.subtitle ? ' (' + escapeHtml(cls.subtitle) + ')' : '') + '</strong></div>' +
        '<div style="grid-column:1/-1;"><span style="color:var(--text-muted);display:block;font-size:11px;">Recommended Focus</span><strong>' + escapeHtml(r.intervention || cls.intervention) + '</strong></div>' +
      '</div>' +
      '<div style="margin-bottom:16px;"><div style="font-size:12px;font-weight:700;color:var(--text-muted);text-transform:uppercase;margin-bottom:8px;">Trigger Scores</div><div style="display:flex;flex-wrap:wrap;gap:6px;">' + triggersHtml + '</div></div>' +
      '<h3 style="font-size:15px;color:var(--primary);margin-bottom:10px;">All 30 Assessment Responses</h3>' +
      '<div class="table-wrap">' +
        '<table class="data-table">' +
          '<thead><tr><th>#</th><th>Scenario &amp; Answer</th><th>Ans</th><th>Code</th><th>Score</th></tr></thead>' +
          '<tbody>' + itemsHtml + '</tbody>' +
        '</table>' +
      '</div>';

    drawer.classList.add('open');
  }

  function renderQrCode(url) {
    const safeUrl = String(url || '').trim();
    if (/admin-dashboard|admin-login/i.test(safeUrl)) {
      toast('QR code cannot point to the admin dashboard or login page.', 'error');
      return;
    }
    currentQrUrl = safeUrl || Config.getSurveyUrl();
    document.getElementById('qr-active-url').textContent = currentQrUrl;
    document.getElementById('qr-url-input').value = currentQrUrl;

    const container = document.getElementById('qr-code-container');
    container.innerHTML = '';
    if (typeof QRCode !== 'undefined') {
      new QRCode(container, {
        text: currentQrUrl,
        width: 220,
        height: 220,
        colorDark: '#183D36',
        colorLight: '#FFFFFF',
        correctLevel: QRCode.CorrectLevel.H
      });
    } else {
      container.innerHTML = '<div style="padding:20px;font-size:13px;color:var(--primary);">QR library unavailable offline.<br/>' + escapeHtml(currentQrUrl) + '</div>';
    }
  }

  document.getElementById('qr-update-btn').addEventListener('click', function () {
    const val = document.getElementById('qr-url-input').value.trim();
    if (!val) return;
    renderQrCode(val);
    toast('QR preview updated.', 'success');
  });

  document.getElementById('qr-download-btn').addEventListener('click', function () {
    const container = document.getElementById('qr-code-container');
    const canvas = container.querySelector('canvas');
    const img = container.querySelector('img');
    const dataUrl = canvas ? canvas.toDataURL('image/png') : (img ? img.src : null);
    if (!dataUrl) {
      toast('QR image not available for download.', 'error');
      return;
    }
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = 'RoadSense_V4_Survey_QR.png';
    a.click();
  });

  document.getElementById('qr-print-btn').addEventListener('click', async function () {
    const container = document.getElementById('qr-code-container');
    const canvas = container.querySelector('canvas');
    const img = container.querySelector('img');
    const dataUrl = canvas ? canvas.toDataURL('image/png') : (img ? img.src : '');

    if (Logos && typeof Logos.resolveAll === 'function') {
      await Logos.resolveAll().catch(function () {});
    }
    const resolvedLogos = Logos && typeof Logos.getResolvedLogos === 'function' ? Logos.getResolvedLogos() : {};
    const mainLogoSrc = resolvedLogos && resolvedLogos.logo1 ? resolvedLogos.logo1.src : '';
    const subLogoSrcs = ['logo2', 'logo3']
      .map(function (k) { return resolvedLogos && resolvedLogos[k] ? resolvedLogos[k].src : null; })
      .filter(Boolean);

    const logoRowHtml = (mainLogoSrc || subLogoSrcs.length)
      ? '<div style="display:flex;align-items:center;justify-content:center;gap:14px;margin-bottom:18px;flex-wrap:wrap;">' +
          (mainLogoSrc ? '<img src="' + escapeHtml(mainLogoSrc) + '" alt="Main Logo" style="height:48px;width:auto;max-width:160px;object-fit:contain;" />' : '') +
          subLogoSrcs.map(function (s) {
            return '<img src="' + escapeHtml(s) + '" alt="Partner Logo" style="height:30px;width:auto;max-width:100px;object-fit:contain;" />';
          }).join('') +
        '</div>'
      : '';

    const win = window.open('', '_blank', 'width=680,height=840');
    if (!win) return;
    win.document.write(
      '<!DOCTYPE html><html><head><title>Driver Behaviour &amp; Risk Profiling QR Poster</title>' +
      '<style>body{font-family:"Plus Jakarta Sans",Arial,sans-serif;text-align:center;padding:42px;background:#F8F7F2;color:#183D36;}' +
      '.box{background:#FFFFFF;border:2px solid #183D36;border-radius:20px;padding:34px;max-width:500px;margin:0 auto;}' +
      'h1{margin:0 0 8px;font-size:23px;}p{color:#61766B;font-size:14px;}' +
      '.url{font-family:monospace;font-size:12px;color:#183D36;background:#E3EDE3;padding:8px 12px;border-radius:8px;margin-top:16px;word-break:break-all;}</style></head>' +
      '<body><div class="box">' + logoRowHtml +
      '<h1>Driver Behaviour &amp; Risk Profiling</h1>' +
      '<p><strong>KENALI KARAKTER ANDA SEBAGAI PEMANDU / PENUNGGANG MOTOSIKAL</strong></p>' +
      '<p>Imbas kod QR ini dengan kamera telefon pintar anda untuk memulakan survey (Bahagian A, B &amp; C).</p>' +
      (dataUrl ? '<img src="' + dataUrl + '" width="260" height="260" alt="Assessment QR Code" style="margin:18px 0;"/>' : '') +
      '<div class="url">' + escapeHtml(currentQrUrl) + '</div>' +
      '<p style="margin-top:18px;font-size:11px;color:#61766B;">Internal Staff Road Safety Program · RoadSense V4</p>' +
      '</div><script>window.onload=function(){window.print();};<\/script></body></html>'
    );
    win.document.close();
  });

  function renderPrintableReport() {
    const stats = Export.computeAnalytics(allRecords);
    const includePii = document.getElementById('print-include-pii').checked;
    const wrap = document.getElementById('printable-report-body');

    const classRows = stats.classCounts.map(function (c) {
      return '<tr><td>' + escapeHtml(c.label) + ' (' + escapeHtml(c.subtitle) + ')</td><td class="tabular">' + c.range + '</td><td class="tabular">' + c.count + '</td><td class="tabular">' + c.percentage.toFixed(1) + '%</td><td>' + escapeHtml(c.intervention) + '</td></tr>';
    }).join('');

    const triggerRows = stats.triggerSummary.map(function (t) {
      return '<tr><td>' + escapeHtml(t.name) + '</td><td class="tabular">Q' + t.questionIds.replace(/,\s*/g, ', Q') + '</td><td class="tabular">' + (stats.total ? t.avgScore.toFixed(1) + ' / ' + t.maxScore : '—') + '</td><td class="tabular">' + (stats.total ? t.avgPercentage.toFixed(1) + '%' : '—') + '</td></tr>';
    }).join('');

    const deptRows = stats.deptSummary.map(function (d) {
      return '<tr><td>' + escapeHtml(d.name) + '</td><td class="tabular">' + d.count + '</td><td class="tabular">' + d.avgScore.toFixed(1) + ' / 150</td><td class="tabular">' + d.avgPct.toFixed(1) + '%</td></tr>';
    }).join('') || '<tr><td colspan="4">No records</td></tr>';

    const posRows = stats.positionSummary.map(function (p) {
      return '<tr><td>' + escapeHtml(p.name) + '</td><td class="tabular">' + p.count + '</td><td class="tabular">' + p.avgScore.toFixed(1) + ' / 150</td><td class="tabular">' + p.avgPct.toFixed(1) + '%</td></tr>';
    }).join('') || '<tr><td colspan="4">No records</td></tr>';

    const shiftRows = stats.shiftSummary.map(function (s) {
      return '<tr><td>' + escapeHtml(s.label) + '</td><td class="tabular">' + s.count + '</td><td class="tabular">' + (s.count ? s.avgScore.toFixed(1) + ' / 150' : '—') + '</td><td class="tabular">' + (s.count ? s.avgPct.toFixed(1) + '%' : '—') + '</td></tr>';
    }).join('');

    let piiSection = '';
    if (includePii && allRecords.length > 0) {
      const piiRows = allRecords.map(function (r) {
        const resp = r.respondent || {};
        return '<tr><td>' + escapeHtml(resp.fullName) + '</td><td class="tabular">' + escapeHtml(resp.employeeId) + '</td><td>' + escapeHtml(resp.positionLabel || resp.position) + '</td><td>' + escapeHtml(resp.departmentLabel || resp.department) + '</td><td class="tabular">' + escapeHtml(resp.shiftLabel || resp.shift) + '</td><td class="tabular">' + r.totalScore + '/150 (' + Number(r.percentage || 0).toFixed(1) + '%)</td><td>' + escapeHtml(r.classification ? r.classification.shortLabel : '') + '</td></tr>';
      }).join('');
      piiSection =
        '<h3 style="margin-top:24px;margin-bottom:8px;color:var(--primary);">Individual Respondent Appendix (Authorized Admin Selection)</h3>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>Nama</th><th>No. ID</th><th>Jawatan</th><th>Shop / Jabatan</th><th>Syif</th><th>Skor</th><th>Profil</th></tr></thead><tbody>' + piiRows + '</tbody></table></div>';
    }

    wrap.innerHTML =
      '<div style="border-bottom:2px solid var(--border);padding-bottom:16px;margin-bottom:20px;">' +
        '<h2 style="font-size:22px;color:var(--primary);margin-bottom:4px;">' + escapeHtml(Config.programTitle) + '</h2>' +
        '<div style="font-size:13px;color:var(--text-muted);">Generated on ' + escapeHtml(formatDate(new Date().toISOString())) + ' · Version: ' + escapeHtml(Config.scoringVersion) + '</div>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:20px;">' +
        '<div class="print-card" style="padding:14px;border-radius:12px;border:1px solid var(--border);"><div style="font-size:12px;color:var(--text-muted);">Total Respondents</div><div class="tabular" style="font-size:24px;font-weight:800;color:var(--primary);">' + stats.total + '</div></div>' +
        '<div class="print-card" style="padding:14px;border-radius:12px;border:1px solid var(--border);"><div style="font-size:12px;color:var(--text-muted);">Average Score</div><div class="tabular" style="font-size:24px;font-weight:800;color:var(--primary);">' + (stats.total ? stats.avgScore.toFixed(1) + ' / 150' : '—') + '</div></div>' +
        '<div class="print-card" style="padding:14px;border-radius:12px;border:1px solid var(--border);"><div style="font-size:12px;color:var(--text-muted);">Average Percentage</div><div class="tabular" style="font-size:24px;font-weight:800;color:var(--primary);">' + (stats.total ? stats.avgPct.toFixed(1) + '%' : '—') + '</div></div>' +
      '</div>' +
      '<h3 style="margin-bottom:8px;color:var(--primary);">Driver Profile Distribution (4 Categories)</h3>' +
      '<div class="table-wrap"><table class="data-table"><thead><tr><th>Driver Profile</th><th>Score Band</th><th>Count</th><th>%</th><th>Recommended Focus</th></tr></thead><tbody>' + classRows + '</tbody></table></div>' +
      '<h3 style="margin-top:22px;margin-bottom:8px;color:var(--primary);">Behaviour Trigger Analysis (10 Groups)</h3>' +
      '<div class="table-wrap"><table class="data-table"><thead><tr><th>Trigger</th><th>Questions</th><th>Avg Score</th><th>Avg %</th></tr></thead><tbody>' + triggerRows + '</tbody></table></div>' +
      '<div class="charts-grid-even" style="margin-top:22px;">' +
        '<div><h3 style="margin-bottom:8px;color:var(--primary);">Shop / Jabatan Summary</h3><div class="table-wrap"><table class="data-table"><thead><tr><th>Shop / Jabatan</th><th>Count</th><th>Avg Score</th><th>Avg %</th></tr></thead><tbody>' + deptRows + '</tbody></table></div></div>' +
        '<div><h3 style="margin-bottom:8px;color:var(--primary);">Jawatan Summary</h3><div class="table-wrap"><table class="data-table"><thead><tr><th>Jawatan</th><th>Count</th><th>Avg Score</th><th>Avg %</th></tr></thead><tbody>' + posRows + '</tbody></table></div></div>' +
      '</div>' +
      '<h3 style="margin-top:22px;margin-bottom:8px;color:var(--primary);">Syif / Shift Summary</h3>' +
      '<div class="table-wrap"><table class="data-table"><thead><tr><th>Syif</th><th>Count</th><th>Avg Score</th><th>Avg %</th></tr></thead><tbody>' + shiftRows + '</tbody></table></div>' +
      piiSection +
      '<p style="margin-top:22px;font-size:12px;color:var(--text-muted);">' + escapeHtml(Config.assessmentDisclaimer) + '</p>';
  }

  document.getElementById('print-include-pii').addEventListener('change', renderPrintableReport);
  document.getElementById('report-print-btn').addEventListener('click', function () {
    window.print();
  });
  document.getElementById('print-quick-btn').addEventListener('click', function () {
    switchView('report');
    setTimeout(function () { window.print(); }, 150);
  });

  document.getElementById('export-xlsx-btn').addEventListener('click', function () {
    try {
      const file = Export.exportToExcel(allRecords, 'RoadSense_V4_Driver_Behaviour');
      toast('Exported ' + file, 'success');
    } catch (err) {
      toast(err.message || 'Excel export failed.', 'error');
    }
  });

  document.getElementById('toggle-demo-btn').addEventListener('click', function () {
    includeDemo = !includeDemo;
    refreshData();
  });

  document.getElementById('load-demo-btn').addEventListener('click', async function () {
    try {
      await DB.loadSyntheticDemoData();
      includeDemo = true;
      await refreshData();
      toast('Loaded 12 synthetic demo assessments (kept separate from real records).', 'success');
    } catch (err) {
      toast(err.message || 'Failed to generate demo data.', 'error');
    }
  });

  document.getElementById('clear-demo-btn').addEventListener('click', async function () {
    DB.clearDemoData();
    includeDemo = false;
    await refreshData();
    toast('Synthetic demo data cleared.');
  });

  window.addEventListener('roadsense:langchange', function () {
    renderSummary();
  });

  Questionnaire.load()
    .then(function (data) {
      data.questions.forEach(function (q) { questionnaireMap[q.id] = q; });
    })
    .catch(function () {})
    .finally(function () {
      refreshData();
    });
})();
