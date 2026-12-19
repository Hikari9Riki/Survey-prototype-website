/* ============================================================================
 * RoadSense V4 — 4-Sheet Excel Export & Analytics Module (SheetJS)
 *
 * Generates a professionally structured .xlsx workbook containing:
 *   Sheet 1 — Respondent Results (Nama, No. ID, Jawatan, Shop/Jabatan, Syif, Profile)
 *   Sheet 2 — Individual Answers (Q1..Q30 responses, scores, profile codes)
 *   Sheet 3 — Trigger Analysis (10 triggers per respondent)
 *   Sheet 4 — Statistical Summary (KPIs, 4 profiles, triggers, dept, position, shift)
 *
 * Sanitizes all user-entered text fields against spreadsheet formula injection.
 * ============================================================================ */

(function (root) {
  'use strict';

  const Config = root.RoadSenseConfig;
  const Scoring = root.RoadSenseScoring;

  function safe(val) {
    return Scoring.sanitizeSpreadsheetCell(val);
  }

  function formatTimestamp(iso) {
    try {
      return new Date(iso).toLocaleString('en-MY', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch (_) {
      return String(iso || '');
    }
  }

  function computeAnalytics(records) {
    const total = records.length;
    const avgScore = total
      ? records.reduce(function (s, r) { return s + (r.totalScore || 0); }, 0) / total
      : 0;
    const avgPct = total
      ? records.reduce(function (s, r) { return s + (r.rawPercentage != null ? r.rawPercentage : (r.percentage || 0)); }, 0) / total
      : 0;

    // 4 Driver Profile counts
    const classCounts = Config.classifications.map(function (band) {
      const count = records.filter(function (r) {
        return r.classification && r.classification.id === band.id;
      }).length;
      return {
        id: band.id,
        legendOrder: band.legendOrder,
        label: band.label,
        shortLabel: band.shortLabel,
        subtitle: band.subtitle,
        range: band.minScore === 0 ? '0–' + band.maxScore : band.minScore + '–' + band.maxScore,
        count: count,
        percentage: total ? Math.round((count / total) * 1000) / 10 : 0,
        color: band.color,
        intervention: band.intervention
      };
    });

    // Trigger averages
    const triggerSummary = Config.triggerGroups.map(function (tg) {
      let scoreSum = 0;
      let count = 0;
      records.forEach(function (r) {
        const found = (r.triggerAnalysis || []).find(function (t) { return t.id === tg.id; });
        if (found) {
          scoreSum += found.score;
          count++;
        }
      });
      const avgTrigScore = count ? scoreSum / count : 0;
      const avgTrigPct = tg.maxScore > 0 ? (avgTrigScore / tg.maxScore) * 100 : 0;
      return {
        id: tg.id,
        name: tg.name,
        nameMs: tg.nameMs || tg.name,
        questionIds: tg.questionIds.join(', '),
        maxScore: tg.maxScore,
        avgScore: Math.round(avgTrigScore * 100) / 100,
        avgPercentage: Math.round(avgTrigPct * 10) / 10
      };
    });

    // Shop / Jabatan summaries
    const deptMap = {};
    records.forEach(function (r) {
      const key = (r.respondent && r.respondent.departmentLabel) || (r.respondent && r.respondent.department) || 'Unspecified';
      if (!deptMap[key]) deptMap[key] = { name: key, count: 0, scoreSum: 0 };
      deptMap[key].count++;
      deptMap[key].scoreSum += r.totalScore || 0;
    });
    const deptSummary = Object.values(deptMap).map(function (d) {
      const avg = d.count ? d.scoreSum / d.count : 0;
      return {
        name: d.name,
        count: d.count,
        sharePct: total ? Math.round((d.count / total) * 1000) / 10 : 0,
        avgScore: Math.round(avg * 10) / 10,
        avgPct: Math.round((avg / Config.maxScore) * 1000) / 10
      };
    }).sort(function (a, b) { return b.count - a.count; });

    // Jawatan / Position summaries
    const posMap = {};
    records.forEach(function (r) {
      const key = (r.respondent && r.respondent.positionLabel) || (r.respondent && r.respondent.position) || 'Unspecified';
      if (!posMap[key]) posMap[key] = { name: key, count: 0, scoreSum: 0 };
      posMap[key].count++;
      posMap[key].scoreSum += r.totalScore || 0;
    });
    const positionSummary = Object.values(posMap).map(function (p) {
      const avg = p.count ? p.scoreSum / p.count : 0;
      return {
        name: p.name,
        count: p.count,
        sharePct: total ? Math.round((p.count / total) * 1000) / 10 : 0,
        avgScore: Math.round(avg * 10) / 10,
        avgPct: Math.round((avg / Config.maxScore) * 1000) / 10
      };
    }).sort(function (a, b) { return b.count - a.count; });

    // Syif / Shift summaries (all 7 configured shifts)
    const shiftSummary = Config.shifts.map(function (s) {
      const matching = records.filter(function (r) { return r.respondent && r.respondent.shift === s.code; });
      const scoreSum = matching.reduce(function (acc, r) { return acc + (r.totalScore || 0); }, 0);
      const avg = matching.length ? scoreSum / matching.length : 0;
      return {
        shift: s.code,
        shortCode: s.shortCode || s.code,
        label: s.label,
        color: s.color || '#183D36',
        count: matching.length,
        sharePct: total ? Math.round((matching.length / total) * 1000) / 10 : 0,
        avgScore: Math.round(avg * 10) / 10,
        avgPct: Math.round((avg / Config.maxScore) * 1000) / 10
      };
    });

    return {
      total: total,
      avgScore: Math.round(avgScore * 10) / 10,
      avgPct: Math.round(avgPct * 10) / 10,
      classCounts: classCounts,
      triggerSummary: triggerSummary,
      deptSummary: deptSummary,
      positionSummary: positionSummary,
      shiftSummary: shiftSummary
    };
  }

  function exportToExcel(records, filenamePrefix) {
    if (typeof XLSX === 'undefined') {
      throw new Error('SheetJS (XLSX) library is not loaded. Check your internet connection.');
    }
    if (!Array.isArray(records) || records.length === 0) {
      throw new Error('No assessment records available to export.');
    }

    const wb = XLSX.utils.book_new();
    const stats = computeAnalytics(records);

    // SHEET 1: Respondent Results
    const sheet1Rows = records.map(function (r) {
      const resp = r.respondent || {};
      return {
        'Submission ID': safe(r.submissionId),
        'Nama (Full Name)': safe(resp.fullName),
        'No. ID (Employee ID)': safe(resp.employeeId),
        'Jawatan (Position)': safe(resp.positionLabel || resp.position),
        'Shop / Jabatan': safe(resp.departmentLabel || resp.department),
        'Syif (Shift)': safe(resp.shiftLabel || resp.shift),
        'Total Score': r.totalScore,
        'Max Score': r.maxScore || 150,
        'Score (%)': r.percentage,
        'Driver Profile': safe(r.classification ? r.classification.label : ''),
        'Profile Focus': safe(r.classification ? r.classification.subtitle : ''),
        'Recommended Focus': safe(r.intervention || (r.classification ? r.classification.intervention : '')),
        'Questionnaire Version': safe(r.questionnaireVersion),
        'Scoring Version': safe(r.scoringVersion),
        'Submitted At': formatTimestamp(r.submittedAt),
        'Data Source': r.isDemoData ? 'Synthetic Demo Data' : (r.storageMode || 'Local')
      };
    });
    const ws1 = XLSX.utils.json_to_sheet(sheet1Rows);
    ws1['!cols'] = [
      { wch: 16 }, { wch: 28 }, { wch: 14 }, { wch: 30 }, { wch: 22 }, { wch: 18 },
      { wch: 12 }, { wch: 10 }, { wch: 10 }, { wch: 28 }, { wch: 22 }, { wch: 34 },
      { wch: 16 }, { wch: 18 }, { wch: 22 }, { wch: 18 }
    ];
    XLSX.utils.book_append_sheet(wb, ws1, 'Respondent Results');

    // SHEET 2: Individual Answers (Q1..Q30)
    const sheet2Rows = records.map(function (r) {
      const resp = r.respondent || {};
      const row = {
        'Submission ID': safe(r.submissionId),
        'No. ID': safe(resp.employeeId),
        'Nama': safe(resp.fullName),
        'Total Score': r.totalScore
      };
      for (let q = 1; q <= 30; q++) {
        const k = String(q);
        const ans = (r.answers && r.answers[k]) || '';
        const sc = (r.scores && r.scores[k] != null) ? r.scores[k] : '';
        const code = (r.profileCodes && r.profileCodes[k]) || '';
        row['Q' + q + ' Ans'] = ans;
        row['Q' + q + ' Score'] = sc;
        row['Q' + q + ' Code'] = code;
      }
      return row;
    });
    const ws2 = XLSX.utils.json_to_sheet(sheet2Rows);
    XLSX.utils.book_append_sheet(wb, ws2, 'Individual Answers');

    // SHEET 3: Trigger Analysis
    const sheet3Rows = records.map(function (r) {
      const resp = r.respondent || {};
      const row = {
        'Submission ID': safe(r.submissionId),
        'No. ID': safe(resp.employeeId),
        'Nama': safe(resp.fullName),
        'Jawatan': safe(resp.positionLabel || resp.position),
        'Shop / Jabatan': safe(resp.departmentLabel || resp.department),
        'Syif': safe(resp.shiftLabel || resp.shift)
      };
      Config.triggerGroups.forEach(function (tg) {
        const found = (r.triggerAnalysis || []).find(function (t) { return t.id === tg.id; });
        row[tg.name + ' (Score/' + tg.maxScore + ')'] = found ? found.score : '';
        row[tg.name + ' (%)'] = found ? found.percentage : '';
      });
      return row;
    });
    const ws3 = XLSX.utils.json_to_sheet(sheet3Rows);
    XLSX.utils.book_append_sheet(wb, ws3, 'Trigger Analysis');

    // SHEET 4: Statistical Summary
    const aoa = [
      ['RoadSense V4 — Driver Behaviour & Risk Profiling Statistical Summary'],
      ['Generated At', formatTimestamp(new Date().toISOString())],
      ['Scoring Version', Config.scoringVersion],
      [],
      ['OVERALL METRICS'],
      ['Total Completed Surveys', stats.total],
      ['Average Overall Score (out of 150)', stats.avgScore],
      ['Average Overall Percentage (%)', stats.avgPct],
      [],
      ['DRIVER PROFILE DISTRIBUTION (4 CATEGORIES)'],
      ['Driver Profile', 'Score Range', 'Respondents', 'Percentage (%)', 'Recommended Focus']
    ];
    stats.classCounts.forEach(function (c) {
      aoa.push([c.label, c.range, c.count, c.percentage, c.intervention]);
    });

    aoa.push([], ['AVERAGE BEHAVIOUR TRIGGER ANALYSIS']);
    aoa.push(['Trigger Group', 'Question IDs', 'Average Score', 'Max Score', 'Average (%)']);
    stats.triggerSummary.forEach(function (t) {
      aoa.push([t.name, t.questionIds, t.avgScore, t.maxScore, t.avgPercentage]);
    });

    aoa.push([], ['SHOP / JABATAN SUMMARY']);
    aoa.push(['Shop / Jabatan', 'Respondents', 'Share (%)', 'Average Score', 'Average (%)']);
    stats.deptSummary.forEach(function (d) {
      aoa.push([safe(d.name), d.count, d.sharePct, d.avgScore, d.avgPct]);
    });

    aoa.push([], ['JAWATAN / POSITION SUMMARY']);
    aoa.push(['Jawatan', 'Respondents', 'Share (%)', 'Average Score', 'Average (%)']);
    stats.positionSummary.forEach(function (p) {
      aoa.push([safe(p.name), p.count, p.sharePct, p.avgScore, p.avgPct]);
    });

    aoa.push([], ['SYIF / SHIFT SUMMARY']);
    aoa.push(['Syif', 'Respondents', 'Share (%)', 'Average Score', 'Average (%)']);
    stats.shiftSummary.forEach(function (s) {
      aoa.push([s.label, s.count, s.sharePct, s.avgScore, s.avgPct]);
    });

    const ws4 = XLSX.utils.aoa_to_sheet(aoa);
    ws4['!cols'] = [{ wch: 36 }, { wch: 18 }, { wch: 16 }, { wch: 16 }, { wch: 42 }];
    XLSX.utils.book_append_sheet(wb, ws4, 'Statistical Summary');

    const stamp = new Date().toISOString().slice(0, 10);
    const filename = (filenamePrefix || 'RoadSense_V4_Driver_Behaviour_Report') + '_' + stamp + '.xlsx';
    XLSX.writeFile(wb, filename);
    return filename;
  }

  root.RoadSenseExport = {
    computeAnalytics: computeAnalytics,
    exportToExcel: exportToExcel
  };
})(typeof window !== 'undefined' ? window : globalThis);
