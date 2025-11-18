/**
 * ⚡⌚ Quantum Watch Analyzer Pro – Ultimate Edition 1.0
 * WF_setup.gs - Setup and Structure Management
 *
 * Handles initial setup, sheet creation, and structure management
 */

// ============================================================================
// MAIN SETUP FUNCTION
// ============================================================================

/**
 * Complete system setup - creates all sheets and structures
 */
function setupComplete() {
  showToast('Starting Quantum Watch Analyzer setup...', 'Setup', 3);

  try {
    // Create all sheets
    createAllSheets();

    // Initialize settings
    initializeSettings();

    // Apply formatting
    formatAllSheets();

    // Create menu
    createCustomMenu();

    showToast('Setup complete! System ready.', 'Setup Complete', 5);
    logAction('setupComplete', 'Full system setup completed successfully', 'SUCCESS');

    // Show welcome message
    showWelcomeMessage();

  } catch (e) {
    logError('setupComplete', e);
    showAlert('Setup failed: ' + e.toString());
  }
}

/**
 * Refresh structure - updates headers and formatting
 */
function refreshStructure() {
  showToast('Refreshing structure...', 'Refresh', 3);

  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    // Update headers for all sheets
    Object.keys(SHEET_NAMES).forEach(key => {
      const sheetName = SHEET_NAMES[key];
      const sheet = ss.getSheetByName(sheetName);

      if (sheet && HEADERS[key]) {
        // Only update headers if sheet has data or is empty
        const lastRow = sheet.getLastRow();

        if (lastRow === 0) {
          // Empty sheet - add headers
          sheet.getRange(1, 1, 1, HEADERS[key].length).setValues([HEADERS[key]]);
        } else {
          // Check if headers match
          const currentHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
          const expectedHeaders = HEADERS[key];

          if (JSON.stringify(currentHeaders) !== JSON.stringify(expectedHeaders)) {
            // Headers don't match - update them
            sheet.getRange(1, 1, 1, expectedHeaders.length).setValues([expectedHeaders]);
          }
        }
      }
    });

    // Reapply formatting
    formatAllSheets();

    showToast('Structure refreshed successfully!', 'Success', 5);
    logAction('refreshStructure', 'Structure refresh completed', 'SUCCESS');

  } catch (e) {
    logError('refreshStructure', e);
    showAlert('Refresh failed: ' + e.toString());
  }
}

// ============================================================================
// SHEET CREATION
// ============================================================================

/**
 * Create all required sheets
 */
function createAllSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // Create sheets in order
  Object.keys(SHEET_NAMES).forEach(key => {
    const sheetName = SHEET_NAMES[key];
    createSheet(sheetName, HEADERS[key]);
  });

  logAction('createAllSheets', 'All sheets created successfully', 'SUCCESS');
}

/**
 * Create individual sheet with headers
 */
function createSheet(sheetName, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(sheetName);

  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    logAction('createSheet', 'Created sheet: ' + sheetName, 'SUCCESS');
  }

  // Set headers if provided and sheet is empty
  if (headers && sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }

  return sheet;
}

// ============================================================================
// SETTINGS INITIALIZATION
// ============================================================================

/**
 * Initialize settings with defaults
 */
function initializeSettings() {
  const sheet = getOrCreateSheet(SHEET_NAMES.SETTINGS);

  // Check if settings already exist
  if (sheet.getLastRow() > 1) {
    logAction('initializeSettings', 'Settings already exist, skipping initialization', 'INFO');
    return;
  }

  // Write headers
  sheet.getRange(1, 1, 1, HEADERS.SETTINGS.length).setValues([HEADERS.SETTINGS]);

  // Write default settings
  const settingsData = [];
  Object.keys(DEFAULT_SETTINGS).forEach(key => {
    const setting = DEFAULT_SETTINGS[key];
    settingsData.push([
      key,
      setting.value,
      setting.type,
      setting.desc,
      new Date()
    ]);
  });

  if (settingsData.length > 0) {
    sheet.getRange(2, 1, settingsData.length, 5).setValues(settingsData);
  }

  logAction('initializeSettings', 'Settings initialized with defaults', 'SUCCESS');
}

// ============================================================================
// FORMATTING
// ============================================================================

/**
 * Apply formatting to all sheets
 */
function formatAllSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // Format import sheets
  formatImportSheets();

  // Format core analysis sheets
  formatCoreSheets();

  // Format verdict sheet (special formatting)
  formatVerdictSheet();

  // Format dashboard
  formatDashboard();

  // Format supporting sheets
  formatSupportingSheets();

  logAction('formatAllSheets', 'All sheets formatted successfully', 'SUCCESS');
}

/**
 * Format import sheets
 */
function formatImportSheets() {
  const importSheets = [
    SHEET_NAMES.IMPORT_CHRONO24,
    SHEET_NAMES.IMPORT_EBAY,
    SHEET_NAMES.IMPORT_FB,
    SHEET_NAMES.IMPORT_OTHER
  ];

  importSheets.forEach(sheetName => {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
    if (!sheet) return;

    const numCols = sheet.getLastColumn() || HEADERS[sheetName.replace('IMPORT_', '')].length;
    formatHeaders(sheet, numCols);

    const numRows = sheet.getLastRow() - 1;
    if (numRows > 0) {
      formatAlternatingRows(sheet, 2, numRows, numCols);
    }

    autoResizeColumns(sheet, numCols);
  });
}

/**
 * Format core analysis sheets
 */
function formatCoreSheets() {
  // Master Database
  formatBasicSheet(SHEET_NAMES.MASTER_DATABASE);

  // Watch Analyzer
  formatBasicSheet(SHEET_NAMES.WATCH_ANALYZER);

  // Grading Engine (with grade colors)
  const gradingSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.GRADING_ENGINE);
  if (gradingSheet) {
    const numCols = gradingSheet.getLastColumn() || HEADERS.GRADING_ENGINE.length;
    formatHeaders(gradingSheet, numCols);

    const numRows = gradingSheet.getLastRow() - 1;
    if (numRows > 0) {
      formatAlternatingRows(gradingSheet, 2, numRows, numCols);

      // Apply grade colors (column 12 = "Grade")
      applyGradeColors(gradingSheet, 12, 2, numRows);
    }

    autoResizeColumns(gradingSheet, numCols);
  }

  // Fake Risk Engine (with risk colors)
  const fakeRiskSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.FAKE_RISK_ENGINE);
  if (fakeRiskSheet) {
    const numCols = fakeRiskSheet.getLastColumn() || HEADERS.FAKE_RISK_ENGINE.length;
    formatHeaders(fakeRiskSheet, numCols);

    const numRows = fakeRiskSheet.getLastRow() - 1;
    if (numRows > 0) {
      formatAlternatingRows(fakeRiskSheet, 2, numRows, numCols);

      // Apply risk colors (column 15 = "Risk Indicator")
      applyRiskColors(fakeRiskSheet, 15, 2, numRows);
    }

    autoResizeColumns(fakeRiskSheet, numCols);
  }

  // Market Velocity
  formatBasicSheet(SHEET_NAMES.MARKET_VELOCITY);

  // Repair Cost Engine
  formatBasicSheet(SHEET_NAMES.REPAIR_COST_ENGINE);

  // Buyback Matching
  formatBasicSheet(SHEET_NAMES.BUYBACK_MATCHING);

  // Lead Scoring
  formatBasicSheet(SHEET_NAMES.LEAD_SCORING);
}

/**
 * Format verdict sheet (special formatting)
 */
function formatVerdictSheet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.VERDICT);
  if (!sheet) return;

  const numCols = sheet.getLastColumn() || HEADERS.VERDICT.length;
  formatHeaders(sheet, numCols);

  const numRows = sheet.getLastRow() - 1;
  if (numRows > 0) {
    // Apply grade colors (column 7 = "Grade")
    applyGradeColors(sheet, 7, 2, numRows);

    // Apply risk colors (column 9 = "Risk Indicator")
    applyRiskColors(sheet, 9, 2, numRows);

    // Apply deal classification colors (column 20 = "Deal Classification")
    applyDealColors(sheet, 20, 2, numRows);
  }

  autoResizeColumns(sheet, numCols);
}

/**
 * Format dashboard
 */
function formatDashboard() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.DASHBOARD_ANALYTICS);
  if (!sheet) return;

  const numCols = sheet.getLastColumn() || HEADERS.DASHBOARD_ANALYTICS.length;
  formatHeaders(sheet, numCols);

  const numRows = sheet.getLastRow() - 1;
  if (numRows > 0) {
    formatAlternatingRows(sheet, 2, numRows, numCols);
  }

  autoResizeColumns(sheet, numCols);
}

/**
 * Format supporting sheets
 */
function formatSupportingSheets() {
  formatBasicSheet(SHEET_NAMES.LEADS_TRACKER);
  formatBasicSheet(SHEET_NAMES.POST_SALE_TRACKER);
  formatBasicSheet(SHEET_NAMES.SETTINGS);
  formatBasicSheet(SHEET_NAMES.SYSTEM_LOG);
}

/**
 * Format basic sheet (headers + alternating rows)
 */
function formatBasicSheet(sheetName) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  if (!sheet) return;

  const key = Object.keys(SHEET_NAMES).find(k => SHEET_NAMES[k] === sheetName);
  if (!key) return;

  const numCols = sheet.getLastColumn() || HEADERS[key].length;
  formatHeaders(sheet, numCols);

  const numRows = sheet.getLastRow() - 1;
  if (numRows > 0) {
    formatAlternatingRows(sheet, 2, numRows, numCols);
  }

  autoResizeColumns(sheet, numCols);
}

// ============================================================================
// MENU CREATION
// ============================================================================

/**
 * Create custom menu
 */
function createCustomMenu() {
  const ui = SpreadsheetApp.getUi();

  ui.createMenu('⌚ Quantum Watch Analyzer')
    .addItem('🔧 Setup / Refresh Structure', 'refreshStructure')
    .addSeparator()
    .addItem('🔄 Run Full Sync', 'runFullSync')
    .addItem('📊 Rebuild Verdict Sheet', 'rebuildVerdictSheet')
    .addItem('📈 Refresh Dashboard', 'refreshDashboard')
    .addSeparator()
    .addItem('🎛️ Open Control Center', 'openControlCenter')
    .addItem('⚙️ Open Settings', 'openSettings')
    .addItem('💬 Smart Outreach Generator', 'openSmartOutreach')
    .addSeparator()
    .addItem('❓ Help', 'openHelp')
    .addItem('ℹ️ About', 'showAbout')
    .addToUi();

  logAction('createCustomMenu', 'Custom menu created', 'SUCCESS');
}

/**
 * Called automatically when spreadsheet is opened
 */
function onOpen() {
  createCustomMenu();
}

// ============================================================================
// WELCOME AND ABOUT
// ============================================================================

/**
 * Show welcome message
 */
function showWelcomeMessage() {
  const message = `Welcome to Quantum Watch Analyzer Pro!

System Version: ${SYSTEM_INFO.VERSION}
Build: ${SYSTEM_INFO.BUILD}

Your system is now ready. Here's how to get started:

1. Import watch listings into the IMPORT sheets
2. Run "Full Sync" to process all data
3. Review the VERDICT sheet for deal analysis
4. Check the DASHBOARD for analytics

Use the menu: ⌚ Quantum Watch Analyzer

Happy analyzing!`;

  showAlert(message, 'Welcome to Quantum Watch Analyzer Pro');
}

/**
 * Show about dialog
 */
function showAbout() {
  const message = `⚡⌚ Quantum Watch Analyzer Pro
Ultimate Edition ${SYSTEM_INFO.VERSION}

A complete, production-grade watch flipping analysis system.

Features:
• Watch grading engine (A to DOA)
• Counterfeit risk analysis
• Market comps & velocity scoring
• Repair cost estimation
• Buyback partner matching
• Deal classification (HOT/SOLID/MARGINAL/PASS)
• Smart messaging templates
• Comprehensive analytics dashboard

Build Date: ${SYSTEM_INFO.BUILD_DATE}
Author: ${SYSTEM_INFO.AUTHOR}

© 2024 Quantum Watch Analyzer Pro`;

  showAlert(message, 'About');
}

// ============================================================================
// DATA VALIDATION SETUP
// ============================================================================

/**
 * Setup data validation rules for input sheets
 */
function setupDataValidation() {
  // Status dropdown for import sheets
  const statusRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['New', 'Synced', 'Analyzed', 'Contacted', 'Purchased', 'Passed', 'Archived'], true)
    .setAllowInvalid(false)
    .build();

  // Box/Papers dropdown
  const boxPapersRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Both', 'Box Only', 'Papers Only', 'Neither', 'Unknown'], true)
    .setAllowInvalid(false)
    .build();

  // Currency dropdown
  const currencyRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['USD', 'EUR', 'GBP'], true)
    .setAllowInvalid(false)
    .build();

  // Apply to import sheets
  const importSheets = [
    SHEET_NAMES.IMPORT_CHRONO24,
    SHEET_NAMES.IMPORT_EBAY,
    SHEET_NAMES.IMPORT_FB,
    SHEET_NAMES.IMPORT_OTHER
  ];

  importSheets.forEach(sheetName => {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
    if (!sheet) return;

    // Find column indices
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const statusCol = headers.indexOf('Status') + 1;
    const boxCol = headers.indexOf('Box') + 1;
    const papersCol = headers.indexOf('Papers') + 1;
    const currencyCol = headers.indexOf('Currency') + 1;

    // Apply validation (rows 2 to 1000)
    if (statusCol > 0) {
      sheet.getRange(2, statusCol, 999, 1).setDataValidation(statusRule);
    }
    if (boxCol > 0) {
      sheet.getRange(2, boxCol, 999, 1).setDataValidation(boxPapersRule);
    }
    if (papersCol > 0) {
      sheet.getRange(2, papersCol, 999, 1).setDataValidation(boxPapersRule);
    }
    if (currencyCol > 0) {
      sheet.getRange(2, currencyCol, 999, 1).setDataValidation(currencyRule);
    }
  });

  logAction('setupDataValidation', 'Data validation rules applied', 'SUCCESS');
}
