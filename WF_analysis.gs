/**
 * ⚡⌚ Quantum Watch Analyzer Pro – Ultimate Edition 1.0
 * WF_analysis.gs - Advanced Analysis
 *
 * Handles fake risk analysis, market velocity, and repair costs
 */

// ============================================================================
// FAKE RISK ANALYSIS
// ============================================================================

/**
 * Analyze fake/counterfeit risk for a watch
 */
function analyzeFakeRisk(watchID) {
  try {
    const watch = getWatchByID(watchID);
    if (!watch) {
      logError('analyzeFakeRisk', new Error('Watch not found: ' + watchID));
      return null;
    }

    // Calculate risk points for each factor
    const riskPoints = {
      priceTooLow: calculatePriceTooLowRisk(watch),
      referenceMismatch: calculateReferenceMismatchRisk(watch),
      dialIssues: calculateDialIssuesRisk(watch),
      sellerReputation: calculateSellerReputationRisk(watch),
      missingPhotos: calculateMissingPhotosRisk(watch),
      descriptionIssues: calculateDescriptionIssuesRisk(watch),
      watermarkTriggers: calculateWatermarkTriggersRisk(watch)
    };

    // Calculate weighted fake probability score
    const fakeScore = (
      riskPoints.priceTooLow * FAKE_RISK.WEIGHTS.priceTooLow +
      riskPoints.referenceMismatch * FAKE_RISK.WEIGHTS.referenceMismatch +
      riskPoints.dialIssues * FAKE_RISK.WEIGHTS.dialIssues +
      riskPoints.sellerReputation * FAKE_RISK.WEIGHTS.sellerReputation +
      riskPoints.missingPhotos * FAKE_RISK.WEIGHTS.missingPhotos +
      riskPoints.descriptionIssues * FAKE_RISK.WEIGHTS.descriptionIssues +
      riskPoints.watermarkTriggers * FAKE_RISK.WEIGHTS.watermarkTriggers
    ) / 100;

    // Determine risk indicator
    const riskIndicator = determineRiskIndicator(fakeScore);

    // Generate risk flags
    const riskFlags = generateRiskFlags(riskPoints, watch);

    // Create fake risk record
    const fakeRiskRecord = {
      watchID: watchID,
      brand: watch['Brand'],
      model: watch['Model'],
      reference: watch['Reference'],
      askPriceUSD: watch['Ask Price USD'],
      priceTooLowFlag: riskPoints.priceTooLow > 50 ? 'YES' : 'NO',
      referenceMismatchFlag: riskPoints.referenceMismatch > 50 ? 'YES' : 'NO',
      dialIssuesFlag: riskPoints.dialIssues > 50 ? 'YES' : 'NO',
      sellerReputationFlag: riskPoints.sellerReputation > 50 ? 'YES' : 'NO',
      missingPhotosFlag: riskPoints.missingPhotos > 50 ? 'YES' : 'NO',
      descriptionIssuesFlag: riskPoints.descriptionIssues > 50 ? 'YES' : 'NO',
      watermarkTriggers: riskPoints.watermarkTriggers,
      totalRiskPoints: Object.values(riskPoints).reduce((a, b) => a + b, 0),
      fakeProbabilityScore: Math.round(fakeScore),
      riskIndicator: riskIndicator,
      riskFlags: riskFlags,
      analysisNotes: generateFakeRiskNotes(riskPoints, fakeScore)
    };

    // Write to Fake Risk Engine sheet
    writeFakeRiskRecord(fakeRiskRecord);

    logAction('analyzeFakeRisk', `Analyzed ${watchID} - Fake Risk: ${Math.round(fakeScore)}`, 'SUCCESS');
    return fakeRiskRecord;

  } catch (e) {
    logError('analyzeFakeRisk', e);
    return null;
  }
}

/**
 * Calculate price-too-low risk (0-100)
 */
function calculatePriceTooLowRisk(watch) {
  const askPrice = parseFloat(watch['Ask Price USD']) || 0;
  const brand = watch['Brand'];

  // Estimate typical market price (simplified - in real system would use comps)
  const typicalPrice = estimateTypicalPrice(brand, watch['Model']);

  if (typicalPrice === 0) return 0; // Can't calculate without market data

  const discountPercent = 1 - (askPrice / typicalPrice);

  if (discountPercent >= FAKE_RISK.TRIGGERS.PRICE_DISCOUNT_THRESHOLD) {
    return 100; // Extremely suspicious
  } else if (discountPercent >= 0.35) {
    return 70; // Very suspicious
  } else if (discountPercent >= 0.20) {
    return 40; // Somewhat suspicious
  }

  return 0; // Price is reasonable
}

/**
 * Calculate reference mismatch risk (0-100)
 */
function calculateReferenceMismatchRisk(watch) {
  const reference = watch['Reference'] || '';
  const description = watch['Description'] || '';
  const model = watch['Model'] || '';

  // Check if reference format looks suspicious
  if (reference && reference.length > 0) {
    // Very basic validation - real system would have brand-specific rules
    if (reference.includes('?') || reference.includes('unknown')) {
      return 60;
    }
  }

  // Check for mismatch between stated ref and description
  if (reference && description.toLowerCase().includes('reference')) {
    const descLower = description.toLowerCase();
    if (!descLower.includes(reference.toLowerCase())) {
      return 70; // Reference in description doesn't match
    }
  }

  return 0;
}

/**
 * Calculate dial issues risk (0-100)
 */
function calculateDialIssuesRisk(watch) {
  const description = (watch['Description'] || '').toLowerCase();

  // Check for suspicious dial-related keywords
  const dialIssueKeywords = [
    'reprinted dial', 'restored dial', 'refinished dial',
    'aftermarket dial', 'wrong hands', 'incorrect markers'
  ];

  if (containsAnyKeyword(description, dialIssueKeywords)) {
    return 80;
  }

  return 0;
}

/**
 * Calculate seller reputation risk (0-100)
 */
function calculateSellerReputationRisk(watch) {
  const sellerRating = parseFloat(watch['Seller Rating']) || 0;

  if (sellerRating === 0) {
    return 50; // Unknown seller = moderate risk
  }

  if (sellerRating < FAKE_RISK.TRIGGERS.SELLER_RATING_MIN) {
    return 80; // Poor reputation
  }

  if (sellerRating >= 4.5) {
    return 0; // Excellent reputation
  }

  return 20; // Decent reputation but not excellent
}

/**
 * Calculate missing photos risk (0-100)
 */
function calculateMissingPhotosRisk(watch) {
  const photoCount = parseInt(watch['Photo Count']) || 0;

  if (photoCount < FAKE_RISK.TRIGGERS.MIN_PHOTOS) {
    return 70; // Very few photos = high risk
  }

  if (photoCount < 6) {
    return 40; // Moderate photo count
  }

  return 0; // Good photo coverage
}

/**
 * Calculate description issues risk (0-100)
 */
function calculateDescriptionIssuesRisk(watch) {
  const description = watch['Description'] || '';

  if (description.length < 50) {
    return 60; // Very sparse description
  }

  // Check for suspicious keywords
  if (containsAnyKeyword(description, FAKE_RISK.TRIGGERS.SUSPICIOUS_KEYWORDS)) {
    return 100; // Contains known fake keywords
  }

  // Check for poor grammar/translation (simplified check)
  const poorQualityIndicators = ['!!!', 'best quality', 'AAA', '1:1', 'super clone'];
  if (containsAnyKeyword(description, poorQualityIndicators)) {
    return 90;
  }

  return 0;
}

/**
 * Calculate watermark triggers (0-100)
 */
function calculateWatermarkTriggersRisk(watch) {
  const description = (watch['Description'] || '').toLowerCase();

  // Check for mentions of stock photos or watermarks
  const watermarkKeywords = ['stock photo', 'watermark', 'sample image', 'not actual watch'];

  if (containsAnyKeyword(description, watermarkKeywords)) {
    return 50; // Using stock photos is suspicious
  }

  return 0;
}

/**
 * Determine risk indicator (RED/YELLOW/GREEN)
 */
function determineRiskIndicator(fakeScore) {
  if (fakeScore >= FAKE_RISK.THRESHOLDS.HIGH) return 'RED';
  if (fakeScore >= FAKE_RISK.THRESHOLDS.MEDIUM) return 'YELLOW';
  return 'GREEN';
}

/**
 * Generate risk flags summary
 */
function generateRiskFlags(riskPoints, watch) {
  const flags = [];

  if (riskPoints.priceTooLow > 50) flags.push('Price Too Low');
  if (riskPoints.referenceMismatch > 50) flags.push('Reference Issues');
  if (riskPoints.dialIssues > 50) flags.push('Dial Concerns');
  if (riskPoints.sellerReputation > 50) flags.push('Seller Risk');
  if (riskPoints.missingPhotos > 50) flags.push('Few Photos');
  if (riskPoints.descriptionIssues > 50) flags.push('Description Issues');

  if (flags.length === 0) {
    return 'None';
  }

  return flags.join(', ');
}

/**
 * Generate fake risk analysis notes
 */
function generateFakeRiskNotes(riskPoints, fakeScore) {
  if (fakeScore < 30) {
    return 'Low risk - appears authentic with no major red flags';
  } else if (fakeScore < 50) {
    return 'Moderate risk - some concerns but could be legitimate. Verify carefully.';
  } else if (fakeScore < 70) {
    return 'High risk - multiple red flags present. Requires expert authentication.';
  } else {
    return 'EXTREME RISK - Very high probability of counterfeit. Avoid unless authenticated.';
  }
}

/**
 * Estimate typical price (simplified - would use market comps in real system)
 */
function estimateTypicalPrice(brand, model) {
  // This is a very simplified placeholder
  // Real system would query market comp data

  const priceRanges = {
    'Rolex': 8000,
    'Omega': 4000,
    'Tudor': 3000,
    'Cartier': 5000,
    'TAG Heuer': 2500,
    'Seiko': 500
  };

  return priceRanges[brand] || 2000;
}

// ============================================================================
// MARKET VELOCITY ANALYSIS
// ============================================================================

/**
 * Analyze market velocity for a watch
 */
function analyzeMarketVelocity(watchID) {
  try {
    const watch = getWatchByID(watchID);
    if (!watch) {
      logError('analyzeMarketVelocity', new Error('Watch not found: ' + watchID));
      return null;
    }

    const brand = watch['Brand'];
    const askPrice = parseFloat(watch['Ask Price USD']) || 0;

    // Calculate velocity factors
    const brandVelocity = calculateBrandVelocityScore(brand);
    const modelLiquidity = calculateModelLiquidityScore(watch);
    const priceRangeLiquidity = calculatePriceRangeLiquidityScore(askPrice);
    const seasonalFactor = calculateSeasonalFactor();

    // Calculate total velocity score
    const totalVelocity = Math.round(
      (brandVelocity * 0.40) +
      (modelLiquidity * 0.30) +
      (priceRangeLiquidity * 0.25) +
      (seasonalFactor * 0.05)
    );

    // Determine velocity tier
    const velocityTier = determineVelocityTier(totalVelocity);

    // Estimate days to sell
    const daysToSell = estimateDaysToSell(totalVelocity);

    // Calculate exit risk
    const exitRisk = calculateExitRisk(totalVelocity);

    // Create velocity record
    const velocityRecord = {
      watchID: watchID,
      brand: brand,
      model: watch['Model'],
      reference: watch['Reference'],
      priceRange: getPriceRangeCategory(askPrice),
      brandVelocityScore: brandVelocity,
      modelLiquidityScore: modelLiquidity,
      priceRangeLiquidity: priceRangeLiquidity,
      seasonalFactor: seasonalFactor,
      totalVelocityScore: totalVelocity,
      velocityTier: velocityTier,
      daysToSellEstimate: daysToSell,
      exitRiskLevel: exitRisk,
      notes: generateVelocityNotes(totalVelocity, velocityTier)
    };

    // Write to Market Velocity sheet
    writeVelocityRecord(velocityRecord);

    logAction('analyzeMarketVelocity', `Analyzed ${watchID} - Velocity: ${totalVelocity}`, 'SUCCESS');
    return velocityRecord;

  } catch (e) {
    logError('analyzeMarketVelocity', e);
    return null;
  }
}

/**
 * Calculate brand velocity score (0-100)
 */
function calculateBrandVelocityScore(brand) {
  const multiplier = VELOCITY.BRAND_MULTIPLIERS[brand] || VELOCITY.BRAND_MULTIPLIERS['default'];
  return Math.round(multiplier * 70); // Base score of 70, adjusted by multiplier
}

/**
 * Calculate model liquidity score (0-100)
 */
function calculateModelLiquidityScore(watch) {
  const model = (watch['Model'] || '').toLowerCase();

  // Popular model keywords
  const hotModels = ['submariner', 'speedmaster', 'datejust', 'seamaster', 'daytona', 'santos'];

  if (containsAnyKeyword(model, hotModels)) {
    return 90; // Very popular model
  }

  return 65; // Average model popularity
}

/**
 * Calculate price range liquidity score (0-100)
 */
function calculatePriceRangeLiquidityScore(price) {
  if (price < 500) return VELOCITY.PRICE_RANGE_VELOCITY.under_500;
  if (price < 1000) return VELOCITY.PRICE_RANGE_VELOCITY['500_1000'];
  if (price < 2500) return VELOCITY.PRICE_RANGE_VELOCITY['1000_2500'];
  if (price < 5000) return VELOCITY.PRICE_RANGE_VELOCITY['2500_5000'];
  if (price < 10000) return VELOCITY.PRICE_RANGE_VELOCITY['5000_10000'];
  if (price < 25000) return VELOCITY.PRICE_RANGE_VELOCITY['10000_25000'];
  return VELOCITY.PRICE_RANGE_VELOCITY.over_25000;
}

/**
 * Calculate seasonal factor (0-100)
 */
function calculateSeasonalFactor() {
  const month = new Date().getMonth(); // 0-11

  // Watches sell better in Q4 (holiday season) and Q1
  if (month >= 10 || month <= 1) {
    return 95; // Peak season
  } else if (month >= 2 && month <= 4) {
    return 85; // Spring season
  } else {
    return 75; // Summer slowdown
  }
}

/**
 * Determine velocity tier
 */
function determineVelocityTier(velocityScore) {
  if (velocityScore >= VELOCITY.TIERS.A) return 'A';
  if (velocityScore >= VELOCITY.TIERS.B) return 'B';
  if (velocityScore >= VELOCITY.TIERS.C) return 'C';
  return 'D';
}

/**
 * Estimate days to sell
 */
function estimateDaysToSell(velocityScore) {
  if (velocityScore >= 80) return 15;
  if (velocityScore >= 70) return 30;
  if (velocityScore >= 60) return 45;
  if (velocityScore >= 50) return 60;
  if (velocityScore >= 40) return 90;
  return 120;
}

/**
 * Calculate exit risk level
 */
function calculateExitRisk(velocityScore) {
  if (velocityScore >= 70) return 'Low';
  if (velocityScore >= 50) return 'Medium';
  return 'High';
}

/**
 * Get price range category
 */
function getPriceRangeCategory(price) {
  if (price < 500) return 'Under $500';
  if (price < 1000) return '$500-$1K';
  if (price < 2500) return '$1K-$2.5K';
  if (price < 5000) return '$2.5K-$5K';
  if (price < 10000) return '$5K-$10K';
  if (price < 25000) return '$10K-$25K';
  return 'Over $25K';
}

/**
 * Generate velocity notes
 */
function generateVelocityNotes(velocityScore, tier) {
  if (tier === 'A') {
    return 'Hot seller - expect quick turnover';
  } else if (tier === 'B') {
    return 'Good liquidity - should sell within reasonable timeframe';
  } else if (tier === 'C') {
    return 'Moderate liquidity - may take time to find buyer';
  } else {
    return 'Slow mover - consider pricing strategy carefully';
  }
}

// ============================================================================
// REPAIR COST CALCULATION
// ============================================================================

/**
 * Calculate estimated repair costs for a watch
 */
function calculateRepairCosts(watchID) {
  try {
    const watch = getWatchByID(watchID);
    if (!watch) return null;

    const gradingData = getWatchGradingData(watchID);
    if (!gradingData) return null;

    const movementType = watch['Movement Type'] || 'automatic_basic';

    let costs = {
      crystal: 0,
      crown: 0,
      bezel: 0,
      fullService: 0,
      band: 0,
      battery: 0,
      pressureTest: 0,
      other: 0
    };

    // Crystal replacement if needed
    if (gradingData['Crystal Points'] < 60) {
      costs.crystal = REPAIR_COSTS.CRYSTAL.sapphire;
    }

    // Crown replacement if mentioned
    const desc = (watch['Description'] || '').toLowerCase();
    if (desc.includes('crown') && desc.includes('issue')) {
      costs.crown = REPAIR_COSTS.CROWN.screw_down;
    }

    // Bezel repair if needed
    if (gradingData['Bezel Points'] < 60) {
      costs.bezel = REPAIR_COSTS.BEZEL.polish;
    }

    // Service cost based on movement
    if (gradingData['Service Points'] < 60) {
      const movType = movementType.toLowerCase();
      if (movType.includes('quartz')) {
        costs.fullService = REPAIR_COSTS.SERVICE.quartz;
      } else if (movType.includes('chronograph')) {
        costs.fullService = REPAIR_COSTS.SERVICE.chronograph;
      } else {
        costs.fullService = REPAIR_COSTS.SERVICE.automatic_basic;
      }
    }

    // Band replacement if needed
    if (gradingData['Bracelet Points'] < 50) {
      costs.band = REPAIR_COSTS.BAND.steel_aftermarket;
    }

    // Battery for quartz
    if (movementType.toLowerCase().includes('quartz')) {
      costs.battery = REPAIR_COSTS.BATTERY;
    }

    // Pressure testing
    costs.pressureTest = REPAIR_COSTS.PRESSURE_TEST;

    const totalCost = Object.values(costs).reduce((a, b) => a + b, 0);

    const repairRecord = {
      watchID: watchID,
      brand: watch['Brand'],
      model: watch['Model'],
      movementType: movementType,
      crystalReplacementCost: costs.crystal,
      crownReplacementCost: costs.crown,
      bezelRepairCost: costs.bezel,
      fullServiceCost: costs.fullService,
      bandReplacementCost: costs.band,
      batteryCost: costs.battery,
      pressureTestingCost: costs.pressureTest,
      otherRepairsCost: costs.other,
      totalRepairCost: totalCost,
      repairNotes: generateRepairNotes(costs)
    };

    writeRepairCostRecord(repairRecord);

    return repairRecord;

  } catch (e) {
    logError('calculateRepairCosts', e);
    return null;
  }
}

/**
 * Generate repair notes
 */
function generateRepairNotes(costs) {
  const notes = [];

  if (costs.crystal > 0) notes.push('Crystal replacement needed');
  if (costs.fullService > 0) notes.push('Service recommended');
  if (costs.band > 0) notes.push('Band replacement suggested');
  if (costs.bezel > 0) notes.push('Bezel polish/repair');

  if (notes.length === 0) {
    return 'Minimal repairs needed';
  }

  return notes.join('; ');
}

// ============================================================================
// LEAD SCORING
// ============================================================================

/**
 * Score watch as a lead
 */
function scoreAsLead(watchID) {
  try {
    const watch = getWatchByID(watchID);
    const gradingData = getWatchGradingData(watchID);
    const fakeRiskData = getWatchFakeRiskData(watchID);
    const velocityData = getWatchVelocityData(watchID);
    const repairData = getWatchRepairData(watchID);
    const buybackData = getWatchBuybackData(watchID);

    if (!watch || !gradingData || !fakeRiskData || !velocityData || !repairData || !buybackData) {
      return null;
    }

    const askPrice = parseFloat(watch['Ask Price USD']) || 0;
    const estimatedResale = estimateResaleValue(watch, gradingData);
    const repairCost = parseFloat(repairData['Total Repair Cost']) || 0;
    const fakeRiskScore = parseFloat(fakeRiskData['Fake Probability Score']) || 0;
    const velocityScore = parseFloat(velocityData['Total Velocity Score']) || 0;
    const grade = gradingData['Grade'];

    const profitPotential = estimatedResale - askPrice - repairCost;
    const profitMargin = askPrice > 0 ? profitPotential / askPrice : 0;
    const buybackFallback = parseFloat(buybackData['Net Buyback Value']) || 0;

    // Calculate lead score (0-100)
    let leadScore = 50; // Base score

    // Profit factors
    if (profitMargin >= 0.50) leadScore += 25;
    else if (profitMargin >= 0.35) leadScore += 15;
    else if (profitMargin >= 0.20) leadScore += 5;
    else leadScore -= 10;

    // Velocity bonus
    if (velocityScore >= 80) leadScore += 15;
    else if (velocityScore >= 60) leadScore += 10;
    else if (velocityScore < 40) leadScore -= 10;

    // Risk penalty
    if (fakeRiskScore >= 70) leadScore -= 30;
    else if (fakeRiskScore >= 40) leadScore -= 15;

    // Grade bonus
    if (grade === 'A' || grade === 'A-') leadScore += 10;
    else if (grade === 'DOA') leadScore -= 20;

    leadScore = Math.max(0, Math.min(100, leadScore));

    const leadTier = determineLeadTier(leadScore);
    const hotSeller = (leadTier === 'HOT' && velocityScore >= 75);

    const leadRecord = {
      watchID: watchID,
      brand: watch['Brand'],
      model: watch['Model'],
      askPriceUSD: askPrice,
      estimatedResale: estimatedResale,
      repairCost: repairCost,
      fakeRiskScore: fakeRiskScore,
      velocityScore: velocityScore,
      grade: grade,
      profitPotential: profitPotential,
      profitMarginPercent: profitMargin,
      buybackFallback: buybackFallback,
      totalLeadScore: leadScore,
      leadTier: leadTier,
      hotSellerAlert: hotSeller ? 'YES' : 'NO'
    };

    writeLeadScoringRecord(leadRecord);

    return leadRecord;

  } catch (e) {
    logError('scoreAsLead', e);
    return null;
  }
}

function determineLeadTier(score) {
  if (score >= 80) return 'HOT';
  if (score >= 60) return 'SOLID';
  if (score >= 40) return 'MARGINAL';
  return 'PASS';
}

function estimateResaleValue(watch, gradingData) {
  const askPrice = parseFloat(watch['Ask Price USD']) || 0;
  const grade = gradingData['Grade'];

  // Simple markup based on grade
  const gradeMultipliers = {
    'A': 1.5,
    'A-': 1.45,
    'B+': 1.40,
    'B': 1.35,
    'C': 1.25,
    'D': 1.15,
    'DOA': 1.0
  };

  return askPrice * (gradeMultipliers[grade] || 1.3);
}

// ============================================================================
// DATA ACCESS HELPERS
// ============================================================================

function getWatchFakeRiskData(watchID) {
  const data = getSheetData(SHEET_NAMES.FAKE_RISK_ENGINE);
  return data.find(row => row['Watch ID'] === watchID);
}

function getWatchVelocityData(watchID) {
  const data = getSheetData(SHEET_NAMES.MARKET_VELOCITY);
  return data.find(row => row['Watch ID'] === watchID);
}

function getWatchRepairData(watchID) {
  const data = getSheetData(SHEET_NAMES.REPAIR_COST_ENGINE);
  return data.find(row => row['Watch ID'] === watchID);
}

function getWatchLeadData(watchID) {
  const data = getSheetData(SHEET_NAMES.LEAD_SCORING);
  return data.find(row => row['Watch ID'] === watchID);
}

// ============================================================================
// WRITE FUNCTIONS
// ============================================================================

function writeFakeRiskRecord(record) {
  const sheet = getOrCreateSheet(SHEET_NAMES.FAKE_RISK_ENGINE);
  const row = [
    record.watchID, record.brand, record.model, record.reference, record.askPriceUSD,
    record.priceTooLowFlag, record.referenceMismatchFlag, record.dialIssuesFlag,
    record.sellerReputationFlag, record.missingPhotosFlag, record.descriptionIssuesFlag,
    record.watermarkTriggers, record.totalRiskPoints, record.fakeProbabilityScore,
    record.riskIndicator, record.riskFlags, record.analysisNotes
  ];
  sheet.appendRow(row);
}

function writeVelocityRecord(record) {
  const sheet = getOrCreateSheet(SHEET_NAMES.MARKET_VELOCITY);
  const row = [
    record.watchID, record.brand, record.model, record.reference, record.priceRange,
    record.brandVelocityScore, record.modelLiquidityScore, record.priceRangeLiquidity,
    record.seasonalFactor, record.totalVelocityScore, record.velocityTier,
    record.daysToSellEstimate, record.exitRiskLevel, record.notes
  ];
  sheet.appendRow(row);
}

function writeRepairCostRecord(record) {
  const sheet = getOrCreateSheet(SHEET_NAMES.REPAIR_COST_ENGINE);
  const row = [
    record.watchID, record.brand, record.model, record.movementType,
    record.crystalReplacementCost, record.crownReplacementCost, record.bezelRepairCost,
    record.fullServiceCost, record.bandReplacementCost, record.batteryCost,
    record.pressureTestingCost, record.otherRepairsCost, record.totalRepairCost,
    record.repairNotes
  ];
  sheet.appendRow(row);
}

function writeLeadScoringRecord(record) {
  const sheet = getOrCreateSheet(SHEET_NAMES.LEAD_SCORING);
  const row = [
    record.watchID, record.brand, record.model, record.askPriceUSD, record.estimatedResale,
    record.repairCost, record.fakeRiskScore, record.velocityScore, record.grade,
    record.profitPotential, record.profitMarginPercent, record.buybackFallback,
    record.totalLeadScore, record.leadTier, record.hotSellerAlert
  ];
  sheet.appendRow(row);
}
