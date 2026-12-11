export const translations = {
  tags: {
    accounting: "accounting",
    anomalyDetection: "anomaly detection",
    audit: "audit",
  },
  rules: {
    UNUSUAL_JOURNAL_ENTRY: "Unusual journal entry",
    SUPPLIER_IBAN_CHANGE: "Supplier bank account change",
    UNPUBLISHED_SUPPLIER_IBAN: "Unpublished supplier bank account",
    SUSPICIOUS_SUPPLIER_PAYMENT: "Suspicious supplier payment",
    UNRECORDED_LIABILITY: "Possible unrecorded liability",
    MARGIN_DETERIORATION: "Margin drop",
    FINANCIAL_WEAKNESS: "Financial weakness",
    RATIO_ANOMALY: "Ratio jump",
    CONTRACT_PRICE_MISMATCH: "Price differs from contract",
  },
  severity: {
    HIGH: "High",
    MEDIUM: "Medium",
    LOW: "Low",
  },
  status: {
    OPEN: "Open",
    INVESTIGATING: "Investigating",
    RESOLVED_VALID: "Checked, all fine",
    CONFIRMED_ISSUE: "Confirmed issue",
  },
  subKind: {
    WEEKEND_POSTING: "Posted on a weekend",
    ROUND_AMOUNT: "Large round amount",
    STATISTICAL_OUTLIER: "Far above the usual amount",
    UNUSUAL_ACCOUNT_SIDE: "Unusual debit or credit side",
    IBAN_CHANGED: "New bank account",
    IBAN_NOT_PUBLISHED: "Account not on the published list",
    SPLIT_BELOW_THRESHOLD: "Split below the approval limit",
    RAPID_DUPLICATE_AMOUNT: "Same amount twice",
    POST_CUTOFF_BILL: "Bill recorded after period end",
    POST_CUTOFF_BANK_OUTFLOW: "Payment after period end",
    GROSS_MARGIN_DROP: "Gross margin down",
    OPERATING_MARGIN_DROP: "Operating margin down",
    NET_MARGIN_DROP: "Net margin down",
    LOW_QUICK_RATIO_L2: "Quick ratio below 1",
    NEGATIVE_EQUITY: "Negative equity",
    HIGH_DEBT_RATIO: "High debt ratio",
    PERIOD_RATIO_SPIKE: "Sharp ratio move",
    CONTRACT_PRICE_ABOVE: "Billed above contract",
    CONTRACT_PRICE_BELOW: "Billed below contract",
    CONTRACT_ITEM_MISSING: "Item not in the contract",
  },
  metric: {
    GROSS_MARGIN: "Gross margin",
    OPERATING_MARGIN: "Operating margin",
    NET_MARGIN: "Net margin",
    QUICK_RATIO_L2: "Quick ratio (L2)",
    TOTAL_EQUITY: "Total equity",
    DEBT_RATIO: "Debt ratio",
    CASH_RATIO: "Cash ratio",
    CURRENT_RATIO: "Current ratio",
    EQUITY_RATIO: "Equity ratio",
    ASSET_TURNOVER: "Asset turnover",
  },
  weekday: {
    SUNDAY: "Sunday",
    MONDAY: "Monday",
    TUESDAY: "Tuesday",
    WEDNESDAY: "Wednesday",
    THURSDAY: "Thursday",
    FRIDAY: "Friday",
    SATURDAY: "Saturday",
  },
  side: {
    DEBIT: "Debit",
    CREDIT: "Credit",
  },
  findings: {
    UNUSUAL_JOURNAL_ENTRY: {
      title: "Unusual journal entry",
      summary:
        "Entry {{entryNumber}} on {{entryDate}} for {{amount}} trips {{kindCount}} check(s).",
    },
    SUPPLIER_IBAN_CHANGE: {
      title: "Supplier bank account changed",
      summary:
        "Bill {{billNumber}} from {{supplierName}} names account {{newIban}}; earlier bills used {{previousIban}}. Confirm the change with the supplier by phone before paying.",
    },
    UNPUBLISHED_SUPPLIER_IBAN: {
      title: "Bill pays an unpublished bank account",
      summary:
        "Bill {{billNumber}} from {{supplierName}} names account {{newIban}}, which is not on the supplier's published account list (checked {{verifiedOn}}). Pay only to a published account, or you may owe the supplier's VAT yourself.",
    },
    SUSPICIOUS_SUPPLIER_PAYMENT: {
      title: "Suspicious supplier payment",
      summarySplit:
        "{{billCount}} bills from {{supplierName}} within {{windowDays}} days total {{combinedAmount}}; each stays below the approval limit of {{threshold}}.",
      summaryDuplicate:
        "{{supplierName}} billed {{amount}} twice within {{windowDays}} days ({{billNumber}}).",
    },
    UNRECORDED_LIABILITY: {
      title: "Possible unrecorded liability",
      summaryBill:
        "Bill {{billNumber}} from {{supplierName}} is dated {{issueDate}} but was recorded on {{recordedDate}}, after the period ended on {{periodTo}}.",
      summaryBank:
        "Payment of {{amount}} to {{counterparty}} on {{recordedDate}} may belong to the period ending {{periodTo}} without a matching bill or accrual.",
    },
    MARGIN_DETERIORATION: {
      title: "Margin dropped",
      summary:
        "{{metric}} fell from {{prior}} to {{current}} ({{deltaBps}} basis points).",
    },
    FINANCIAL_WEAKNESS: {
      title: "Financial weakness",
      summaryQuickRatio:
        "Quick ratio (L2) is {{current}}, below {{threshold}}: short-term assets do not cover short-term debts.",
      summaryNegativeEquity:
        "Equity is negative at {{current}}: liabilities exceed assets.",
      summaryDebtRatio: "Debt ratio is {{current}}, above {{threshold}}.",
    },
    RATIO_ANOMALY: {
      title: "Sharp ratio move",
      summary:
        "{{metric}} moved from {{prior}} to {{current}} ({{deltaPercent}} change) compared with the previous period.",
    },
    CONTRACT_PRICE_MISMATCH: {
      title: "Price differs from the contract",
      summary:
        "{{documentNumber}} for {{counterparty}} bills {{lineDescription}} at {{billedPrice}}; contract {{contractNumber}} agrees {{agreedPrice}}. Impact {{amount}}.",
      summaryNotInContract:
        "{{documentNumber}} for {{counterparty}} bills {{lineDescription}} at {{billedPrice}}, an item contract {{contractNumber}} does not cover.",
    },
  },
  evidence: {
    agreedPrice: "Agreed price",
    billedPrice: "Billed price",
    contractNumber: "Contract",
    documentNumber: "Document",
    lineDescription: "Item",
    quantity: "Quantity",
    account: "Account",
    amount: "Amount",
    billNumber: "Bill",
    billNumbers: "Bills",
    changeBps: "Change (basis points)",
    changePercent: "Change",
    combinedAmount: "Combined amount",
    counterparty: "Counterparty",
    current: "Current",
    dayOfWeek: "Weekday",
    entryDate: "Entry date",
    entryNumber: "Entry",
    historicalCount: "Earlier postings",
    issueDate: "Bill date",
    mean: "Average",
    median: "Median",
    metric: "Metric",
    newIban: "New bank account",
    verifiedOn: "Register checked on",
    previousBill: "Earlier bill",
    previousIban: "Earlier bank account",
    prior: "Previous",
    recordedDate: "Recorded on",
    side: "Side",
    stddev: "Standard deviation",
    supplier: "Supplier",
    supplierTaxId: "Supplier tax ID",
    threshold: "Limit",
    windowDays: "Window (days)",
    zScore: "Z-score",
  },
  fields: {
    approvalThreshold: "Approval limit",
    companyId: "Company",
    currency: "Currency",
    existingFindings: "Already known",
    finding: "Finding",
    findingId: "Finding",
    findings: "Findings",
    newFindings: "New findings",
    periodFrom: "From",
    periodTo: "To",
    previousStatus: "Previous status",
    profileConfigured: "Country profile set up",
    profileId: "Country profile",
    resolutionNote: "Note",
    ruleCode: "Check",
    scannedRules: "Checks run",
    severity: "Severity",
    skippedRules: "Checks skipped",
    status: "Status",
    summary: "Summary",
    targetStatus: "New status",
    total: "Total",
  },
  placeholders: {
    approvalThreshold: "5000",
    periodFrom: "2026-01-01",
    periodTo: "2026-12-31",
    resolutionNote: "What you checked and what you found",
  },
  list: {
    title: "Audit checks",
    titleShort: "Audit checks",
    description:
      "Scan the books for weekend postings, changed supplier bank accounts, split bills, late liabilities and falling margins. Every finding links to its evidence.",
    success: "Findings loaded",
    pickCompany: "Pick a company to see its audit findings.",
    scanAction: "Run audit scan",
    reviewAction: "Review",
    back: "Back",
    allRules: "All checks",
    allSeverities: "All severities",
    allStatuses: "All statuses",
    openHigh: "Open, high",
    openMedium: "Open, medium",
    openLow: "Open, low",
    investigating: "Investigating",
    resolvedValid: "Checked, all fine",
    confirmedIssues: "Confirmed issues",
    empty: "No findings. Run a scan for a period to check the books.",
    truncatedNotice:
      "Showing {{shown}} of {{total}} findings. Narrow the filters to see the rest.",
    draftTitle: "Draft thresholds",
    draftNotice:
      "The limits behind these checks are drafts for your country. Have your accountant confirm them before you rely on a clean result.",
    notConfiguredTitle: "Not configured",
    notConfiguredCountry:
      "Audit checks are not configured for this company's country yet.",
    notConfiguredCurrency:
      "Audit checks are not configured for this company's currency yet.",
    periodLabel: "Period",
    detectedLabel: "Found on",
    reviewedAtLabel: "Reviewed on",
    resolutionNoteLabel: "Review note",
    affectedAccountsTitle: "Accounts behind the change",
    deltaLabel: "Change",
  },
  scan: {
    title: "Run audit scan",
    titleShort: "Audit scan",
    description:
      "Run all audit checks for a period. A finding you already reviewed is never reopened or duplicated.",
    success: "Audit scan finished",
  },
  resolve: {
    title: "Review audit finding",
    titleShort: "Review finding",
    description:
      "Set the outcome of a finding with a note. Every change keeps who made it and when.",
    success: "Finding updated",
  },
  errors: {
    validation: {
      title: "Invalid input",
      description: "Check the fields and try again.",
    },
    unauthorized: {
      title: "Not signed in",
      description: "Sign in to see audit checks.",
    },
    forbidden: {
      title: "Access denied",
      description:
        "You do not have permission for this company's audit checks.",
    },
    notFound: {
      title: "Not found",
      description: "The audit finding was not found.",
    },
    conflict: {
      title: "Conflict",
      description: "The finding changed in the meantime. Reload and try again.",
    },
    network: {
      title: "Network error",
      description: "The server cannot be reached. Try again.",
    },
    server: {
      title: "Server error",
      description: "The audit checks failed unexpectedly.",
    },
    unknown: {
      title: "Unexpected error",
      description: "An unexpected error occurred.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes before leaving.",
    },
    findingNotFound: "The audit finding was not found for this company.",
    invalidPeriod: "The start date must be on or before the end date.",
    periodTooLong: "A scan covers at most 10 years.",
    noChange: "The finding already has this status.",
    noteRequired: "Write a note about what you checked.",
    notConfiguredCountry:
      "Audit checks are not configured for this company's country yet.",
    notConfiguredCurrency:
      "Audit checks are not configured for this company's currency yet.",
  },
};
