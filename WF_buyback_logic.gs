/**
 * ⚡⌚ Quantum Watch Analyzer Pro – Ultimate Edition 1.0
 * WF_buyback_logic.gs - Buyback Partner Matching
 *
 * Matches watches to buyback partners and calculates buyback values
 */

// ============================================================================
// MAIN BUYBACK MATCHING FUNCTION
// ============================================================================

/**
 * Match watch to best buyback partner and calculate value
 */
function matchBuyback(watchID) {
  try {
    // Get watch data
    const watch = getWatchByID(watchID);
    if (!watch) {
      logError('matchBuyback', new Error('Watch not found: ' + watchID));
      return null;
    }

    // Get grading data
    const gradingData = getWatchGradingData(watchID);
    if (!gradingData) {
      logError('matchBuyback', new Error('Grading data not found: ' + watchID));
      return null;
    }

    const grade = gradingData['Grade'];

    // DOA watches are declined by all buyback partners
    if (grade === 'DOA') {
      const buybackRecord = createDOABuybackRecord(watchID, watch);
      writeBuybackRecord(buybackRecord);
      return buybackRecord;
    }

    // Calculate market value estimate (this will be refined in analysis.gs)
    const marketValue = estimateMarketValue(watch);

    // Find best buyback partner
    const bestBuyback = findBestBuybackPartner(watch, marketValue);

    // Calculate deductions
    const deductions = calculateBuybackDeductions(watch, gradingData);

    // Calculate net buyback value
    const netBuybackValue = Math.max(0, bestBuyback.baseValue - deductions.total);

    // Create buyback record
    const buybackRecord = {
      watchID: watchID,
      brand: watch['Brand'],
      model: watch['Model'],
      reference: watch['Reference'],
      grade: grade,
      baseBuybackValue: bestBuyback.baseValue,
      crystalDeduction: deductions.crystal,
      bandWearDeduction: deductions.bandWear,
      aftermarketDeduction: deductions.aftermarket,
      noBoxDeduction: deductions.noBox,
      noPapersDeduction: deductions.noPapers,
      movementIssuesDeduction: deductions.movementIssues,
      totalDeductions: deductions.total,
      netBuybackValue: netBuybackValue,
      buybackPartner: bestBuyback.partner,
      buybackConfidence: bestBuyback.confidence,
      notes: bestBuyback.notes
    };

    // Write to Buyback Matching sheet
    writeBuybackRecord(buybackRecord);

    logAction('matchBuyback', `Matched ${watchID} to ${bestBuyback.partner} at $${netBuybackValue}`, 'SUCCESS');
    return buybackRecord;

  } catch (e) {
    logError('matchBuyback', e);
    return null;
  }
}

// ============================================================================
// MARKET VALUE ESTIMATION
// ============================================================================

/**
 * Estimate market value for buyback calculation
 * This is a simplified version - full market comps are in analysis.gs
 */
function estimateMarketValue(watch) {
  const askPrice = parseFloat(watch['Ask Price USD']) || 0;

  // Use ask price as baseline
  // In real implementation, this would pull from market comp data
  return askPrice;
}

// ============================================================================
// BUYBACK PARTNER MATCHING
// ============================================================================

/**
 * Find the best buyback partner for a watch
 */
function findBestBuybackPartner(watch, marketValue) {
  const brand = watch['Brand'];
  const partners = BUYBACK.PARTNERS;

  let bestPartner = null;
  let bestValue = 0;
  let bestNotes = '';

  // Evaluate each partner
  Object.keys(partners).forEach(partnerName => {
    const partner = partners[partnerName];

    // Get brand multiplier
    const multiplier = partner.brandMultipliers[brand] || partner.brandMultipliers['default'];

    // Calculate base buyback value
    const baseValue = marketValue * multiplier;

    if (baseValue > bestValue) {
      bestValue = baseValue;
      bestPartner = partnerName;
      bestNotes = `${partnerName} offers ${(multiplier * 100).toFixed(0)}% of market value for ${brand}`;
    }
  });

  // Calculate confidence based on brand recognition
  let confidence = 'Medium';
  if (['Rolex', 'Omega', 'Patek Philippe', 'Audemars Piguet'].includes(brand)) {
    confidence = 'High';
  } else if (!brand || brand === '') {
    confidence = 'Low';
  }

  return {
    partner: bestPartner || 'Generic Buyer',
    baseValue: bestValue,
    confidence: confidence,
    notes: bestNotes || 'Default buyback estimate'
  };
}

// ============================================================================
// DEDUCTION CALCULATIONS
// ============================================================================

/**
 * Calculate all deductions from base buyback value
 */
function calculateBuybackDeductions(watch, gradingData) {
  const deductions = {
    crystal: 0,
    bandWear: 0,
    aftermarket: 0,
    noBox: 0,
    noPapers: 0,
    movementIssues: 0,
    total: 0
  };

  // Crystal deduction
  if (gradingData['Crystal Points'] < 60) {
    deductions.crystal = BUYBACK.DEDUCTIONS.scratchedCrystal;
  }

  // Band wear deduction
  if (gradingData['Bracelet Points'] < 50) {
    deductions.bandWear = BUYBACK.DEDUCTIONS.heavyBandWear;
  }

  // Aftermarket parts detection (simplified)
  const description = (watch['Description'] || '').toLowerCase();
  if (description.includes('aftermarket') || description.includes('replacement')) {
    deductions.aftermarket = BUYBACK.DEDUCTIONS.aftermarketParts;
  }

  // Box/Papers deductions
  const box = watch['Box'] || '';
  const papers = watch['Papers'] || '';

  if (box !== 'Both' && box !== 'Box Only') {
    deductions.noBox = BUYBACK.DEDUCTIONS.noBox;
  }

  if (papers !== 'Both' && papers !== 'Papers Only') {
    deductions.noPapers = BUYBACK.DEDUCTIONS.noPapers;
  }

  // Movement issues deduction
  if (gradingData['Movement Points'] < 40) {
    deductions.movementIssues = BUYBACK.DEDUCTIONS.movementIssues;
  }

  // Calculate total
  deductions.total =
    deductions.crystal +
    deductions.bandWear +
    deductions.aftermarket +
    deductions.noBox +
    deductions.noPapers +
    deductions.movementIssues;

  return deductions;
}

// ============================================================================
// DOA HANDLING
// ============================================================================

/**
 * Create buyback record for DOA watches
 */
function createDOABuybackRecord(watchID, watch) {
  return {
    watchID: watchID,
    brand: watch['Brand'],
    model: watch['Model'],
    reference: watch['Reference'],
    grade: 'DOA',
    baseBuybackValue: 0,
    crystalDeduction: 0,
    bandWearDeduction: 0,
    aftermarketDeduction: 0,
    noBoxDeduction: 0,
    noPapersDeduction: 0,
    movementIssuesDeduction: 0,
    totalDeductions: 0,
    netBuybackValue: 0,
    buybackPartner: 'DECLINED',
    buybackConfidence: 'N/A',
    notes: 'DOA watches are declined by all buyback partners'
  };
}

// ============================================================================
// DATA ACCESS HELPERS
// ============================================================================

/**
 * Get buyback data for a watch
 */
function getWatchBuybackData(watchID) {
  const data = getSheetData(SHEET_NAMES.BUYBACK_MATCHING);
  return data.find(row => row['Watch ID'] === watchID);
}

// ============================================================================
// WRITE FUNCTIONS
// ============================================================================

/**
 * Write buyback record to sheet
 */
function writeBuybackRecord(record) {
  const sheet = getOrCreateSheet(SHEET_NAMES.BUYBACK_MATCHING);

  const row = [
    record.watchID,
    record.brand,
    record.model,
    record.reference,
    record.grade,
    record.baseBuybackValue,
    record.crystalDeduction,
    record.bandWearDeduction,
    record.aftermarketDeduction,
    record.noBoxDeduction,
    record.noPapersDeduction,
    record.movementIssuesDeduction,
    record.totalDeductions,
    record.netBuybackValue,
    record.buybackPartner,
    record.buybackConfidence,
    record.notes
  ];

  sheet.appendRow(row);
}

// ============================================================================
// BATCH PROCESSING
// ============================================================================

/**
 * Match all unmatched watches to buyback partners
 */
function matchAllBuybacks() {
  showToast('Matching watches to buyback partners...', 'Buyback', 3);

  const watches = getAllWatches();
  let matched = 0;

  watches.forEach(watch => {
    const watchID = watch['Watch ID'];

    // Check if already matched
    if (getWatchBuybackData(watchID)) {
      return; // Skip already matched
    }

    try {
      matchBuyback(watchID);
      matched++;
    } catch (e) {
      logError('matchAllBuybacks', e);
    }
  });

  showToast(`Buyback matching complete! Matched ${matched} watches.`, 'Success', 5);
  logAction('matchAllBuybacks', `Matched ${matched} watches to buyback partners`, 'SUCCESS');
}

// ============================================================================
// BUYBACK SIMULATION
// ============================================================================

/**
 * Simulate different buyback scenarios
 */
function simulateBuybackScenarios(watchID) {
  const watch = getWatchByID(watchID);
  if (!watch) return null;

  const marketValue = estimateMarketValue(watch);
  const partners = BUYBACK.PARTNERS;
  const scenarios = [];

  Object.keys(partners).forEach(partnerName => {
    const partner = partners[partnerName];
    const brand = watch['Brand'];
    const multiplier = partner.brandMultipliers[brand] || partner.brandMultipliers['default'];
    const baseValue = marketValue * multiplier;

    scenarios.push({
      partner: partnerName,
      baseValue: baseValue,
      multiplier: multiplier,
      percentage: (multiplier * 100).toFixed(1) + '%'
    });
  });

  // Sort by best value
  scenarios.sort((a, b) => b.baseValue - a.baseValue);

  return scenarios;
}

// ============================================================================
// BUYBACK COMPARISON REPORT
// ============================================================================

/**
 * Generate buyback comparison report
 */
function generateBuybackReport() {
  const data = getSheetData(SHEET_NAMES.BUYBACK_MATCHING);

  const report = {
    totalWatches: data.length,
    byPartner: {},
    totalBuybackValue: 0,
    averageBuybackValue: 0,
    declinedCount: 0
  };

  data.forEach(row => {
    const partner = row['Buyback Partner'];
    const value = parseFloat(row['Net Buyback Value']) || 0;

    if (partner === 'DECLINED') {
      report.declinedCount++;
    } else {
      if (!report.byPartner[partner]) {
        report.byPartner[partner] = {
          count: 0,
          totalValue: 0
        };
      }

      report.byPartner[partner].count++;
      report.byPartner[partner].totalValue += value;
      report.totalBuybackValue += value;
    }
  });

  if (data.length > 0) {
    report.averageBuybackValue = report.totalBuybackValue / (data.length - report.declinedCount);
  }

  return report;
}
