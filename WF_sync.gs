/**
 * ⚡⌚ Quantum Watch Analyzer Pro – Ultimate Edition 1.0
 * WF_sync.gs - Data Synchronization
 *
 * Handles syncing data from import sheets to master database
 */

// ============================================================================
// MAIN SYNC FUNCTION
// ============================================================================

/**
 * Run full sync - process all import sheets
 */
function runFullSync() {
  showToast('Starting full sync...', 'Sync', 3);

  try {
    let totalProcessed = 0;

    // Sync from each import sheet
    totalProcessed += syncImportSheet(SHEET_NAMES.IMPORT_CHRONO24, 'Chrono24');
    totalProcessed += syncImportSheet(SHEET_NAMES.IMPORT_EBAY, 'eBay');
    totalProcessed += syncImportSheet(SHEET_NAMES.IMPORT_FB, 'Facebook');
    totalProcessed += syncImportSheet(SHEET_NAMES.IMPORT_OTHER, 'Other');

    // Run analysis pipeline on new watches
    runAnalysisPipeline();

    showToast(`Sync complete! Processed ${totalProcessed} watches.`, 'Success', 5);
    logAction('runFullSync', `Full sync completed. Processed ${totalProcessed} watches.`, 'SUCCESS');

  } catch (e) {
    logError('runFullSync', e);
    showAlert('Sync failed: ' + e.toString());
  }
}

/**
 * Sync specific import sheet
 */
function syncImportSheet(sheetName, source) {
  const importSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  if (!importSheet) {
    logAction('syncImportSheet', `Sheet not found: ${sheetName}`, 'WARNING');
    return 0;
  }

  const data = importSheet.getDataRange().getValues();
  if (data.length <= 1) {
    return 0; // No data to sync
  }

  const headers = data[0];
  const rows = data.slice(1);

  let processed = 0;

  rows.forEach((row, index) => {
    const rowNum = index + 2;

    // Get status
    const statusCol = headers.indexOf('Status');
    const status = row[statusCol];

    // Only sync "New" entries
    if (status !== 'New') return;

    try {
      // Create watch record
      const watchRecord = parseImportRow(row, headers, source);

      // Add to master database
      addToMasterDatabase(watchRecord);

      // Mark as synced
      importSheet.getRange(rowNum, statusCol + 1).setValue('Synced');

      processed++;

    } catch (e) {
      logError('syncImportSheet', e);
      importSheet.getRange(rowNum, statusCol + 1).setValue('Error');
    }
  });

  logAction('syncImportSheet', `Synced ${processed} watches from ${source}`, 'SUCCESS');
  return processed;
}

// ============================================================================
// DATA PARSING
// ============================================================================

/**
 * Parse import row into watch record
 */
function parseImportRow(row, headers, source) {
  const getValue = (field) => {
    const index = headers.indexOf(field);
    return index >= 0 ? row[index] : '';
  };

  const importID = getValue('Import ID') || generateImportID();
  const timestamp = getValue('Timestamp') || new Date();
  const askPrice = parseFloat(getValue('Price')) || 0;
  const currency = getValue('Currency') || 'USD';
  const askPriceUSD = convertToUSD(askPrice, currency);

  return {
    watchID: getNextWatchID(),
    source: source,
    importID: importID,
    timestamp: timestamp,
    listingURL: getValue('Listing URL'),
    brand: getValue('Brand'),
    model: getValue('Model'),
    reference: getValue('Reference'),
    year: getValue('Year'),
    conditionStated: getValue('Condition'),
    askPrice: askPrice,
    currency: currency,
    askPriceUSD: askPriceUSD,
    sellerName: getValue('Seller Name'),
    sellerRating: getValue('Seller Rating'),
    location: getValue('Location'),
    description: sanitizeText(getValue('Description')),
    box: getValue('Box'),
    papers: getValue('Papers'),
    movementType: getValue('Movement Type'),
    caseSize: getValue('Case Size'),
    caseMaterial: getValue('Case Material'),
    dialColor: getValue('Dial Color'),
    braceletMaterial: getValue('Bracelet Material'),
    photoCount: getValue('Photo Count') || 0,
    serviceHistory: getValue('Service History'),
    notes: getValue('Notes'),
    status: 'Synced',
    syncDate: new Date()
  };
}

/**
 * Generate unique import ID
 */
function generateImportID() {
  return 'IMP-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5).toUpperCase();
}

// ============================================================================
// MASTER DATABASE OPERATIONS
// ============================================================================

/**
 * Add watch record to master database
 */
function addToMasterDatabase(watchRecord) {
  const sheet = getOrCreateSheet(SHEET_NAMES.MASTER_DATABASE);

  // Check if watch already exists (by import ID)
  if (watchExistsInMaster(watchRecord.importID)) {
    logAction('addToMasterDatabase', `Watch already exists: ${watchRecord.importID}`, 'WARNING');
    return false;
  }

  const row = [
    watchRecord.watchID,
    watchRecord.source,
    watchRecord.importID,
    watchRecord.timestamp,
    watchRecord.listingURL,
    watchRecord.brand,
    watchRecord.model,
    watchRecord.reference,
    watchRecord.year,
    watchRecord.conditionStated,
    watchRecord.askPrice,
    watchRecord.currency,
    watchRecord.askPriceUSD,
    watchRecord.sellerName,
    watchRecord.sellerRating,
    watchRecord.location,
    watchRecord.description,
    watchRecord.box,
    watchRecord.papers,
    watchRecord.movementType,
    watchRecord.caseSize,
    watchRecord.caseMaterial,
    watchRecord.dialColor,
    watchRecord.braceletMaterial,
    watchRecord.photoCount,
    watchRecord.serviceHistory,
    watchRecord.notes,
    watchRecord.status,
    watchRecord.syncDate
  ];

  sheet.appendRow(row);

  logAction('addToMasterDatabase', `Added watch: ${watchRecord.watchID}`, 'SUCCESS');
  return true;
}

/**
 * Check if watch exists in master database
 */
function watchExistsInMaster(importID) {
  const data = getSheetData(SHEET_NAMES.MASTER_DATABASE);
  return data.some(row => row['Import ID'] === importID);
}

/**
 * Get watch by ID from master database
 */
function getWatchByID(watchID) {
  const data = getSheetData(SHEET_NAMES.MASTER_DATABASE);
  return data.find(row => row['Watch ID'] === watchID);
}

/**
 * Get all watches from master database
 */
function getAllWatches() {
  return getSheetData(SHEET_NAMES.MASTER_DATABASE);
}

/**
 * Update watch status in master database
 */
function updateWatchStatus(watchID, newStatus) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.MASTER_DATABASE);
  if (!sheet) return false;

  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const watchIDCol = headers.indexOf('Watch ID');
  const statusCol = headers.indexOf('Status');

  for (let i = 1; i < data.length; i++) {
    if (data[i][watchIDCol] === watchID) {
      sheet.getRange(i + 1, statusCol + 1).setValue(newStatus);
      return true;
    }
  }

  return false;
}

// ============================================================================
// ANALYSIS PIPELINE
// ============================================================================

/**
 * Run full analysis pipeline on all unanalyzed watches
 */
function runAnalysisPipeline() {
  showToast('Running analysis pipeline...', 'Analysis', 3);

  const watches = getAllWatches();
  let analyzed = 0;

  watches.forEach(watch => {
    // Only analyze watches that haven't been analyzed yet
    if (watch['Status'] !== 'Synced') return;

    try {
      const watchID = watch['Watch ID'];

      // Run all analysis components
      analyzeWatch(watchID);
      gradeWatch(watchID);
      analyzeFakeRisk(watchID);
      analyzeMarketVelocity(watchID);
      calculateRepairCosts(watchID);
      matchBuyback(watchID);
      scoreAsLead(watchID);

      // Update status
      updateWatchStatus(watchID, 'Analyzed');

      analyzed++;

    } catch (e) {
      logError('runAnalysisPipeline', e);
    }
  });

  // Build verdict sheet
  buildVerdictSheet();

  logAction('runAnalysisPipeline', `Analysis complete. Analyzed ${analyzed} watches.`, 'SUCCESS');
  showToast(`Analysis complete! Analyzed ${analyzed} watches.`, 'Success', 5);
}

/**
 * Analyze specific watch (populate Watch Analyzer sheet)
 */
function analyzeWatch(watchID) {
  const watch = getWatchByID(watchID);
  if (!watch) return;

  const description = watch['Description'] || '';
  const conditionStated = watch['Condition Stated'] || '';

  // Analyze condition elements
  const analysis = {
    watchID: watchID,
    brand: watch['Brand'],
    model: watch['Model'],
    reference: watch['Reference'],
    askPriceUSD: watch['Ask Price USD'],
    conditionAnalysis: conditionStated,
    scratchesLevel: analyzeScratchLevel(description, conditionStated),
    crystalCondition: analyzeCrystalCondition(description),
    bezelCondition: analyzeBezelCondition(description),
    movementCondition: analyzeMovementCondition(description),
    braceletWear: analyzeBraceletWear(description),
    accuracyNoted: analyzeAccuracy(description),
    serviceHistory: watch['Service History'] || 'Unknown',
    boxPapersStatus: `${watch['Box']} / ${watch['Papers']}`,
    photoQuality: analyzePhotoQuality(watch['Photo Count']),
    descriptionQuality: analyzeDescriptionQuality(description),
    sellerRating: watch['Seller Rating'] || 'Unknown',
    analysisDate: new Date()
  };

  // Write to Watch Analyzer sheet
  const sheet = getOrCreateSheet(SHEET_NAMES.WATCH_ANALYZER);
  const row = [
    analysis.watchID,
    analysis.brand,
    analysis.model,
    analysis.reference,
    analysis.askPriceUSD,
    analysis.conditionAnalysis,
    analysis.scratchesLevel,
    analysis.crystalCondition,
    analysis.bezelCondition,
    analysis.movementCondition,
    analysis.braceletWear,
    analysis.accuracyNoted,
    analysis.serviceHistory,
    analysis.boxPapersStatus,
    analysis.photoQuality,
    analysis.descriptionQuality,
    analysis.sellerRating,
    analysis.analysisDate
  ];

  sheet.appendRow(row);
}

// ============================================================================
// CONDITION ANALYSIS HELPERS
// ============================================================================

function analyzeScratchLevel(description, condition) {
  const desc = description.toLowerCase();
  const cond = condition.toLowerCase();

  if (desc.includes('mint') || desc.includes('flawless') || cond.includes('new')) {
    return 'None';
  } else if (desc.includes('light wear') || desc.includes('minor scratches')) {
    return 'Light';
  } else if (desc.includes('moderate') || desc.includes('normal wear')) {
    return 'Moderate';
  } else if (desc.includes('heavy') || desc.includes('significant wear')) {
    return 'Heavy';
  }

  return 'Unknown';
}

function analyzeCrystalCondition(description) {
  const desc = description.toLowerCase();

  if (desc.includes('crystal scratch') || desc.includes('scratched crystal')) {
    return 'Scratched';
  } else if (desc.includes('crystal crack') || desc.includes('cracked crystal')) {
    return 'Cracked';
  } else if (desc.includes('perfect') || desc.includes('flawless crystal')) {
    return 'Perfect';
  }

  return 'Good';
}

function analyzeBezelCondition(description) {
  const desc = description.toLowerCase();

  if (desc.includes('bezel scratch') || desc.includes('scratched bezel')) {
    return 'Scratched';
  } else if (desc.includes('bezel damage')) {
    return 'Damaged';
  } else if (desc.includes('perfect bezel')) {
    return 'Perfect';
  }

  return 'Good';
}

function analyzeMovementCondition(description) {
  const desc = description.toLowerCase();

  if (desc.includes('not running') || desc.includes('dead') || desc.includes('broken')) {
    return 'Not Running';
  } else if (desc.includes('recently serviced') || desc.includes('just serviced')) {
    return 'Recently Serviced';
  } else if (desc.includes('running') || desc.includes('works')) {
    return 'Running';
  }

  return 'Unknown';
}

function analyzeBraceletWear(description) {
  const desc = description.toLowerCase();

  if (desc.includes('stretch') || desc.includes('loose bracelet')) {
    return 'Heavy Stretch';
  } else if (desc.includes('bracelet wear')) {
    return 'Moderate Wear';
  } else if (desc.includes('tight bracelet') || desc.includes('no stretch')) {
    return 'Minimal Wear';
  }

  return 'Unknown';
}

function analyzeAccuracy(description) {
  const desc = description.toLowerCase();

  if (desc.includes('accurate') || desc.includes('keeping time')) {
    return 'Accurate';
  } else if (desc.includes('running fast') || desc.includes('running slow')) {
    return 'Needs Regulation';
  }

  return 'Not Tested';
}

function analyzePhotoQuality(photoCount) {
  const count = parseInt(photoCount) || 0;

  if (count >= 10) return 'Excellent';
  if (count >= 6) return 'Good';
  if (count >= 4) return 'Fair';
  return 'Poor';
}

function analyzeDescriptionQuality(description) {
  if (!description) return 'None';

  const length = description.length;

  if (length > 500) return 'Detailed';
  if (length > 200) return 'Adequate';
  if (length > 50) return 'Brief';
  return 'Minimal';
}
