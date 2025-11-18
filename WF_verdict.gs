/**
 * ⚡⌚ Quantum Watch Analyzer Pro – Ultimate Edition 1.0
 * WF_verdict.gs - Final Verdict Generation
 *
 * Builds the comprehensive verdict sheet with deal classification
 */

// ============================================================================
// VERDICT SHEET BUILDER
// ============================================================================

/**
 * Build complete verdict sheet from all analysis data
 */
function buildVerdictSheet() {
  showToast('Building verdict sheet...', 'Verdict', 3);

  try {
    // Get all watches
    const watches = getAllWatches();

    // Clear existing verdict sheet
    const sheet = getOrCreateSheet(SHEET_NAMES.VERDICT);
    sheet.clear();

    // Write headers
    sheet.getRange(1, 1, 1, HEADERS.VERDICT.length).setValues([HEADERS.VERDICT]);

    // Build verdict for each watch
    const verdicts = [];

    watches.forEach(watch => {
      const watchID = watch['Watch ID'];

      try {
        const verdict = buildVerdictForWatch(watchID);
        if (verdict) {
          verdicts.push(verdict);
        }
      } catch (e) {
        logError('buildVerdictSheet', e);
      }
    });

    // Write all verdicts
    if (verdicts.length > 0) {
      sheet.getRange(2, 1, verdicts.length, verdicts[0].length).setValues(verdicts);
    }

    // Apply formatting
    formatVerdictSheet();

    // Sort by deal classification (HOT first)
    sortVerdictSheet();

    showToast(`Verdict sheet built! ${verdicts.length} watches analyzed.`, 'Success', 5);
    logAction('buildVerdictSheet', `Built verdict sheet with ${verdicts.length} watches`, 'SUCCESS');

  } catch (e) {
    logError('buildVerdictSheet', e);
    showAlert('Failed to build verdict sheet: ' + e.toString());
  }
}

/**
 * Rebuild verdict sheet (menu command)
 */
function rebuildVerdictSheet() {
  buildVerdictSheet();
}

/**
 * Build verdict for a single watch
 */
function buildVerdictForWatch(watchID) {
  // Get all required data
  const watch = getWatchByID(watchID);
  const gradingData = getWatchGradingData(watchID);
  const fakeRiskData = getWatchFakeRiskData(watchID);
  const velocityData = getWatchVelocityData(watchID);
  const repairData = getWatchRepairData(watchID);
  const buybackData = getWatchBuybackData(watchID);
  const leadData = getWatchLeadData(watchID);

  // Skip if not all data is available
  if (!watch || !gradingData || !fakeRiskData || !velocityData || !repairData || !buybackData || !leadData) {
    return null;
  }

  // Extract key values
  const askPrice = parseFloat(watch['Ask Price USD']) || 0;
  const grade = gradingData['Grade'];
  const fakeRiskScore = parseFloat(fakeRiskData['Fake Probability Score']) || 0;
  const riskIndicator = fakeRiskData['Risk Indicator'];
  const marketValue = parseFloat(leadData['Estimated Resale']) || 0;
  const repairCost = parseFloat(repairData['Total Repair Cost']) || 0;
  const velocityScore = parseFloat(velocityData['Total Velocity Score']) || 0;
  const velocityTier = velocityData['Velocity Tier'];
  const daysToSell = velocityData['Days to Sell Estimate'];
  const buybackValue = parseFloat(buybackData['Net Buyback Value']) || 0;

  // Calculate MAO and Offer Target
  const maoCalc = calculateMAO(marketValue, repairCost, fakeRiskScore, velocityScore);
  const mao = maoCalc.mao;
  const offerTarget = maoCalc.offerTarget;

  // Calculate potential profit
  const potentialProfit = marketValue - offerTarget - repairCost;
  const profitMargin = offerTarget > 0 ? potentialProfit / offerTarget : 0;

  // Determine deal classification
  const dealClassification = classifyDeal(
    profitMargin,
    potentialProfit,
    fakeRiskScore,
    velocityScore,
    daysToSell
  );

  // Check for hot seller alert
  const hotSellerAlert = (dealClassification === 'HOT' && velocityScore >= 75) ? 'YES' : 'NO';

  // Generate key flags
  const keyFlags = generateKeyFlags(watch, gradingData, fakeRiskData, velocityData);

  // Generate recommended action
  const actionRecommended = generateRecommendedAction(dealClassification, fakeRiskScore, grade);

  // Build verdict row
  return [
    watchID,
    watch['Brand'],
    watch['Model'],
    watch['Reference'],
    watch['Source'],
    askPrice,
    grade,
    fakeRiskScore,
    riskIndicator,
    marketValue,
    repairCost,
    velocityScore,
    velocityTier,
    daysToSell,
    buybackValue,
    mao,
    offerTarget,
    potentialProfit,
    profitMargin,
    dealClassification,
    hotSellerAlert,
    keyFlags,
    actionRecommended,
    new Date()
  ];
}

// ============================================================================
// MAO CALCULATION
// ============================================================================

/**
 * Calculate Maximum Allowable Offer and Offer Target
 */
function calculateMAO(marketValue, repairCost, fakeRiskScore, velocityScore) {
  const settings = getSystemSettings();
  const targetMargin = parseFloat(settings.target_margin) || PROFIT_TARGETS.TARGET_MARGIN;

  // Base MAO calculation
  let baseMao = marketValue - repairCost;

  // Apply profit margin
  let mao = baseMao / (1 + targetMargin);

  // Adjust for fake risk
  if (fakeRiskScore >= 70) {
    mao *= 0.70; // 30% discount for high risk
  } else if (fakeRiskScore >= 40) {
    mao *= 0.85; // 15% discount for moderate risk
  }

  // Adjust for velocity
  if (velocityScore < 50) {
    mao *= 0.90; // 10% discount for slow movers
  } else if (velocityScore >= 80) {
    mao *= 1.05; // 5% premium for hot sellers (can pay more)
  }

  // Offer target (80% of MAO - leave room for negotiation)
  const offerTarget = mao * 0.80;

  return {
    mao: Math.round(mao),
    offerTarget: Math.round(offerTarget)
  };
}

// ============================================================================
// DEAL CLASSIFICATION
// ============================================================================

/**
 * Classify deal as HOT/SOLID/MARGINAL/PASS
 */
function classifyDeal(profitMargin, profitAmount, fakeRiskScore, velocityScore, daysToSell) {
  const settings = getSystemSettings();
  const maxFakeRisk = parseInt(settings.max_fake_risk_score) || 40;

  // Check PASS conditions first
  if (fakeRiskScore > maxFakeRisk) {
    return 'PASS'; // Too risky
  }

  if (profitMargin < PROFIT_TARGETS.MIN_PROFIT_MARGIN) {
    return 'PASS'; // Not enough margin
  }

  if (profitAmount < PROFIT_TARGETS.MIN_PROFIT_AMOUNT) {
    return 'PASS'; // Not enough profit
  }

  // Check HOT conditions
  const hotCriteria = PROFIT_TARGETS.DEAL_CLASSIFICATIONS.HOT;
  if (
    profitMargin >= hotCriteria.minMargin &&
    profitAmount >= hotCriteria.minProfit &&
    daysToSell <= hotCriteria.maxVelocity &&
    fakeRiskScore <= hotCriteria.maxFakeRisk
  ) {
    return 'HOT';
  }

  // Check SOLID conditions
  const solidCriteria = PROFIT_TARGETS.DEAL_CLASSIFICATIONS.SOLID;
  if (
    profitMargin >= solidCriteria.minMargin &&
    profitAmount >= solidCriteria.minProfit &&
    daysToSell <= solidCriteria.maxVelocity &&
    fakeRiskScore <= solidCriteria.maxFakeRisk
  ) {
    return 'SOLID';
  }

  // Check MARGINAL conditions
  const marginalCriteria = PROFIT_TARGETS.DEAL_CLASSIFICATIONS.MARGINAL;
  if (
    profitMargin >= marginalCriteria.minMargin &&
    profitAmount >= marginalCriteria.minProfit &&
    daysToSell <= marginalCriteria.maxVelocity &&
    fakeRiskScore <= marginalCriteria.maxFakeRisk
  ) {
    return 'MARGINAL';
  }

  return 'PASS';
}

// ============================================================================
// KEY FLAGS AND ACTIONS
// ============================================================================

/**
 * Generate key flags summary
 */
function generateKeyFlags(watch, gradingData, fakeRiskData, velocityData) {
  const flags = [];

  // Grade flags
  const grade = gradingData['Grade'];
  if (grade === 'A' || grade === 'A-') {
    flags.push('Premium Grade');
  } else if (grade === 'DOA') {
    flags.push('DOA - Not Running');
  }

  // Fake risk flags
  const fakeScore = parseFloat(fakeRiskData['Fake Probability Score']) || 0;
  if (fakeScore >= 70) {
    flags.push('⚠️ HIGH FAKE RISK');
  } else if (fakeScore >= 40) {
    flags.push('Moderate Fake Risk');
  }

  // Velocity flags
  const velocityScore = parseFloat(velocityData['Total Velocity Score']) || 0;
  if (velocityScore >= 80) {
    flags.push('🔥 Quick Flip');
  } else if (velocityScore < 40) {
    flags.push('Slow Mover');
  }

  // Box/papers flags
  const box = watch['Box'];
  const papers = watch['Papers'];
  if (box === 'Both' && papers === 'Both') {
    flags.push('Full Set');
  } else if (box === 'Neither' && papers === 'Neither') {
    flags.push('Watch Only');
  }

  if (flags.length === 0) {
    return 'Standard Deal';
  }

  return flags.join(' | ');
}

/**
 * Generate recommended action
 */
function generateRecommendedAction(dealClass, fakeRiskScore, grade) {
  if (dealClass === 'PASS') {
    if (fakeRiskScore >= 70) {
      return 'PASS - Too High Fake Risk';
    } else if (grade === 'DOA') {
      return 'PASS - DOA Condition';
    } else {
      return 'PASS - Insufficient Profit';
    }
  }

  if (dealClass === 'HOT') {
    return 'ACT NOW - Make Offer Immediately';
  }

  if (dealClass === 'SOLID') {
    return 'PURSUE - Good Deal, Make Offer';
  }

  if (dealClass === 'MARGINAL') {
    return 'CONSIDER - Lowball Offer Only';
  }

  return 'Review';
}

// ============================================================================
// SORTING
// ============================================================================

/**
 * Sort verdict sheet by deal classification
 */
function sortVerdictSheet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.VERDICT);
  if (!sheet || sheet.getLastRow() <= 1) return;

  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const dealClassCol = headers.indexOf('Deal Classification') + 1;

  if (dealClassCol > 0) {
    const dataRange = sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn());

    // Sort: HOT first, then SOLID, MARGINAL, PASS
    dataRange.sort([
      { column: dealClassCol, ascending: true }
    ]);
  }
}

// ============================================================================
// FILTERING
// ============================================================================

/**
 * Get hot deals from verdict
 */
function getHotDeals() {
  const verdicts = getSheetData(SHEET_NAMES.VERDICT);
  return verdicts.filter(v => v['Deal Classification'] === 'HOT');
}

/**
 * Get solid deals from verdict
 */
function getSolidDeals() {
  const verdicts = getSheetData(SHEET_NAMES.VERDICT);
  return verdicts.filter(v => v['Deal Classification'] === 'SOLID');
}

/**
 * Get deals by minimum profit
 */
function getDealsByMinProfit(minProfit) {
  const verdicts = getSheetData(SHEET_NAMES.VERDICT);
  return verdicts.filter(v => {
    const profit = parseFloat(v['Potential Profit']) || 0;
    return profit >= minProfit;
  });
}

/**
 * Get deals by maximum fake risk
 */
function getDealsByMaxRisk(maxRisk) {
  const verdicts = getSheetData(SHEET_NAMES.VERDICT);
  return verdicts.filter(v => {
    const risk = parseFloat(v['Fake Risk Score']) || 0;
    return risk <= maxRisk;
  });
}

// ============================================================================
// VERDICT REPORTS
// ============================================================================

/**
 * Generate verdict summary report
 */
function generateVerdictSummary() {
  const verdicts = getSheetData(SHEET_NAMES.VERDICT);

  const summary = {
    totalWatches: verdicts.length,
    hotDeals: 0,
    solidDeals: 0,
    marginalDeals: 0,
    passDeals: 0,
    totalPotentialProfit: 0,
    avgProfit: 0,
    avgFakeRisk: 0,
    avgVelocity: 0
  };

  let totalProfit = 0;
  let totalFakeRisk = 0;
  let totalVelocity = 0;

  verdicts.forEach(v => {
    const dealClass = v['Deal Classification'];
    const profit = parseFloat(v['Potential Profit']) || 0;
    const fakeRisk = parseFloat(v['Fake Risk Score']) || 0;
    const velocity = parseFloat(v['Velocity Score']) || 0;

    // Count by classification
    if (dealClass === 'HOT') summary.hotDeals++;
    else if (dealClass === 'SOLID') summary.solidDeals++;
    else if (dealClass === 'MARGINAL') summary.marginalDeals++;
    else summary.passDeals++;

    // Accumulate totals
    totalProfit += profit;
    totalFakeRisk += fakeRisk;
    totalVelocity += velocity;
  });

  if (verdicts.length > 0) {
    summary.totalPotentialProfit = totalProfit;
    summary.avgProfit = totalProfit / verdicts.length;
    summary.avgFakeRisk = totalFakeRisk / verdicts.length;
    summary.avgVelocity = totalVelocity / verdicts.length;
  }

  return summary;
}

/**
 * Export hot deals to separate sheet
 */
function exportHotDeals() {
  const hotDeals = getHotDeals();

  if (hotDeals.length === 0) {
    showAlert('No hot deals found!');
    return;
  }

  // Create or get Hot Deals sheet
  const sheet = getOrCreateSheet('HOT_DEALS_EXPORT');
  sheet.clear();

  // Write headers
  sheet.getRange(1, 1, 1, HEADERS.VERDICT.length).setValues([HEADERS.VERDICT]);

  // Write hot deals
  const rows = hotDeals.map(deal => {
    return HEADERS.VERDICT.map(header => deal[header]);
  });

  sheet.getRange(2, 1, rows.length, rows[0].length).setValues(rows);

  // Format
  formatHeaders(sheet, HEADERS.VERDICT.length);
  applyDealColors(sheet, 20, 2, rows.length);

  showToast(`Exported ${hotDeals.length} hot deals!`, 'Export Complete', 5);
}

// ============================================================================
// NOTIFICATION
// ============================================================================

/**
 * Send notifications for new hot deals
 */
function notifyHotDeals() {
  const hotDeals = getHotDeals();

  if (hotDeals.length === 0) {
    return;
  }

  hotDeals.forEach(deal => {
    const watchData = {
      watchID: deal['Watch ID'],
      brand: deal['Brand'],
      model: deal['Model'],
      reference: deal['Reference'],
      askPrice: deal['Ask Price USD'],
      offerTarget: deal['Offer Target'],
      potentialProfit: deal['Potential Profit'],
      profitMargin: deal['Profit Margin %'],
      grade: deal['Grade'],
      fakeRiskScore: deal['Fake Risk Score'],
      velocityScore: deal['Velocity Score'],
      daysToSell: deal['Days to Sell'],
      dealClassification: deal['Deal Classification']
    };

    sendHotDealNotification(watchData);
  });

  logAction('notifyHotDeals', `Sent notifications for ${hotDeals.length} hot deals`, 'SUCCESS');
}
