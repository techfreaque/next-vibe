export const translations = {
  title: "Financial Statement Notes & Profit Disposition",
  titleShort: "Statement Notes",
  description:
    "Auto-populated financial statement notes and profit/loss disposition draft assembled from posted ledger balances, fixed assets, equity roll-forward, and tax configuration.",
  saveTitle: "Save Financial Statement Notes Draft",
  saveTitleShort: "Save Notes",
  saveDescription:
    "Record accounting policy narratives, contingencies, and profit/loss disposition proposal for accountant review and competent-body approval.",
  status: {
    draft: "Draft",
    reviewed: "Reviewed",
  },
  fields: {
    companyId: {
      label: "Company",
      description: "Company whose financial statement notes to assemble",
      placeholder: "Select a company",
    },
    fiscalYear: {
      label: "Fiscal year",
      description: "Fiscal year to assemble notes and profit disposition for",
      placeholder: "2026",
    },
    currency: {
      label: "Currency",
      placeholder: "Automatic",
    },
    status: {
      label: "Draft status",
      description: "Review state of the statement notes draft",
    },
    expectedRevision: {
      label: "Expected revision",
    },
    accountingPoliciesSummary: {
      label: "Accounting policies summary",
      description:
        "Basis of preparation, valuation methods, depreciation policy, and revenue recognition rules",
      placeholder:
        "Describe measurement bases, depreciation methods, inventory valuation, and foreign currency translation policies...",
    },
    goingConcernNote: {
      label: "Going concern assessment",
      description:
        "Management assessment of the entity's ability to continue as a going concern",
      placeholder:
        "Confirm whether financial statements are prepared on a going concern basis and note any material uncertainties...",
    },
    subsequentEventsNote: {
      label: "Subsequent events",
      description:
        "Material adjusting or non-adjusting events occurring after the balance sheet date",
      placeholder:
        "Note any material events between fiscal year-end and statement preparation date...",
    },
    contingentLiabilitiesNote: {
      label: "Contingent liabilities & off-balance-sheet commitments",
      description:
        "Guarantees, pending litigation, lease commitments, or pledges not recognized on the balance sheet",
      placeholder:
        "Disclose guarantees, pledges, pending legal disputes, or off-balance-sheet obligations...",
    },
    profitDispositionResolution: {
      label: "Profit / loss disposition proposal (Account 431)",
      description:
        "Proposed allocation of net result to legal reserve, retained earnings, dividends, or loss coverage",
    },
  },
  response: {
    disclaimer: "Statutory notice",
    entity: "Entity metadata",
    governance: "Periods & governance",
    keyBalances: "Key financial position balances",
    fixedAssets: "Fixed assets schedule",
    equitySummary: "Equity roll-forward summary",
    persistedNote: "Persisted draft notes",
    markdownExport: "Markdown draft export",
    jsonExport: "JSON draft package",
    id: "Note ID",
    companyId: "Company ID",
    fiscalYear: "Fiscal year",
    status: "Status",
    revision: "Revision",
    updatedAt: "Last updated",
  },
  widget: {
    selectCompany:
      "Select a company to assemble its financial statement notes and profit disposition draft.",
    back: "Back",
    editNotes: "Edit notes & disposition",
    openEquityChanges: "Open Equity Changes",
    openStatements: "Statutory Statements",
    downloadMarkdown: "Download Markdown",
    copyMarkdown: "Copy Markdown",
    copiedMarkdown: "Markdown copied",
    downloadJson: "Download JSON",
    copyJson: "Copy JSON",
    copiedJson: "JSON copied",
    copyFailed: "Could not copy to clipboard. Try again.",
    disclaimerTitle: "Draft statement notes — pending review & approval",
    disclaimerBody:
      "Draft financial statement notes and profit-disposition schedule generated for accountant review and competent-body approval. Not a certified statutory filing.",
    sectionEntity: "1. Entity identification & reporting framework",
    sectionPolicies: "2. Significant accounting policies & going concern",
    sectionBalances: "3. Statement of financial position key balances",
    sectionFixedAssets: "4. Fixed assets & accumulated depreciation",
    sectionEquity: "5. Equity roll-forward summary",
    sectionDisposition: "6. Profit / loss disposition proposal (Account 431)",
    sectionContingencies: "7. Subsequent events & contingent liabilities",
    sectionMarkdownPreview: "Structured Markdown draft preview",
    companyName: "Entity name",
    countryProfile: "Country profile",
    framework: "Reporting framework",
    currency: "Reporting currency",
    fiscalWindow: "Fiscal year period",
    taxRegime: "Active tax regime",
    taxId: "Tax ID",
    registrationNumber: "Registration number",
    vatNumber: "VAT ID",
    address: "Registered address",
    notRecorded: "Not recorded",
    periodsSummary: "Accounting periods",
    periodsValue:
      "{{closed}} closed / {{locked}} locked / {{open}} open (total {{total}})",
    draftEntries: "Unposted draft entries",
    governanceWarning:
      "Review open governance items before finalizing statutory statements: {{openPeriods}} open period(s), {{drafts}} unposted draft entry(ies).",
    cashAndBank: "Cash & bank",
    accountsReceivable: "Accounts receivable",
    inventory: "Inventory",
    fixedAssetsNet: "Fixed assets (net)",
    accountsPayable: "Accounts payable",
    totalDebt: "Short & long-term debt",
    totalAssets: "Total assets",
    totalLiabilities: "Total liabilities",
    totalEquity: "Total equity",
    totalRevenue: "Total revenue",
    totalExpenses: "Total expenses",
    netIncome: "Net profit / (loss)",
    assetRegisterCount: "Registered assets",
    assetRegisterActive: "Active / commissioned",
    assetRegisterRetired: "Retired",
    registerGross: "Register acquisition cost",
    registerAccumDepr: "Register accumulated depreciation",
    registerNetBook: "Register net book value",
    glGross: "GL fixed assets gross",
    glAccumDepr: "GL accumulated depreciation",
    glNetBook: "GL fixed assets net",
    openingEquity: "Opening equity",
    capitalMovements: "Capital movements",
    dividendsDistributions: "Dividends & distributions",
    reserveMovements: "Reserves & adjustments",
    closingEquity: "Closing equity",
    reconciled: "Reconciled",
    discrepancy: "Discrepancy",
    resolutionDate: "Resolution date",
    competentBody: "Competent body",
    netResult: "Net result to allocate",
    toLegalReserve: "To legal reserve fund",
    toRetainedEarnings: "To retained earnings",
    toDividends: "To dividends / profit shares",
    toLossCoverage: "To prior loss coverage",
    dispositionNotes: "Resolution notes",
    allocatedTotal: "Allocated total",
    allocationDifference: "Unallocated difference",
    allocationBalanced: "Allocation balanced",
    allocationUnbalanced: "Allocation does not equal net result",
    noDispositionYet:
      "No profit or loss disposition proposal has been recorded for this fiscal year yet.",
    noPolicyRecorded:
      "No accounting policies summary recorded yet. Click Edit notes & disposition to enter entity-specific policies.",
    noGoingConcernRecorded: "No going concern assessment recorded yet.",
    noSubsequentEvents: "No subsequent events disclosed.",
    noContingentLiabilities: "No contingent liabilities disclosed.",
    includeDisposition: "Include profit / loss disposition proposal",
    saveDraft: "Save draft notes",
    savedBanner:
      "Draft notes saved (revision {{revision}}). No journal entries were posted.",
    revisionLabel: "Revision #{{revision}}",
    unsavedDraft: "Unsaved auto-assembled draft",
  },
  tags: {
    ledger: "Ledger",
    statements: "Financial Statements",
    notes: "Notes & Disposition",
  },
  errors: {
    unauthorized: {
      title: "Unauthorized",
      description:
        "Authentication required to access financial statement notes.",
    },
    validation: {
      title: "Invalid parameters",
      description:
        "Check the selected company, fiscal year, and allocation amounts.",
    },
    dispositionUnbalanced:
      "Profit disposition allocations (legal reserve + retained earnings + dividends + loss coverage) must equal the net result exactly.",
    staleRevision:
      "These statement notes were modified by another user. Reload the latest revision before saving.",
    forbidden: {
      title: "Access denied",
      description:
        "You do not have sufficient permissions for this company's financial statement notes.",
    },
    server: {
      title: "Could not process financial statement notes",
      description:
        "An unexpected error occurred while assembling or saving financial statement notes.",
    },
    unknown: {
      title: "Unknown error",
      description: "An unknown error occurred.",
    },
    conflict: {
      title: "Conflict",
      description:
        "Mixed unvalued currencies in the ledger or a newer revision already exists.",
    },
    network: {
      title: "Network error",
      description: "Could not reach the server. Check your connection.",
    },
    notFound: {
      title: "Company not found",
      description: "The requested company could not be found.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "There are unsaved changes.",
    },
  },
  success: {
    loadedTitle: "Financial statement notes assembled",
    loadedDescription:
      "Draft notes and schedules assembled from posted ledger balances and fixed assets.",
    savedTitle: "Financial statement notes saved",
    savedDescription:
      "Draft statement notes and profit disposition saved for accountant review.",
  },
};
