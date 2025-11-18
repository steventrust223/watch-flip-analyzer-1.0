/**
 * ⚡⌚ Quantum Watch Analyzer Pro – Ultimate Edition 1.0
 * WF_grading.gs - Watch Grading Engine
 *
 * Grades watches from A to DOA based on condition factors
 */

// ============================================================================
// MAIN GRADING FUNCTION
// ============================================================================

/**
 * Grade a watch based on all condition factors
 */
function gradeWatch(watchID) {
  try {
    // Get watch data
    const watch = getWatchByID(watchID);
    if (!watch) {
      logError('gradeWatch', new Error('Watch not found: ' + watchID));
      return null;
    }

    // Get analyzer data
    const analyzerData = getWatchAnalyzerData(watchID);
    if (!analyzerData) {
      logError('gradeWatch', new Error('Analyzer data not found: ' + watchID));
      return null;
    }

    // Calculate points for each factor
    const points = {
      condition: calculateConditionPoints(analyzerData),
      crystal: calculateCrystalPoints(analyzerData),
      bezel: calculateBezelPoints(analyzerData),
      movement: calculateMovementPoints(analyzerData),
      bracelet: calculateBraceletPoints(analyzerData),
      service: calculateServicePoints(analyzerData),
      boxPapers: calculateBoxPapersPoints(watch)
    };

    // Calculate weighted total
    const totalPoints = (
      points.condition * GRADING.WEIGHTS.condition +
      points.crystal * GRADING.WEIGHTS.crystal +
      points.bezel * GRADING.WEIGHTS.bezel +
      points.movement * GRADING.WEIGHTS.movement +
      points.bracelet * GRADING.WEIGHTS.bracelet +
      points.service * GRADING.WEIGHTS.service +
      points.boxPapers * GRADING.WEIGHTS.boxPapers
    ) / 100;

    // Determine grade
    const grade = determineGrade(totalPoints);

    // Calculate confidence level
    const confidence = calculateConfidence(analyzerData);

    // Generate grade notes
    const gradeNotes = generateGradeNotes(points, analyzerData);

    // Create grading record
    const gradingRecord = {
      watchID: watchID,
      brand: watch['Brand'],
      model: watch['Model'],
      conditionPoints: points.condition,
      crystalPoints: points.crystal,
      bezelPoints: points.bezel,
      movementPoints: points.movement,
      braceletPoints: points.bracelet,
      servicePoints: points.service,
      boxPapersPoints: points.boxPapers,
      totalPoints: totalPoints,
      grade: grade,
      gradeNotes: gradeNotes,
      confidenceLevel: confidence
    };

    // Write to Grading Engine sheet
    writeGradingRecord(gradingRecord);

    logAction('gradeWatch', `Graded ${watchID} as ${grade} (${totalPoints.toFixed(1)} points)`, 'SUCCESS');
    return gradingRecord;

  } catch (e) {
    logError('gradeWatch', e);
    return null;
  }
}

// ============================================================================
// POINT CALCULATION FUNCTIONS
// ============================================================================

/**
 * Calculate condition points (0-100)
 */
function calculateConditionPoints(analyzerData) {
  const scratchLevel = analyzerData['Scratches Level'];

  switch (scratchLevel) {
    case 'None':
      return 100;
    case 'Light':
      return 85;
    case 'Moderate':
      return 65;
    case 'Heavy':
      return 40;
    default:
      return 70; // Unknown - assume moderate
  }
}

/**
 * Calculate crystal points (0-100)
 */
function calculateCrystalPoints(analyzerData) {
  const crystalCondition = analyzerData['Crystal Condition'];

  switch (crystalCondition) {
    case 'Perfect':
      return 100;
    case 'Good':
      return 85;
    case 'Scratched':
      return 50;
    case 'Cracked':
      return 20;
    default:
      return 75; // Unknown - assume good
  }
}

/**
 * Calculate bezel points (0-100)
 */
function calculateBezelPoints(analyzerData) {
  const bezelCondition = analyzerData['Bezel Condition'];

  switch (bezelCondition) {
    case 'Perfect':
      return 100;
    case 'Good':
      return 85;
    case 'Scratched':
      return 60;
    case 'Damaged':
      return 30;
    default:
      return 80; // Unknown - assume good
  }
}

/**
 * Calculate movement points (0-100)
 */
function calculateMovementPoints(analyzerData) {
  const movementCondition = analyzerData['Movement Condition'];
  const accuracy = analyzerData['Accuracy Noted'];

  let points = 0;

  // Base points from movement condition
  switch (movementCondition) {
    case 'Recently Serviced':
      points = 100;
      break;
    case 'Running':
      points = 80;
      break;
    case 'Not Running':
      points = 10;
      break;
    default:
      points = 70; // Unknown - assume running
  }

  // Adjust for accuracy
  if (accuracy === 'Accurate') {
    points = Math.min(100, points + 10);
  } else if (accuracy === 'Needs Regulation') {
    points -= 15;
  }

  return Math.max(0, points);
}

/**
 * Calculate bracelet points (0-100)
 */
function calculateBraceletPoints(analyzerData) {
  const braceletWear = analyzerData['Bracelet Wear'];

  switch (braceletWear) {
    case 'Minimal Wear':
      return 100;
    case 'Moderate Wear':
      return 70;
    case 'Heavy Stretch':
      return 40;
    default:
      return 75; // Unknown - assume moderate
  }
}

/**
 * Calculate service points (0-100)
 */
function calculateServicePoints(analyzerData) {
  const serviceHistory = analyzerData['Service History'];

  if (!serviceHistory || serviceHistory === 'Unknown') {
    return 50; // No service history = neutral
  }

  const service = serviceHistory.toLowerCase();

  if (service.includes('recent') || service.includes('2023') || service.includes('2024')) {
    return 100;
  } else if (service.includes('service')) {
    return 75;
  } else if (service.includes('never')) {
    return 30;
  }

  return 50;
}

/**
 * Calculate box/papers points (0-100)
 */
function calculateBoxPapersPoints(watch) {
  const box = watch['Box'] || 'Unknown';
  const papers = watch['Papers'] || 'Unknown';

  let points = 0;

  // Box points
  if (box === 'Both' || box === 'Box Only') {
    points += 50;
  }

  // Papers points
  if (papers === 'Both' || papers === 'Papers Only') {
    points += 50;
  }

  return points;
}

// ============================================================================
// GRADE DETERMINATION
// ============================================================================

/**
 * Determine grade letter from total points
 */
function determineGrade(totalPoints) {
  if (totalPoints >= GRADING.THRESHOLDS['A']) return 'A';
  if (totalPoints >= GRADING.THRESHOLDS['A-']) return 'A-';
  if (totalPoints >= GRADING.THRESHOLDS['B+']) return 'B+';
  if (totalPoints >= GRADING.THRESHOLDS['B']) return 'B';
  if (totalPoints >= GRADING.THRESHOLDS['C']) return 'C';
  if (totalPoints >= GRADING.THRESHOLDS['D']) return 'D';
  return 'DOA';
}

/**
 * Calculate confidence level in grading
 */
function calculateConfidence(analyzerData) {
  let knownFactors = 0;
  let totalFactors = 7;

  // Check which factors have known values
  if (analyzerData['Scratches Level'] !== 'Unknown') knownFactors++;
  if (analyzerData['Crystal Condition'] !== 'Unknown') knownFactors++;
  if (analyzerData['Bezel Condition'] !== 'Unknown') knownFactors++;
  if (analyzerData['Movement Condition'] !== 'Unknown') knownFactors++;
  if (analyzerData['Bracelet Wear'] !== 'Unknown') knownFactors++;
  if (analyzerData['Service History'] !== 'Unknown') knownFactors++;

  // Box/papers are always known
  knownFactors++;

  const confidencePercent = Math.round((knownFactors / totalFactors) * 100);

  if (confidencePercent >= 90) return 'High';
  if (confidencePercent >= 70) return 'Medium';
  return 'Low';
}

/**
 * Generate detailed grade notes
 */
function generateGradeNotes(points, analyzerData) {
  const notes = [];

  // Highlight strengths
  if (points.crystal >= 90) notes.push('Excellent crystal condition');
  if (points.movement >= 90) notes.push('Recently serviced movement');
  if (points.boxPapers === 100) notes.push('Full set (box & papers)');

  // Highlight concerns
  if (points.crystal < 60) notes.push('Crystal needs replacement');
  if (points.movement < 40) notes.push('Movement issues present');
  if (points.bracelet < 50) notes.push('Heavy bracelet wear/stretch');
  if (points.condition < 50) notes.push('Significant wear throughout');
  if (points.service < 40) notes.push('Service recommended');

  if (notes.length === 0) {
    notes.push('Average condition for market');
  }

  return notes.join('; ');
}

// ============================================================================
// DATA ACCESS HELPERS
// ============================================================================

/**
 * Get analyzer data for a watch
 */
function getWatchAnalyzerData(watchID) {
  const data = getSheetData(SHEET_NAMES.WATCH_ANALYZER);
  return data.find(row => row['Watch ID'] === watchID);
}

/**
 * Get grading data for a watch
 */
function getWatchGradingData(watchID) {
  const data = getSheetData(SHEET_NAMES.GRADING_ENGINE);
  return data.find(row => row['Watch ID'] === watchID);
}

// ============================================================================
// WRITE FUNCTIONS
// ============================================================================

/**
 * Write grading record to sheet
 */
function writeGradingRecord(record) {
  const sheet = getOrCreateSheet(SHEET_NAMES.GRADING_ENGINE);

  const row = [
    record.watchID,
    record.brand,
    record.model,
    record.conditionPoints,
    record.crystalPoints,
    record.bezelPoints,
    record.movementPoints,
    record.braceletPoints,
    record.servicePoints,
    record.boxPapersPoints,
    record.totalPoints,
    record.grade,
    record.gradeNotes,
    record.confidenceLevel
  ];

  sheet.appendRow(row);
}

// ============================================================================
// BATCH GRADING
// ============================================================================

/**
 * Grade all ungraded watches
 */
function gradeAllWatches() {
  showToast('Grading all watches...', 'Grading', 3);

  const watches = getAllWatches();
  let graded = 0;

  watches.forEach(watch => {
    const watchID = watch['Watch ID'];

    // Check if already graded
    if (getWatchGradingData(watchID)) {
      return; // Skip already graded
    }

    try {
      gradeWatch(watchID);
      graded++;
    } catch (e) {
      logError('gradeAllWatches', e);
    }
  });

  showToast(`Grading complete! Graded ${graded} watches.`, 'Success', 5);
  logAction('gradeAllWatches', `Graded ${graded} watches`, 'SUCCESS');
}

// ============================================================================
// GRADE OVERRIDE
// ============================================================================

/**
 * Override grade manually (for special cases)
 */
function overrideGrade(watchID, newGrade, reason) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.GRADING_ENGINE);
  if (!sheet) return false;

  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const watchIDCol = headers.indexOf('Watch ID');
  const gradeCol = headers.indexOf('Grade');
  const notesCol = headers.indexOf('Grade Notes');

  for (let i = 1; i < data.length; i++) {
    if (data[i][watchIDCol] === watchID) {
      const originalGrade = data[i][gradeCol];
      sheet.getRange(i + 1, gradeCol + 1).setValue(newGrade);

      const originalNotes = data[i][notesCol];
      const newNotes = `${originalNotes} | OVERRIDE: ${originalGrade} → ${newGrade} (${reason})`;
      sheet.getRange(i + 1, notesCol + 1).setValue(newNotes);

      logAction('overrideGrade', `Overridden grade for ${watchID}: ${originalGrade} → ${newGrade}`, 'SUCCESS');
      return true;
    }
  }

  return false;
}
