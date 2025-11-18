/**
 * ⚡⌚ Quantum Watch Analyzer Pro – Ultimate Edition 1.0
 * WF_utils.gs - Utility Functions
 *
 * Common utility functions used throughout the system
 */

// ============================================================================
// SPREADSHEET UTILITIES
// ============================================================================

/**
 * Get or create a sheet by name
 */
function getOrCreateSheet(sheetName) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(sheetName);

  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    logAction('getOrCreateSheet', 'Created new sheet: ' + sheetName, 'SUCCESS');
  }

  return sheet;
}

/**
 * Get sheet data as array of objects
 */
function getSheetData(sheetName) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  if (!sheet) return [];

  const data = sheet.getDataRange().getValues();
  if (data.length === 0) return [];

  const headers = data[0];
  const rows = data.slice(1);

  return rows.map(row => {
    const obj = {};
    headers.forEach((header, index) => {
      obj[header] = row[index];
    });
    return obj;
  });
}

/**
 * Clear sheet and write new data
 */
function writeSheetData(sheetName, data, headers = null) {
  const sheet = getOrCreateSheet(sheetName);

  // Clear existing data
  sheet.clear();

  if (data.length === 0 && headers) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    return;
  }

  if (data.length === 0) return;

  // Write headers if provided
  let startRow = 1;
  if (headers) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    startRow = 2;
  }

  // Write data
  if (data.length > 0) {
    sheet.getRange(startRow, 1, data.length, data[0].length).setValues(data);
  }
}

/**
 * Append row to sheet
 */
function appendRowToSheet(sheetName, rowData) {
  const sheet = getOrCreateSheet(sheetName);
  sheet.appendRow(rowData);
}

/**
 * Get next available Watch ID
 */
function getNextWatchID() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.MASTER_DATABASE);
  if (!sheet) return 'W-00001';

  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return 'W-00001';

  const lastID = sheet.getRange(lastRow, 1).getValue();
  if (!lastID || typeof lastID !== 'string') return 'W-00001';

  const numPart = parseInt(lastID.split('-')[1]) || 0;
  const nextNum = numPart + 1;
  return 'W-' + String(nextNum).padStart(5, '0');
}

// ============================================================================
// FORMATTING UTILITIES
// ============================================================================

/**
 * Apply header formatting
 */
function formatHeaders(sheet, numCols) {
  const headerRange = sheet.getRange(1, 1, 1, numCols);
  headerRange.setBackground(COLORS.HEADER_BG);
  headerRange.setFontColor(COLORS.HEADER_TEXT);
  headerRange.setFontWeight('bold');
  headerRange.setHorizontalAlignment('center');
  sheet.setFrozenRows(1);
}

/**
 * Apply alternating row colors
 */
function formatAlternatingRows(sheet, startRow, numRows, numCols) {
  if (numRows <= 0) return;

  for (let i = 0; i < numRows; i++) {
    const rowNum = startRow + i;
    const color = (i % 2 === 0) ? COLORS.ROW_BANDING.even : COLORS.ROW_BANDING.odd;
    sheet.getRange(rowNum, 1, 1, numCols).setBackground(color);
  }
}

/**
 * Apply grade color coding
 */
function applyGradeColors(sheet, gradeColumn, startRow, numRows) {
  if (numRows <= 0) return;

  const grades = sheet.getRange(startRow, gradeColumn, numRows, 1).getValues();

  grades.forEach((grade, index) => {
    const gradeValue = grade[0];
    const color = COLORS.GRADE_COLORS[gradeValue] || '#ffffff';
    const fontColor = ['A', 'A-', 'D', 'DOA'].includes(gradeValue) ? '#ffffff' : '#000000';

    sheet.getRange(startRow + index, gradeColumn)
      .setBackground(color)
      .setFontColor(fontColor)
      .setFontWeight('bold');
  });
}

/**
 * Apply risk indicator colors
 */
function applyRiskColors(sheet, riskColumn, startRow, numRows) {
  if (numRows <= 0) return;

  const risks = sheet.getRange(startRow, riskColumn, numRows, 1).getValues();

  risks.forEach((risk, index) => {
    const riskValue = risk[0];
    let color = '#ffffff';

    if (riskValue === 'RED') color = COLORS.RISK_COLORS.RED;
    else if (riskValue === 'YELLOW') color = COLORS.RISK_COLORS.YELLOW;
    else if (riskValue === 'GREEN') color = COLORS.RISK_COLORS.GREEN;

    sheet.getRange(startRow + index, riskColumn)
      .setBackground(color)
      .setFontColor('#ffffff')
      .setFontWeight('bold');
  });
}

/**
 * Apply deal classification colors
 */
function applyDealColors(sheet, dealColumn, startRow, numRows) {
  if (numRows <= 0) return;

  const deals = sheet.getRange(startRow, dealColumn, numRows, 1).getValues();

  deals.forEach((deal, index) => {
    const dealValue = deal[0];
    const color = COLORS.DEAL_COLORS[dealValue] || '#ffffff';
    const fontColor = ['HOT', 'SOLID'].includes(dealValue) ? '#ffffff' : '#000000';

    sheet.getRange(startRow + index, dealColumn)
      .setBackground(color)
      .setFontColor(fontColor)
      .setFontWeight('bold');
  });
}

/**
 * Auto-resize columns
 */
function autoResizeColumns(sheet, numCols) {
  for (let i = 1; i <= numCols; i++) {
    sheet.autoResizeColumn(i);
  }
}

// ============================================================================
// DATA VALIDATION
// ============================================================================

/**
 * Validate required fields
 */
function validateRequiredFields(data, requiredFields) {
  const missing = [];

  requiredFields.forEach(field => {
    if (!data[field] || data[field] === '') {
      missing.push(field);
    }
  });

  return {
    valid: missing.length === 0,
    missing: missing
  };
}

/**
 * Sanitize text input
 */
function sanitizeText(text) {
  if (!text || typeof text !== 'string') return '';
  return text.trim().replace(/[\r\n]+/g, ' ');
}

/**
 * Parse currency to USD
 */
function convertToUSD(amount, currency) {
  if (currency === 'USD') return parseFloat(amount) || 0;

  const settings = getSystemSettings();

  let rate = 1.0;
  if (currency === 'EUR') {
    rate = parseFloat(settings.currency_conversion_usd_eur) || 1.09;
    return (parseFloat(amount) || 0) * rate;
  } else if (currency === 'GBP') {
    rate = parseFloat(settings.currency_conversion_usd_gbp) || 1.27;
    return (parseFloat(amount) || 0) * rate;
  }

  return parseFloat(amount) || 0;
}

/**
 * Format currency
 */
function formatCurrency(amount) {
  return '$' + Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });
}

/**
 * Format percentage
 */
function formatPercentage(decimal) {
  return (decimal * 100).toFixed(1) + '%';
}

// ============================================================================
// STRING UTILITIES
// ============================================================================

/**
 * Check if text contains any of the keywords
 */
function containsAnyKeyword(text, keywords) {
  if (!text) return false;
  const lowerText = text.toLowerCase();
  return keywords.some(keyword => lowerText.includes(keyword.toLowerCase()));
}

/**
 * Extract brand from text
 */
function extractBrand(text) {
  if (!text) return '';

  const knownBrands = [
    'Rolex', 'Omega', 'Tudor', 'Cartier', 'Patek Philippe', 'Audemars Piguet',
    'TAG Heuer', 'Breitling', 'IWC', 'Seiko', 'Citizen', 'Longines',
    'Jaeger-LeCoultre', 'Panerai', 'Hublot', 'Richard Mille', 'Vacheron Constantin',
    'A. Lange & Söhne', 'Zenith', 'Grand Seiko', 'Oris', 'Bell & Ross',
    'Baume & Mercier', 'Chopard', 'Montblanc', 'Tissot', 'Hamilton', 'Swatch'
  ];

  for (const brand of knownBrands) {
    if (text.toLowerCase().includes(brand.toLowerCase())) {
      return brand;
    }
  }

  return '';
}

// ============================================================================
// DATE UTILITIES
// ============================================================================

/**
 * Get current timestamp
 */
function getTimestamp() {
  return new Date();
}

/**
 * Format date
 */
function formatDate(date) {
  if (!(date instanceof Date)) return '';
  return Utilities.formatDate(date, Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');
}

/**
 * Get date difference in days
 */
function getDaysDifference(date1, date2) {
  const oneDay = 24 * 60 * 60 * 1000;
  return Math.round(Math.abs((date1 - date2) / oneDay));
}

// ============================================================================
// SETTINGS MANAGEMENT
// ============================================================================

/**
 * Get all system settings as object
 */
function getSystemSettings() {
  const data = getSheetData(SHEET_NAMES.SETTINGS);
  const settings = {};

  data.forEach(row => {
    settings[row['Setting Name']] = row['Value'];
  });

  return settings;
}

/**
 * Get specific setting value
 */
function getSetting(settingName, defaultValue = null) {
  const settings = getSystemSettings();
  return settings[settingName] || defaultValue;
}

/**
 * Update setting value
 */
function updateSetting(settingName, value) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.SETTINGS);
  if (!sheet) return false;

  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const nameIndex = headers.indexOf('Setting Name');
  const valueIndex = headers.indexOf('Value');
  const modifiedIndex = headers.indexOf('Last Modified');

  for (let i = 1; i < data.length; i++) {
    if (data[i][nameIndex] === settingName) {
      sheet.getRange(i + 1, valueIndex + 1).setValue(value);
      sheet.getRange(i + 1, modifiedIndex + 1).setValue(new Date());
      return true;
    }
  }

  return false;
}

// ============================================================================
// LOGGING
// ============================================================================

/**
 * Log action to system log
 */
function logAction(functionName, details, status, errorMessage = '') {
  try {
    const sheet = getOrCreateSheet(SHEET_NAMES.SYSTEM_LOG);

    const row = [
      new Date(),
      functionName,
      'LOG',
      details,
      status,
      errorMessage
    ];

    sheet.appendRow(row);

    // Keep only last 1000 rows
    const lastRow = sheet.getLastRow();
    if (lastRow > 1001) {
      sheet.deleteRows(2, lastRow - 1001);
    }
  } catch (e) {
    console.error('Failed to log action: ' + e.toString());
  }
}

/**
 * Log error
 */
function logError(functionName, error) {
  const errorMessage = error.toString();
  logAction(functionName, 'Error occurred', 'ERROR', errorMessage);
  console.error(`[${functionName}] ${errorMessage}`);
}

// ============================================================================
// NOTIFICATION UTILITIES
// ============================================================================

/**
 * Send email notification for hot deals
 */
function sendHotDealNotification(watchData) {
  const email = getSetting('notification_email', '');
  if (!email) return;

  const subject = `🔥 HOT DEAL ALERT: ${watchData.brand} ${watchData.model}`;

  const body = `
A hot deal has been identified!

Watch: ${watchData.brand} ${watchData.model}
Reference: ${watchData.reference}
Ask Price: ${formatCurrency(watchData.askPrice)}
Offer Target: ${formatCurrency(watchData.offerTarget)}
Potential Profit: ${formatCurrency(watchData.potentialProfit)}
Profit Margin: ${formatPercentage(watchData.profitMargin)}

Grade: ${watchData.grade}
Fake Risk: ${watchData.fakeRiskScore}
Velocity: ${watchData.velocityScore} (${watchData.daysToSell} days)

Deal Classification: ${watchData.dealClassification}

Check your Quantum Watch Analyzer for full details!
  `;

  try {
    MailApp.sendEmail(email, subject, body);
    logAction('sendHotDealNotification', 'Hot deal email sent for Watch ID: ' + watchData.watchID, 'SUCCESS');
  } catch (e) {
    logError('sendHotDealNotification', e);
  }
}

/**
 * Show toast notification
 */
function showToast(message, title = 'Quantum Watch Analyzer', timeout = 5) {
  SpreadsheetApp.getActiveSpreadsheet().toast(message, title, timeout);
}

/**
 * Show alert dialog
 */
function showAlert(message, title = 'Quantum Watch Analyzer') {
  SpreadsheetApp.getUi().alert(title, message, SpreadsheetApp.getUi().ButtonSet.OK);
}

/**
 * Show confirmation dialog
 */
function showConfirmation(message, title = 'Quantum Watch Analyzer') {
  const ui = SpreadsheetApp.getUi();
  const response = ui.alert(title, message, ui.ButtonSet.YES_NO);
  return response === ui.Button.YES;
}
