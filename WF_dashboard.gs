/**
 * ⚡⌚ Quantum Watch Analyzer Pro – Ultimate Edition 1.0
 * WF_dashboard.gs - Dashboard Analytics
 *
 * Generates and refreshes dashboard analytics
 */

// ============================================================================
// MAIN DASHBOARD REFRESH
// ============================================================================

/**
 * Refresh dashboard with latest analytics
 */
function refreshDashboard() {
  showToast('Refreshing dashboard...', 'Dashboard', 3);

  try {
    // Clear existing dashboard
    const sheet = getOrCreateSheet(SHEET_NAMES.DASHBOARD_ANALYTICS);
    sheet.clear();

    // Write headers
    sheet.getRange(1, 1, 1, HEADERS.DASHBOARD_ANALYTICS.length).setValues([HEADERS.DASHBOARD_ANALYTICS]);

    // Calculate all metrics
    const metrics = calculateDashboardMetrics();

    // Write metrics to sheet
    const rows = [];
    Object.keys(metrics).forEach(metricName => {
      rows.push([
        metricName,
        metrics[metricName],
        'All Time',
        new Date()
      ]);
    });

    if (rows.length > 0) {
      sheet.getRange(2, 1, rows.length, 4).setValues(rows);
    }

    // Apply formatting
    formatDashboard();

    showToast('Dashboard refreshed!', 'Success', 5);
    logAction('refreshDashboard', 'Dashboard refreshed successfully', 'SUCCESS');

  } catch (e) {
    logError('refreshDashboard', e);
    showAlert('Dashboard refresh failed: ' + e.toString());
  }
}

// ============================================================================
// METRIC CALCULATIONS
// ============================================================================

/**
 * Calculate all dashboard metrics
 */
function calculateDashboardMetrics() {
  const metrics = {};

  // Get all data
  const watches = getAllWatches();
  const verdicts = getSheetData(SHEET_NAMES.VERDICT);
  const leadScores = getSheetData(SHEET_NAMES.LEAD_SCORING);

  // Basic counts
  metrics['Total Watches Analyzed'] = watches.length;
  metrics['Active Listings'] = watches.filter(w => w['Status'] === 'Analyzed').length;

  // Deal classification breakdown
  const dealBreakdown = calculateDealBreakdown(verdicts);
  metrics['HOT Deals'] = dealBreakdown.hot;
  metrics['SOLID Deals'] = dealBreakdown.solid;
  metrics['MARGINAL Deals'] = dealBreakdown.marginal;
  metrics['PASS Deals'] = dealBreakdown.pass;

  // Financial metrics
  const financial = calculateFinancialMetrics(verdicts);
  metrics['Total Inventory Value'] = formatCurrency(financial.totalInventory);
  metrics['Total Potential Profit'] = formatCurrency(financial.totalProfit);
  metrics['Average Profit per Deal'] = formatCurrency(financial.avgProfit);
  metrics['Average Profit Margin'] = formatPercentage(financial.avgMargin);
  metrics['Best Deal Profit'] = formatCurrency(financial.bestProfit);

  // Risk metrics
  const risk = calculateRiskMetrics();
  metrics['Average Fake Risk Score'] = risk.avgFakeRisk.toFixed(1);
  metrics['High Risk Watches'] = risk.highRisk;
  metrics['Low Risk Watches'] = risk.lowRisk;

  // Velocity metrics
  const velocity = calculateVelocityMetrics();
  metrics['Average Velocity Score'] = velocity.avgVelocity.toFixed(1);
  metrics['Quick Flip Opportunities'] = velocity.quickFlips;
  metrics['Average Days to Sell'] = velocity.avgDays.toFixed(0);

  // Brand breakdown
  const brands = calculateBrandBreakdown(watches);
  metrics['Most Common Brand'] = brands.topBrand;
  metrics['Total Brands Analyzed'] = brands.totalBrands;

  // Grade distribution
  const grades = calculateGradeDistribution();
  metrics['Grade A Count'] = grades.A;
  metrics['Grade B Count'] = grades.B;
  metrics['Grade C or Below'] = grades.CLower;
  metrics['DOA Count'] = grades.DOA;

  // Buyback metrics
  const buyback = calculateBuybackMetrics();
  metrics['Total Buyback Value'] = formatCurrency(buyback.totalValue);
  metrics['Average Buyback Value'] = formatCurrency(buyback.avgValue);
  metrics['Best Buyback Partner'] = buyback.topPartner;

  // Time-based metrics
  const timing = calculateTimingMetrics(watches);
  metrics['Watches This Week'] = timing.thisWeek;
  metrics['Watches This Month'] = timing.thisMonth;
  metrics['Hot Deals This Week'] = timing.hotThisWeek;

  // Success rate
  const successRate = calculateSuccessRate(verdicts);
  metrics['Deal Success Rate'] = formatPercentage(successRate);

  return metrics;
}

/**
 * Calculate deal breakdown by classification
 */
function calculateDealBreakdown(verdicts) {
  const breakdown = {
    hot: 0,
    solid: 0,
    marginal: 0,
    pass: 0
  };

  verdicts.forEach(v => {
    const dealClass = v['Deal Classification'];
    if (dealClass === 'HOT') breakdown.hot++;
    else if (dealClass === 'SOLID') breakdown.solid++;
    else if (dealClass === 'MARGINAL') breakdown.marginal++;
    else breakdown.pass++;
  });

  return breakdown;
}

/**
 * Calculate financial metrics
 */
function calculateFinancialMetrics(verdicts) {
  let totalInventory = 0;
  let totalProfit = 0;
  let totalMargin = 0;
  let bestProfit = 0;
  let count = 0;

  verdicts.forEach(v => {
    const askPrice = parseFloat(v['Ask Price USD']) || 0;
    const profit = parseFloat(v['Potential Profit']) || 0;
    const margin = parseFloat(v['Profit Margin %']) || 0;

    totalInventory += askPrice;
    totalProfit += profit;
    totalMargin += margin;
    count++;

    if (profit > bestProfit) {
      bestProfit = profit;
    }
  });

  return {
    totalInventory: totalInventory,
    totalProfit: totalProfit,
    avgProfit: count > 0 ? totalProfit / count : 0,
    avgMargin: count > 0 ? totalMargin / count : 0,
    bestProfit: bestProfit
  };
}

/**
 * Calculate risk metrics
 */
function calculateRiskMetrics() {
  const fakeRiskData = getSheetData(SHEET_NAMES.FAKE_RISK_ENGINE);

  let totalRisk = 0;
  let highRisk = 0;
  let lowRisk = 0;

  fakeRiskData.forEach(r => {
    const riskScore = parseFloat(r['Fake Probability Score']) || 0;
    totalRisk += riskScore;

    if (riskScore >= 70) highRisk++;
    else if (riskScore < 30) lowRisk++;
  });

  return {
    avgFakeRisk: fakeRiskData.length > 0 ? totalRisk / fakeRiskData.length : 0,
    highRisk: highRisk,
    lowRisk: lowRisk
  };
}

/**
 * Calculate velocity metrics
 */
function calculateVelocityMetrics() {
  const velocityData = getSheetData(SHEET_NAMES.MARKET_VELOCITY);

  let totalVelocity = 0;
  let totalDays = 0;
  let quickFlips = 0;

  velocityData.forEach(v => {
    const velocityScore = parseFloat(v['Total Velocity Score']) || 0;
    const days = parseFloat(v['Days to Sell Estimate']) || 0;

    totalVelocity += velocityScore;
    totalDays += days;

    if (velocityScore >= 80) quickFlips++;
  });

  return {
    avgVelocity: velocityData.length > 0 ? totalVelocity / velocityData.length : 0,
    avgDays: velocityData.length > 0 ? totalDays / velocityData.length : 0,
    quickFlips: quickFlips
  };
}

/**
 * Calculate brand breakdown
 */
function calculateBrandBreakdown(watches) {
  const brandCounts = {};

  watches.forEach(w => {
    const brand = w['Brand'] || 'Unknown';
    brandCounts[brand] = (brandCounts[brand] || 0) + 1;
  });

  const brands = Object.keys(brandCounts);
  let topBrand = 'N/A';
  let topCount = 0;

  brands.forEach(brand => {
    if (brandCounts[brand] > topCount) {
      topBrand = brand;
      topCount = brandCounts[brand];
    }
  });

  return {
    topBrand: topBrand,
    totalBrands: brands.length,
    breakdown: brandCounts
  };
}

/**
 * Calculate grade distribution
 */
function calculateGradeDistribution() {
  const gradingData = getSheetData(SHEET_NAMES.GRADING_ENGINE);

  const grades = {
    A: 0,
    B: 0,
    CLower: 0,
    DOA: 0
  };

  gradingData.forEach(g => {
    const grade = g['Grade'];

    if (grade === 'A' || grade === 'A-') {
      grades.A++;
    } else if (grade === 'B+' || grade === 'B') {
      grades.B++;
    } else if (grade === 'DOA') {
      grades.DOA++;
    } else {
      grades.CLower++;
    }
  });

  return grades;
}

/**
 * Calculate buyback metrics
 */
function calculateBuybackMetrics() {
  const buybackData = getSheetData(SHEET_NAMES.BUYBACK_MATCHING);

  let totalValue = 0;
  const partnerCounts = {};

  buybackData.forEach(b => {
    const value = parseFloat(b['Net Buyback Value']) || 0;
    const partner = b['Buyback Partner'];

    totalValue += value;

    if (partner !== 'DECLINED') {
      partnerCounts[partner] = (partnerCounts[partner] || 0) + 1;
    }
  });

  let topPartner = 'N/A';
  let topCount = 0;

  Object.keys(partnerCounts).forEach(partner => {
    if (partnerCounts[partner] > topCount) {
      topPartner = partner;
      topCount = partnerCounts[partner];
    }
  });

  return {
    totalValue: totalValue,
    avgValue: buybackData.length > 0 ? totalValue / buybackData.length : 0,
    topPartner: topPartner
  };
}

/**
 * Calculate timing metrics
 */
function calculateTimingMetrics(watches) {
  const now = new Date();
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  let thisWeek = 0;
  let thisMonth = 0;

  watches.forEach(w => {
    const syncDate = new Date(w['Sync Date']);

    if (syncDate >= oneWeekAgo) thisWeek++;
    if (syncDate >= oneMonthAgo) thisMonth++;
  });

  // Hot deals this week
  const verdicts = getSheetData(SHEET_NAMES.VERDICT);
  const hotThisWeek = verdicts.filter(v => {
    const analysisDate = new Date(v['Analysis Date']);
    return v['Deal Classification'] === 'HOT' && analysisDate >= oneWeekAgo;
  }).length;

  return {
    thisWeek: thisWeek,
    thisMonth: thisMonth,
    hotThisWeek: hotThisWeek
  };
}

/**
 * Calculate success rate
 */
function calculateSuccessRate(verdicts) {
  if (verdicts.length === 0) return 0;

  const successfulDeals = verdicts.filter(v => {
    const dealClass = v['Deal Classification'];
    return dealClass === 'HOT' || dealClass === 'SOLID' || dealClass === 'MARGINAL';
  }).length;

  return successfulDeals / verdicts.length;
}

// ============================================================================
// VISUALIZATION HELPERS
// ============================================================================

/**
 * Create deal funnel chart data
 */
function createDealFunnelData() {
  const watches = getAllWatches();
  const verdicts = getSheetData(SHEET_NAMES.VERDICT);
  const hotDeals = verdicts.filter(v => v['Deal Classification'] === 'HOT').length;
  const solidDeals = verdicts.filter(v => v['Deal Classification'] === 'SOLID').length;

  return {
    totalWatches: watches.length,
    analyzed: verdicts.length,
    goodDeals: hotDeals + solidDeals,
    hotDeals: hotDeals
  };
}

/**
 * Create brand performance data
 */
function createBrandPerformanceData() {
  const verdicts = getSheetData(SHEET_NAMES.VERDICT);

  const brandStats = {};

  verdicts.forEach(v => {
    const brand = v['Brand'] || 'Unknown';

    if (!brandStats[brand]) {
      brandStats[brand] = {
        count: 0,
        totalProfit: 0,
        avgProfit: 0,
        hotDeals: 0
      };
    }

    brandStats[brand].count++;
    brandStats[brand].totalProfit += parseFloat(v['Potential Profit']) || 0;

    if (v['Deal Classification'] === 'HOT') {
      brandStats[brand].hotDeals++;
    }
  });

  // Calculate averages
  Object.keys(brandStats).forEach(brand => {
    const stats = brandStats[brand];
    stats.avgProfit = stats.count > 0 ? stats.totalProfit / stats.count : 0;
  });

  return brandStats;
}

/**
 * Create weekly trend data
 */
function createWeeklyTrendData() {
  const watches = getAllWatches();

  const weeklyData = {};

  watches.forEach(w => {
    const syncDate = new Date(w['Sync Date']);
    const weekKey = getWeekKey(syncDate);

    weeklyData[weekKey] = (weeklyData[weekKey] || 0) + 1;
  });

  return weeklyData;
}

/**
 * Get week key (YYYY-WW format)
 */
function getWeekKey(date) {
  const year = date.getFullYear();
  const week = getWeekNumber(date);
  return `${year}-W${String(week).padStart(2, '0')}`;
}

/**
 * Get ISO week number
 */
function getWeekNumber(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

// ============================================================================
// DASHBOARD EXPORT
// ============================================================================

/**
 * Export dashboard metrics to JSON
 */
function exportDashboardJSON() {
  const metrics = calculateDashboardMetrics();
  const funnelData = createDealFunnelData();
  const brandData = createBrandPerformanceData();
  const trendData = createWeeklyTrendData();

  const dashboard = {
    generatedAt: new Date().toISOString(),
    metrics: metrics,
    funnel: funnelData,
    brandPerformance: brandData,
    weeklyTrend: trendData
  };

  return JSON.stringify(dashboard, null, 2);
}

/**
 * Create summary report
 */
function createSummaryReport() {
  const metrics = calculateDashboardMetrics();

  const report = `
⚡⌚ QUANTUM WATCH ANALYZER - SUMMARY REPORT
═══════════════════════════════════════════

📊 OVERVIEW
─────────────────────────────────────────
Total Watches Analyzed: ${metrics['Total Watches Analyzed']}
Active Listings: ${metrics['Active Listings']}

🎯 DEAL BREAKDOWN
─────────────────────────────────────────
HOT Deals:      ${metrics['HOT Deals']}
SOLID Deals:    ${metrics['SOLID Deals']}
MARGINAL Deals: ${metrics['MARGINAL Deals']}
PASS Deals:     ${metrics['PASS Deals']}

💰 FINANCIAL METRICS
─────────────────────────────────────────
Total Inventory Value:     ${metrics['Total Inventory Value']}
Total Potential Profit:    ${metrics['Total Potential Profit']}
Average Profit per Deal:   ${metrics['Average Profit per Deal']}
Average Profit Margin:     ${metrics['Average Profit Margin']}
Best Deal Profit:          ${metrics['Best Deal Profit']}

⚠️ RISK ANALYSIS
─────────────────────────────────────────
Average Fake Risk Score:   ${metrics['Average Fake Risk Score']}
High Risk Watches:         ${metrics['High Risk Watches']}
Low Risk Watches:          ${metrics['Low Risk Watches']}

🚀 VELOCITY METRICS
─────────────────────────────────────────
Average Velocity Score:    ${metrics['Average Velocity Score']}
Quick Flip Opportunities:  ${metrics['Quick Flip Opportunities']}
Average Days to Sell:      ${metrics['Average Days to Sell']}

📈 ACTIVITY
─────────────────────────────────────────
Watches This Week:         ${metrics['Watches This Week']}
Watches This Month:        ${metrics['Watches This Month']}
Hot Deals This Week:       ${metrics['Hot Deals This Week']}

═══════════════════════════════════════════
Generated: ${new Date().toLocaleString()}
  `;

  return report;
}

/**
 * Show summary report in dialog
 */
function showSummaryReport() {
  const report = createSummaryReport();
  showAlert(report, 'Dashboard Summary Report');
}
