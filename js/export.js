/* ============================================================================
 * RoadSense V2 — 4-Sheet Excel Export Module (SheetJS)
 *
 * Generates a professionally structured .xlsx workbook containing:
 *   Sheet 1 — Respondent Info & Results
 *   Sheet 2 — Individual Answers (Q1–Q30 responses, scores, profile codes)
 *   Sheet 3 — Behaviour Trigger Analysis (10 triggers per respondent)
 *   Sheet 4 — Statistical Summary (KPIs, classifications, triggers, dept, shift)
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

    // Classification counts
    const classCounts = Config.classifications.map(function (band) {
      const count = records.filter(function (r) {
        return r.classification && r.classification.id === band.id;
      }).length;
      return {
        id: band.id,
        label: band.label,
        shortLabel: band.shortLabel,
        range: band.minScore === 0 ? 'Below 60' : band.minScore + '–' + band.maxScore,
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
        questionIds: tg.questionIds.join(', '),
        maxScore: tg.maxScore,
        avgScore: Math.round(avgTrigScore * 100) / 100,
        avgPercentage: Math.round(avgTrigPct * 10) / 10
      };
    });

    // Department summaries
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

    // Shift summaries (always show A, B, N)
    const shiftSummary = Config.shifts.map(function (s) {
      const matching = records.filter(function (r) { return r.respondent && r.respondent.shift === s.code; });
      const scoreSum = matching.reduce(function (acc, r) { return acc + (r.totalScore || 0); }, 0);
      const avg = matching.length ? scoreSum / matching.length : 0;
      return {
        shift: s.code,
        label: s.label,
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
      shiftSummary: shiftSummary
    };
  }

  function exportToExcel(records, filenamePrefix) {
    if (typeof XLSX === 'undefined') {
      throw new Error('SheetJS (XLSX) library is not loaded. Check your internet connection or local bundle.');
    }
    if (!Array.isArray(records) || records.length === 0) {
      throw new Error('No assessment records available to export.');
    }

    const wb = XLSX.utils.book_new();
    const stats = computeAnalytics(records);

    // ------------------------------------------------------------------------
    // SHEET 1: Respondent Information and Results
    // ------------------------------------------------------------------------
    const sheet1Rows = records.map(function (r) {
      const resp = r.respondent || {};
      return {
        'Submission ID': safe(r.submissionId),
        'Full Name': safe(resp.fullName),
        'Employee ID': safe(resp.employeeId),
        'Shop / Department': safe(resp.departmentLabel || resp.department),
        'Shift': safe(resp.shift),
        'Phone Number': safe(resp.phoneNumber),
        'Total Score': r.totalScore,
        'Max Score': r.maxScore || 150,
        'Score (%)': r.percentage,
        'Behaviour Classification (Provisional)': safe(r.classification ? r.classification.label : ''),
        'Intervention Recommendation': safe(r.intervention || (r.classification ? r.classification.intervention : '')),
        'Questionnaire Version': safe(r.questionnaireVersion),
        'Scoring Version': safe(r.scoringVersion),
        'Submitted At': formatTimestamp(r.submittedAt),
        'Data Source': r.isDemoData ? 'Synthetic Demo Data' : (r.storageMode || 'Local')
      };
    });
    const ws1 = XLSX.utils.json_to_sheet(sheet1Rows);
    ws1['!cols'] = [
      { wch: 16 }, { wch: 28 }, { wch: 14 }, { wch: 32 }, { wch: 8 },
      { wch: 16 }, { wch: 12 }, { wch: 10 }, { wch: 10 }, { wch: 28 },
      { wch: 36 }, { wch: 16 }, { wch: 22 }, { wch: 22 }, { wch: 18 }
    ];
    XLSX.utils.book_append_sheet(wb, ws1, 'Respondent Results');

    // ------------------------------------------------------------------------
    // SHEET 2: Individual Answers (Q1..Q30)
    // ------------------------------------------------------------------------
    const sheet2Rows = records.map(function (r) {
      const resp = r.respondent || {};
      const row = {
        'Submission ID': safe(r.submissionId),
        'Employee ID': safe(resp.employeeId),
        'Full Name': safe(resp.fullName),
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

    // ------------------------------------------------------------------------
    // SHEET 3: Behaviour Trigger Analysis
    // ------------------------------------------------------------------------
    const sheet3Rows = records.map(function (r) {
      const resp = r.respondent || {};
      const row = {
        'Submission ID': safe(r.submissionId),
        'Employee ID': safe(resp.employeeId),
        'Full Name': safe(resp.fullName),
        'Shop / Department': safe(resp.departmentLabel || resp.department),
        'Shift': safe(resp.shift)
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

    // ------------------------------------------------------------------------
    // SHEET 4: Statistical Summary
    // ------------------------------------------------------------------------
    const aoa = [
      ['RoadSense V2 — Road Safety Program Statistical Summary'],
      ['Generated At', formatTimestamp(new Date().toISOString())],
      ['Scoring Version', Config.scoringVersion + ' (Provisional thresholds)'],
      [],
      ['OVERALL METRICS'],
      ['Total Completed Assessments', stats.total],
      ['Average Overall Score (out of 150)', stats.avgScore],
      ['Average Overall Percentage (%)', stats.avgPct],
      [],
      ['BEHAVIOUR CLASSIFICATION DISTRIBUTION (PROVISIONAL)'],
      ['Classification', 'Score Range', 'Respondents', 'Percentage (%)', 'Intervention Guide']
    ];
    stats.classCounts.forEach(function (c) {
      aoa.push([c.label, c.range, c.count, c.percentage, c.intervention]);
    });

    aoa.push([], ['AVERAGE BEHAVIOUR TRIGGER ANALYSIS']);
    aoa.push(['Trigger Group', 'Question IDs', 'Average Score', 'Max Score', 'Average (%)']);
    stats.triggerSummary.forEach(function (t) {
      aoa.push([t.name, t.questionIds, t.avgScore, t.maxScore, t.avgPercentage]);
    });

    aoa.push([], ['DEPARTMENT SUMMARY']);
    aoa.push(['Shop / Department', 'Respondents', 'Share (%)', 'Average Score', 'Average (%)']);
    stats.deptSummary.forEach(function (d) {
      aoa.push([safe(d.name), d.count, d.sharePct, d.avgScore, d.avgPct]);
    });

    aoa.push([], ['SHIFT SUMMARY']);
    aoa.push(['Shift', 'Respondents', 'Share (%)', 'Average Score', 'Average (%)']);
    stats.shiftSummary.forEach(function (s) {
      aoa.push(['Shift ' + s.shift, s.count, s.sharePct, s.avgScore, s.avgPct]);
    });

    const ws4 = XLSX.utils.aoa_to_sheet(aoa);
    ws4['!cols'] = [{ wch: 36 }, { wch: 18 }, { wch: 16 }, { wch: 16 }, { wch: 42 }];
    XLSX.utils.book_append_sheet(wb, ws4, 'Statistical Summary');

    const stamp = new Date().toISOString().slice(0, 10);
    const filename = (filenamePrefix || 'RoadSense_V2_Assessment_Report') + '_' + stamp + '.xlsx';
    XLSX.writeFile(wb, filename);
    return filename;
  }

  root.RoadSenseExport = {
    computeAnalytics: computeAnalytics,
    exportToExcel: exportToExcel
  };
})(typeof window !== 'undefined' ? window : globalThis);
