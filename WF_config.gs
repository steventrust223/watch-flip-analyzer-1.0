/**
 * ⚡⌚ Quantum Watch Analyzer Pro – Ultimate Edition 1.0
 * WF_config.gs - Configuration & Constants
 *
 * This file contains all system configuration, constants, and settings
 */

// ============================================================================
// SHEET NAMES
// ============================================================================

const SHEET_NAMES = {
  // Import Sheets
  IMPORT_CHRONO24: 'IMPORT_CHRONO24',
  IMPORT_EBAY: 'IMPORT_EBAY',
  IMPORT_FB: 'IMPORT_FB',
  IMPORT_OTHER: 'IMPORT_OTHER',

  // Core Sheets
  MASTER_DATABASE: 'MASTER_DATABASE',
  WATCH_ANALYZER: 'WATCH_ANALYZER',
  GRADING_ENGINE: 'GRADING_ENGINE',
  FAKE_RISK_ENGINE: 'FAKE_RISK_ENGINE',
  MARKET_VELOCITY: 'MARKET_VELOCITY',
  REPAIR_COST_ENGINE: 'REPAIR_COST_ENGINE',
  BUYBACK_MATCHING: 'BUYBACK_MATCHING',
  LEAD_SCORING: 'LEAD_SCORING',
  VERDICT: 'VERDICT',

  // Supporting Sheets
  LEADS_TRACKER: 'LEADS_TRACKER',
  POST_SALE_TRACKER: 'POST_SALE_TRACKER',
  DASHBOARD_ANALYTICS: 'DASHBOARD_ANALYTICS',
  SETTINGS: 'SETTINGS',
  SYSTEM_LOG: 'SYSTEM_LOG'
};

// ============================================================================
// SHEET HEADERS
// ============================================================================

const HEADERS = {
  IMPORT_CHRONO24: [
    'Timestamp', 'Import ID', 'Listing URL', 'Brand', 'Model', 'Reference',
    'Year', 'Condition', 'Price', 'Currency', 'Seller Name', 'Seller Rating',
    'Location', 'Description', 'Box', 'Papers', 'Movement Type', 'Case Size',
    'Case Material', 'Dial Color', 'Bracelet Material', 'Photo Count',
    'Service History', 'Notes', 'Status'
  ],

  IMPORT_EBAY: [
    'Timestamp', 'Import ID', 'Listing URL', 'Brand', 'Model', 'Reference',
    'Year', 'Condition', 'Price', 'Currency', 'Seller Name', 'Seller Rating',
    'Location', 'Description', 'Box', 'Papers', 'Movement Type', 'Case Size',
    'Case Material', 'Dial Color', 'Bracelet Material', 'Photo Count',
    'Service History', 'Notes', 'Status'
  ],

  IMPORT_FB: [
    'Timestamp', 'Import ID', 'Listing URL', 'Brand', 'Model', 'Reference',
    'Year', 'Condition', 'Price', 'Currency', 'Seller Name', 'Seller Rating',
    'Location', 'Description', 'Box', 'Papers', 'Movement Type', 'Case Size',
    'Case Material', 'Dial Color', 'Bracelet Material', 'Photo Count',
    'Service History', 'Notes', 'Status'
  ],

  IMPORT_OTHER: [
    'Timestamp', 'Import ID', 'Source', 'Listing URL', 'Brand', 'Model', 'Reference',
    'Year', 'Condition', 'Price', 'Currency', 'Seller Name', 'Seller Rating',
    'Location', 'Description', 'Box', 'Papers', 'Movement Type', 'Case Size',
    'Case Material', 'Dial Color', 'Bracelet Material', 'Photo Count',
    'Service History', 'Notes', 'Status'
  ],

  MASTER_DATABASE: [
    'Watch ID', 'Source', 'Import ID', 'Timestamp', 'Listing URL',
    'Brand', 'Model', 'Reference', 'Year', 'Condition Stated',
    'Ask Price', 'Currency', 'Ask Price USD', 'Seller Name', 'Seller Rating',
    'Location', 'Description', 'Box', 'Papers', 'Movement Type',
    'Case Size', 'Case Material', 'Dial Color', 'Bracelet Material',
    'Photo Count', 'Service History', 'Notes', 'Status', 'Sync Date'
  ],

  WATCH_ANALYZER: [
    'Watch ID', 'Brand', 'Model', 'Reference', 'Ask Price USD',
    'Condition Analysis', 'Scratches Level', 'Crystal Condition', 'Bezel Condition',
    'Movement Condition', 'Bracelet Wear', 'Accuracy Noted', 'Service History',
    'Box Papers Status', 'Photo Quality', 'Description Quality',
    'Seller Rating', 'Analysis Date'
  ],

  GRADING_ENGINE: [
    'Watch ID', 'Brand', 'Model', 'Condition Points', 'Crystal Points',
    'Bezel Points', 'Movement Points', 'Bracelet Points', 'Service Points',
    'Box Papers Points', 'Total Points', 'Grade', 'Grade Notes', 'Confidence Level'
  ],

  FAKE_RISK_ENGINE: [
    'Watch ID', 'Brand', 'Model', 'Reference', 'Ask Price USD',
    'Price Too Low Flag', 'Reference Mismatch Flag', 'Dial Issues Flag',
    'Seller Reputation Flag', 'Missing Photos Flag', 'Description Issues Flag',
    'Watermark Triggers', 'Total Risk Points', 'Fake Probability Score',
    'Risk Indicator', 'Risk Flags', 'Analysis Notes'
  ],

  MARKET_VELOCITY: [
    'Watch ID', 'Brand', 'Model', 'Reference', 'Price Range',
    'Brand Velocity Score', 'Model Liquidity Score', 'Price Range Liquidity',
    'Seasonal Factor', 'Total Velocity Score', 'Velocity Tier',
    'Days to Sell Estimate', 'Exit Risk Level', 'Notes'
  ],

  REPAIR_COST_ENGINE: [
    'Watch ID', 'Brand', 'Model', 'Movement Type',
    'Crystal Replacement Cost', 'Crown Replacement Cost', 'Bezel Repair Cost',
    'Full Service Cost', 'Band Replacement Cost', 'Battery Cost',
    'Pressure Testing Cost', 'Other Repairs Cost', 'Total Repair Cost',
    'Repair Notes'
  ],

  BUYBACK_MATCHING: [
    'Watch ID', 'Brand', 'Model', 'Reference', 'Grade',
    'Base Buyback Value', 'Crystal Deduction', 'Band Wear Deduction',
    'Aftermarket Deduction', 'No Box Deduction', 'No Papers Deduction',
    'Movement Issues Deduction', 'Total Deductions', 'Net Buyback Value',
    'Buyback Partner', 'Buyback Confidence', 'Notes'
  ],

  LEAD_SCORING: [
    'Watch ID', 'Brand', 'Model', 'Ask Price USD', 'Estimated Resale',
    'Repair Cost', 'Fake Risk Score', 'Velocity Score', 'Grade',
    'Profit Potential', 'Profit Margin %', 'Buyback Fallback',
    'Total Lead Score', 'Lead Tier', 'Hot Seller Alert'
  ],

  VERDICT: [
    'Watch ID', 'Brand', 'Model', 'Reference', 'Source', 'Ask Price USD',
    'Grade', 'Fake Risk Score', 'Risk Indicator', 'Market Value',
    'Repair Cost', 'Velocity Score', 'Velocity Tier', 'Days to Sell',
    'Buyback Value', 'MAO', 'Offer Target', 'Potential Profit',
    'Profit Margin %', 'Deal Classification', 'Hot Seller Alert',
    'Key Flags', 'Action Recommended', 'Analysis Date'
  ],

  LEADS_TRACKER: [
    'Watch ID', 'Brand', 'Model', 'Seller Name', 'Seller Contact',
    'Initial Contact Date', 'Last Contact Date', 'Contact Count',
    'Current Status', 'Ask Price', 'Our Offer', 'Counter Offer',
    'Deal Stage', 'Next Action', 'Notes'
  ],

  POST_SALE_TRACKER: [
    'Watch ID', 'Brand', 'Model', 'Purchase Price', 'Purchase Date',
    'Repair Cost', 'Total Investment', 'Sale Price', 'Sale Date',
    'Sale Platform', 'Actual Profit', 'Actual Margin %', 'Days Held',
    'vs Predicted Profit', 'vs Predicted Days', 'Notes'
  ],

  DASHBOARD_ANALYTICS: [
    'Metric', 'Value', 'Period', 'Last Updated'
  ],

  SETTINGS: [
    'Setting Name', 'Value', 'Data Type', 'Description', 'Last Modified'
  ],

  SYSTEM_LOG: [
    'Timestamp', 'Function', 'Action', 'Details', 'Status', 'Error Message'
  ]
};

// ============================================================================
// GRADING SYSTEM
// ============================================================================

const GRADING = {
  GRADES: ['A', 'A-', 'B+', 'B', 'C', 'D', 'DOA'],

  THRESHOLDS: {
    'A': 95,
    'A-': 85,
    'B+': 75,
    'B': 65,
    'C': 50,
    'D': 35,
    'DOA': 0
  },

  WEIGHTS: {
    condition: 25,
    crystal: 15,
    bezel: 10,
    movement: 20,
    bracelet: 10,
    service: 10,
    boxPapers: 10
  }
};

// ============================================================================
// FAKE RISK SCORING
// ============================================================================

const FAKE_RISK = {
  THRESHOLDS: {
    HIGH: 70,      // 70-100: Red flag
    MEDIUM: 40,    // 40-69: Yellow flag
    LOW: 0         // 0-39: Green (safe)
  },

  WEIGHTS: {
    priceTooLow: 25,
    referenceMismatch: 20,
    dialIssues: 15,
    sellerReputation: 15,
    missingPhotos: 10,
    descriptionIssues: 10,
    watermarkTriggers: 5
  },

  TRIGGERS: {
    PRICE_DISCOUNT_THRESHOLD: 0.50, // 50% below market = suspicious
    MIN_PHOTOS: 4,
    SELLER_RATING_MIN: 3.5,
    SUSPICIOUS_KEYWORDS: [
      'homage', 'tribute', 'style', 'inspired', 'AAA', 'replica',
      'factory', 'noob', 'clean factory', 'VSF', 'ZF'
    ]
  }
};

// ============================================================================
// MARKET VELOCITY
// ============================================================================

const VELOCITY = {
  TIERS: {
    'A': 80,   // Hot sellers
    'B': 60,   // Good liquidity
    'C': 40,   // Moderate
    'D': 0     // Slow movers
  },

  BRAND_MULTIPLIERS: {
    'Rolex': 1.3,
    'Omega': 1.2,
    'Tudor': 1.2,
    'Cartier': 1.15,
    'Patek Philippe': 1.1,
    'Audemars Piguet': 1.1,
    'TAG Heuer': 1.0,
    'Breitling': 1.0,
    'IWC': 1.0,
    'Seiko': 0.9,
    'Citizen': 0.8,
    'default': 0.85
  },

  PRICE_RANGE_VELOCITY: {
    'under_500': 90,
    '500_1000': 85,
    '1000_2500': 80,
    '2500_5000': 75,
    '5000_10000': 65,
    '10000_25000': 55,
    'over_25000': 40
  }
};

// ============================================================================
// REPAIR COSTS
// ============================================================================

const REPAIR_COSTS = {
  CRYSTAL: {
    'mineral': 50,
    'sapphire': 150,
    'sapphire_ar': 200
  },

  CROWN: {
    'standard': 75,
    'screw_down': 125,
    'signed': 200
  },

  BEZEL: {
    'polish': 100,
    'replacement': 300,
    'ceramic_replacement': 500
  },

  SERVICE: {
    'quartz': 150,
    'automatic_basic': 400,
    'automatic_luxury': 800,
    'chronograph': 1200,
    'complicated': 2000
  },

  BAND: {
    'leather': 100,
    'rubber': 75,
    'steel_aftermarket': 150,
    'steel_oem': 400,
    'gold_plated': 300,
    'solid_gold': 2000
  },

  BATTERY: 25,
  PRESSURE_TEST: 50
};

// ============================================================================
// BUYBACK PARTNERS
// ============================================================================

const BUYBACK = {
  PARTNERS: {
    'WatchBox': {
      brandMultipliers: {
        'Rolex': 0.75,
        'Omega': 0.70,
        'Patek Philippe': 0.72,
        'Audemars Piguet': 0.72,
        'default': 0.65
      }
    },
    'CrownAndCaliber': {
      brandMultipliers: {
        'Rolex': 0.73,
        'Omega': 0.68,
        'Tudor': 0.70,
        'default': 0.63
      }
    },
    'BobsWatches': {
      brandMultipliers: {
        'Rolex': 0.78,
        'Tudor': 0.72,
        'default': 0.60
      }
    }
  },

  DEDUCTIONS: {
    scratchedCrystal: 100,
    heavyBandWear: 200,
    aftermarketParts: 300,
    noBox: 150,
    noPapers: 200,
    movementIssues: 500,
    DOA: 'DECLINE'
  }
};

// ============================================================================
// PROFIT TARGETS
// ============================================================================

const PROFIT_TARGETS = {
  MIN_PROFIT_AMOUNT: 500,
  MIN_PROFIT_MARGIN: 0.20,  // 20%
  TARGET_MARGIN: 0.35,       // 35%
  HOT_DEAL_MARGIN: 0.50,     // 50%

  DEAL_CLASSIFICATIONS: {
    HOT: {
      minMargin: 0.50,
      minProfit: 1000,
      maxVelocity: 30,  // days
      maxFakeRisk: 30
    },
    SOLID: {
      minMargin: 0.35,
      minProfit: 500,
      maxVelocity: 60,
      maxFakeRisk: 40
    },
    MARGINAL: {
      minMargin: 0.20,
      minProfit: 300,
      maxVelocity: 90,
      maxFakeRisk: 50
    },
    PASS: {
      // Anything below MARGINAL
    }
  }
};

// ============================================================================
// UI COLORS
// ============================================================================

const COLORS = {
  HEADER_BG: '#1a237e',
  HEADER_TEXT: '#ffffff',

  GRADE_COLORS: {
    'A': '#1b5e20',
    'A-': '#388e3c',
    'B+': '#689f38',
    'B': '#afb42b',
    'C': '#f57c00',
    'D': '#d32f2f',
    'DOA': '#000000'
  },

  RISK_COLORS: {
    'RED': '#d32f2f',
    'YELLOW': '#f57c00',
    'GREEN': '#388e3c'
  },

  DEAL_COLORS: {
    'HOT': '#1b5e20',
    'SOLID': '#388e3c',
    'MARGINAL': '#f57c00',
    'PASS': '#757575'
  },

  ROW_BANDING: {
    odd: '#f5f5f5',
    even: '#ffffff'
  }
};

// ============================================================================
// SETTINGS DEFAULTS
// ============================================================================

const DEFAULT_SETTINGS = {
  'currency_conversion_usd_eur': { value: '0.92', type: 'number', desc: 'EUR to USD conversion rate' },
  'currency_conversion_usd_gbp': { value: '0.79', type: 'number', desc: 'GBP to USD conversion rate' },
  'auto_sync_enabled': { value: 'TRUE', type: 'boolean', desc: 'Enable automatic sync' },
  'min_profit_target': { value: '500', type: 'number', desc: 'Minimum profit target in USD' },
  'target_margin': { value: '0.35', type: 'number', desc: 'Target profit margin (0.35 = 35%)' },
  'max_fake_risk_score': { value: '40', type: 'number', desc: 'Maximum acceptable fake risk score' },
  'notification_email': { value: '', type: 'string', desc: 'Email for hot deal notifications' },
  'enable_buyback_matching': { value: 'TRUE', type: 'boolean', desc: 'Enable buyback partner matching' }
};

// ============================================================================
// MESSAGING TEMPLATES
// ============================================================================

const MESSAGE_TEMPLATES = {
  NEGOTIATION: "Hi {sellerName}, I'm interested in your {brand} {model}. Would you consider {offerAmount}? I can meet locally and pay cash today.",

  LOWBALL: "Hello, I saw your {brand} {model} listing. I'm a collector looking for a project watch. Would you take {offerAmount} cash?",

  CONDITION_ANGLE: "Hi {sellerName}, I noticed the {conditionIssue} on your {brand} {model}. I'm still interested but would need to factor in repair costs. Would {offerAmount} work for you?",

  QUICK_PICKUP: "Hi, I'm very interested in your {brand} {model}. I can come pick it up today with cash in hand. Would you accept {offerAmount}?",

  BUNDLE_DISCOUNT: "Hello, I see you have multiple watches listed. I'm interested in your {brand} {model}. If you're looking to sell quickly, I can offer {offerAmount} cash today.",

  SERIOUS_BUYER: "Hi {sellerName}, I'm a serious buyer looking for a {brand} {model}. Your listing caught my eye. My budget is around {offerAmount}. Let me know if you'd be interested in discussing."
};

// ============================================================================
// SYSTEM METADATA
// ============================================================================

const SYSTEM_INFO = {
  NAME: 'Quantum Watch Analyzer Pro',
  VERSION: '1.0',
  BUILD: 'Ultimate Edition',
  AUTHOR: 'Claude Code',
  BUILD_DATE: new Date().toISOString().split('T')[0]
};
