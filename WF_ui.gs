/**
 * ⚡⌚ Quantum Watch Analyzer Pro – Ultimate Edition 1.0
 * WF_ui.gs - User Interface Handlers
 *
 * Handles HTML dialogs and user interface interactions
 */

// ============================================================================
// HTML DIALOG OPENERS
// ============================================================================

/**
 * Open Control Center dialog
 */
function openControlCenter() {
  const html = HtmlService.createHtmlOutputFromFile('wf_control_center')
    .setWidth(800)
    .setHeight(600)
    .setTitle('⚡ Quantum Watch Analyzer - Control Center');

  SpreadsheetApp.getUi().showModalDialog(html, 'Control Center');
}

/**
 * Open Settings dialog
 */
function openSettings() {
  const html = HtmlService.createHtmlOutputFromFile('wf_settings')
    .setWidth(700)
    .setHeight(500)
    .setTitle('⚙️ System Settings');

  SpreadsheetApp.getUi().showModalDialog(html, 'Settings');
}

/**
 * Open Help dialog
 */
function openHelp() {
  const html = HtmlService.createHtmlOutputFromFile('wf_help')
    .setWidth(700)
    .setHeight(600)
    .setTitle('❓ Help & Documentation');

  SpreadsheetApp.getUi().showModalDialog(html, 'Help');
}

/**
 * Open Smart Outreach Generator
 */
function openSmartOutreach() {
  const html = HtmlService.createHtmlOutputFromFile('wf_smart_outreach')
    .setWidth(700)
    .setHeight(550)
    .setTitle('💬 Smart Outreach Generator');

  SpreadsheetApp.getUi().showModalDialog(html, 'Smart Outreach');
}

// ============================================================================
// DATA PROVIDERS FOR UI
// ============================================================================

/**
 * Get dashboard summary for Control Center
 */
function getControlCenterData() {
  const metrics = calculateDashboardMetrics();
  const verdictSummary = generateVerdictSummary();

  return {
    systemInfo: SYSTEM_INFO,
    metrics: metrics,
    verdictSummary: verdictSummary,
    timestamp: new Date().toISOString()
  };
}

/**
 * Get current settings for Settings dialog
 */
function getCurrentSettings() {
  const settingsData = getSheetData(SHEET_NAMES.SETTINGS);

  const settings = {};
  settingsData.forEach(row => {
    settings[row['Setting Name']] = {
      value: row['Value'],
      type: row['Data Type'],
      description: row['Description']
    };
  });

  return settings;
}

/**
 * Get hot deals list for Control Center
 */
function getHotDealsList() {
  const hotDeals = getHotDeals();

  return hotDeals.map(deal => {
    return {
      watchID: deal['Watch ID'],
      brand: deal['Brand'],
      model: deal['Model'],
      askPrice: formatCurrency(deal['Ask Price USD']),
      offerTarget: formatCurrency(deal['Offer Target']),
      profit: formatCurrency(deal['Potential Profit']),
      margin: formatPercentage(deal['Profit Margin %']),
      grade: deal['Grade'],
      velocity: deal['Velocity Tier'],
      riskScore: deal['Fake Risk Score']
    };
  });
}

/**
 * Get watch list for dropdown selection
 */
function getWatchList() {
  const watches = getAllWatches();

  return watches.map(w => {
    return {
      watchID: w['Watch ID'],
      display: `${w['Watch ID']} - ${w['Brand']} ${w['Model']} - ${formatCurrency(w['Ask Price USD'])}`
    };
  });
}

/**
 * Get watch details by ID
 */
function getWatchDetails(watchID) {
  const watch = getWatchByID(watchID);
  if (!watch) return null;

  const gradingData = getWatchGradingData(watchID);
  const fakeRiskData = getWatchFakeRiskData(watchID);
  const velocityData = getWatchVelocityData(watchID);
  const verdicts = getSheetData(SHEET_NAMES.VERDICT);
  const verdict = verdicts.find(v => v['Watch ID'] === watchID);

  return {
    watch: watch,
    grading: gradingData,
    fakeRisk: fakeRiskData,
    velocity: velocityData,
    verdict: verdict
  };
}

// ============================================================================
// SETTINGS HANDLERS
// ============================================================================

/**
 * Save settings from Settings dialog
 */
function saveSettings(settingsObject) {
  try {
    Object.keys(settingsObject).forEach(settingName => {
      updateSetting(settingName, settingsObject[settingName]);
    });

    logAction('saveSettings', 'Settings updated from UI', 'SUCCESS');
    return { success: true, message: 'Settings saved successfully!' };

  } catch (e) {
    logError('saveSettings', e);
    return { success: false, message: 'Error saving settings: ' + e.toString() };
  }
}

/**
 * Reset settings to defaults
 */
function resetSettingsToDefaults() {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.SETTINGS);
    if (!sheet) return { success: false, message: 'Settings sheet not found' };

    // Clear and reinitialize
    sheet.clear();
    initializeSettings();

    logAction('resetSettingsToDefaults', 'Settings reset to defaults', 'SUCCESS');
    return { success: true, message: 'Settings reset to defaults successfully!' };

  } catch (e) {
    logError('resetSettingsToDefaults', e);
    return { success: false, message: 'Error resetting settings: ' + e.toString() };
  }
}

// ============================================================================
// OUTREACH MESSAGE GENERATION
// ============================================================================

/**
 * Generate outreach message
 */
function generateOutreachMessage(watchID, messageType) {
  try {
    const watch = getWatchByID(watchID);
    if (!watch) {
      return { success: false, message: 'Watch not found' };
    }

    const verdicts = getSheetData(SHEET_NAMES.VERDICT);
    const verdict = verdicts.find(v => v['Watch ID'] === watchID);

    if (!verdict) {
      return { success: false, message: 'Verdict not found for this watch' };
    }

    const template = MESSAGE_TEMPLATES[messageType] || MESSAGE_TEMPLATES.NEGOTIATION;

    // Replace placeholders
    const message = template
      .replace(/{sellerName}/g, watch['Seller Name'] || 'there')
      .replace(/{brand}/g, watch['Brand'])
      .replace(/{model}/g, watch['Model'])
      .replace(/{offerAmount}/g, formatCurrency(verdict['Offer Target']))
      .replace(/{conditionIssue}/g, getConditionIssue(watch));

    logAction('generateOutreachMessage', `Generated ${messageType} message for ${watchID}`, 'SUCCESS');

    return {
      success: true,
      message: message,
      watchInfo: {
        brand: watch['Brand'],
        model: watch['Model'],
        askPrice: formatCurrency(watch['Ask Price USD']),
        offerTarget: formatCurrency(verdict['Offer Target']),
        mao: formatCurrency(verdict['MAO'])
      }
    };

  } catch (e) {
    logError('generateOutreachMessage', e);
    return { success: false, message: 'Error generating message: ' + e.toString() };
  }
}

/**
 * Get condition issue for messaging
 */
function getConditionIssue(watch) {
  const gradingData = getWatchGradingData(watch['Watch ID']);
  if (!gradingData) return 'wear';

  const grade = gradingData['Grade'];

  if (grade === 'DOA') return 'non-working condition';
  if (grade === 'D' || grade === 'C') return 'heavy wear';
  if (gradingData['Crystal Points'] < 60) return 'crystal scratches';
  if (gradingData['Bracelet Points'] < 50) return 'bracelet stretch';

  return 'condition';
}

/**
 * Get all message types
 */
function getMessageTypes() {
  return Object.keys(MESSAGE_TEMPLATES);
}

// ============================================================================
// QUICK ACTIONS
// ============================================================================

/**
 * Quick analyze specific watch
 */
function quickAnalyzeWatch(watchID) {
  try {
    // Run analysis pipeline for this watch
    analyzeWatch(watchID);
    gradeWatch(watchID);
    analyzeFakeRisk(watchID);
    analyzeMarketVelocity(watchID);
    calculateRepairCosts(watchID);
    matchBuyback(watchID);
    scoreAsLead(watchID);

    // Update status
    updateWatchStatus(watchID, 'Analyzed');

    // Rebuild verdict
    buildVerdictSheet();

    logAction('quickAnalyzeWatch', `Quick analysis completed for ${watchID}`, 'SUCCESS');
    return { success: true, message: 'Analysis complete!' };

  } catch (e) {
    logError('quickAnalyzeWatch', e);
    return { success: false, message: 'Error analyzing watch: ' + e.toString() };
  }
}

/**
 * Mark watch as contacted
 */
function markAsContacted(watchID) {
  try {
    updateWatchStatus(watchID, 'Contacted');

    // Add to leads tracker
    const watch = getWatchByID(watchID);
    const leadRow = [
      watchID,
      watch['Brand'],
      watch['Model'],
      watch['Seller Name'],
      '', // Seller Contact
      new Date(),
      new Date(),
      1,
      'Contacted',
      watch['Ask Price USD'],
      '', // Our Offer
      '', // Counter Offer
      'Initial Contact',
      'Follow up in 24h',
      'First contact made'
    ];

    appendRowToSheet(SHEET_NAMES.LEADS_TRACKER, leadRow);

    logAction('markAsContacted', `Marked ${watchID} as contacted`, 'SUCCESS');
    return { success: true, message: 'Watch marked as contacted!' };

  } catch (e) {
    logError('markAsContacted', e);
    return { success: false, message: 'Error: ' + e.toString() };
  }
}

/**
 * Mark watch as purchased
 */
function markAsPurchased(watchID, purchasePrice) {
  try {
    updateWatchStatus(watchID, 'Purchased');

    // Add to post-sale tracker
    const watch = getWatchByID(watchID);
    const repairData = getWatchRepairData(watchID);

    const postSaleRow = [
      watchID,
      watch['Brand'],
      watch['Model'],
      purchasePrice,
      new Date(),
      repairData ? repairData['Total Repair Cost'] : 0,
      parseFloat(purchasePrice) + (repairData ? parseFloat(repairData['Total Repair Cost']) : 0),
      '', // Sale Price
      '', // Sale Date
      '', // Sale Platform
      '', // Actual Profit
      '', // Actual Margin %
      '', // Days Held
      '', // vs Predicted Profit
      '', // vs Predicted Days
      'Purchased - awaiting sale'
    ];

    appendRowToSheet(SHEET_NAMES.POST_SALE_TRACKER, postSaleRow);

    logAction('markAsPurchased', `Marked ${watchID} as purchased at ${formatCurrency(purchasePrice)}`, 'SUCCESS');
    return { success: true, message: 'Watch marked as purchased!' };

  } catch (e) {
    logError('markAsPurchased', e);
    return { success: false, message: 'Error: ' + e.toString() };
  }
}

/**
 * Mark watch as pass
 */
function markAsPass(watchID, reason) {
  try {
    updateWatchStatus(watchID, 'Passed');

    const watch = getWatchByID(watchID);
    const notes = `Passed - Reason: ${reason}`;

    // Update notes in master database
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.MASTER_DATABASE);
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const watchIDCol = headers.indexOf('Watch ID');
    const notesCol = headers.indexOf('Notes');

    for (let i = 1; i < data.length; i++) {
      if (data[i][watchIDCol] === watchID) {
        sheet.getRange(i + 1, notesCol + 1).setValue(notes);
        break;
      }
    }

    logAction('markAsPass', `Marked ${watchID} as pass: ${reason}`, 'SUCCESS');
    return { success: true, message: 'Watch marked as pass!' };

  } catch (e) {
    logError('markAsPass', e);
    return { success: false, message: 'Error: ' + e.toString() };
  }
}

// ============================================================================
// BATCH OPERATIONS
// ============================================================================

/**
 * Batch analyze selected watches
 */
function batchAnalyzeWatches(watchIDs) {
  let analyzed = 0;
  let failed = 0;

  watchIDs.forEach(watchID => {
    const result = quickAnalyzeWatch(watchID);
    if (result.success) {
      analyzed++;
    } else {
      failed++;
    }
  });

  return {
    success: true,
    message: `Analyzed ${analyzed} watches. ${failed} failed.`,
    analyzed: analyzed,
    failed: failed
  };
}

// ============================================================================
// SYSTEM OPERATIONS
// ============================================================================

/**
 * Run complete system refresh
 */
function runCompleteRefresh() {
  try {
    showToast('Starting complete refresh...', 'System', 3);

    // Run full sync
    runFullSync();

    // Rebuild verdict
    buildVerdictSheet();

    // Refresh dashboard
    refreshDashboard();

    // Apply formatting
    formatAllSheets();

    showToast('Complete refresh finished!', 'Success', 5);
    return { success: true, message: 'Complete refresh finished!' };

  } catch (e) {
    logError('runCompleteRefresh', e);
    return { success: false, message: 'Error: ' + e.toString() };
  }
}

/**
 * Get system status
 */
function getSystemStatus() {
  const watches = getAllWatches();
  const verdicts = getSheetData(SHEET_NAMES.VERDICT);

  return {
    totalWatches: watches.length,
    analyzed: verdicts.length,
    pending: watches.length - verdicts.length,
    lastSync: getLastSyncTime(),
    systemHealth: 'OK'
  };
}

/**
 * Get last sync time
 */
function getLastSyncTime() {
  const logs = getSheetData(SHEET_NAMES.SYSTEM_LOG);

  const syncLogs = logs.filter(log => log['Function'] === 'runFullSync' && log['Status'] === 'SUCCESS');

  if (syncLogs.length === 0) return 'Never';

  const lastLog = syncLogs[syncLogs.length - 1];
  return formatDate(new Date(lastLog['Timestamp']));
}

// ============================================================================
// EXPORT FUNCTIONS
// ============================================================================

/**
 * Export hot deals to new spreadsheet
 */
function exportHotDealsToNewSheet() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const hotDeals = getHotDeals();

    if (hotDeals.length === 0) {
      return { success: false, message: 'No hot deals to export!' };
    }

    // Create new sheet with timestamp
    const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd_HHmmss');
    const sheetName = `HOT_DEALS_${timestamp}`;

    const sheet = ss.insertSheet(sheetName);

    // Write headers
    sheet.getRange(1, 1, 1, HEADERS.VERDICT.length).setValues([HEADERS.VERDICT]);

    // Write data
    const rows = hotDeals.map(deal => HEADERS.VERDICT.map(h => deal[h]));
    sheet.getRange(2, 1, rows.length, rows[0].length).setValues(rows);

    // Format
    formatHeaders(sheet, HEADERS.VERDICT.length);

    return { success: true, message: `Exported ${hotDeals.length} hot deals to ${sheetName}` };

  } catch (e) {
    logError('exportHotDealsToNewSheet', e);
    return { success: false, message: 'Error: ' + e.toString() };
  }
}

// ============================================================================
// UTILITY FUNCTIONS FOR UI
// ============================================================================

/**
 * Test function to check if script is working
 */
function testConnection() {
  return {
    success: true,
    message: 'Connection successful!',
    timestamp: new Date().toISOString()
  };
}

/**
 * Get system info
 */
function getSystemInfo() {
  return SYSTEM_INFO;
}
