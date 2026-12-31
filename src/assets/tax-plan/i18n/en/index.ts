export const translations = {
  tags: {
    assets: "Fixed assets",
    taxPlan: "Tax depreciation",
  },
  method: {
    STRAIGHT_LINE: "Straight-line",
    ACCELERATED: "Accelerated (SK §28)",
  },
  group: {
    GROUP_0: "Group 0 (2 years)",
    GROUP_1: "Group 1 (4 years)",
    GROUP_2: "Group 2 (6 years)",
    GROUP_3: "Group 3 (8 years)",
    GROUP_4: "Group 4 (12 years)",
    GROUP_5: "Group 5 (20 years)",
    GROUP_6: "Group 6 (40 years)",
    CUSTOM: "Custom useful life",
  },
  country: {
    SK: "Slovakia (Act 595/2003)",
    DE: "Germany (EStG / AfA)",
    AT: "Austria (EStG)",
    XX: "Generic straight-line",
  },
  bookSource: {
    POSTED: "Posted GL depreciation",
    BOOK_PLAN: "Book depreciation plan",
    NONE: "No book depreciation",
  },
  adjustment: {
    ADD_BACK: "Tax-base add-back",
    DEDUCTION: "Tax-base deduction",
    NEUTRAL: "No difference",
  },
  status: {
    DRAFT_NEEDS_ACCOUNTANT_REVIEW: "Draft — accountant sign-off required",
    ACTIVE: "Active",
    INTERRUPTED: "Interrupted",
    UNCONFIGURED: "Not configured",
  },
  fields: {
    companyId: "Company",
    assetId: "Fixed asset",
    fiscalYear: "Fiscal year",
    countryProfile: "Country profile",
    taxGroup: "Tax depreciation group",
    usefulLifeYears: "Useful life (years)",
    taxMethod: "Tax depreciation method",
    taxCostBasisCents: "Tax cost basis (cents)",
    taxStartYear: "Tax start year",
    taxStartMonth: "Tax start month (1–12)",
    interruptedYears: "Interrupted / suspended years",
    notes: "Notes",
    verificationStatus: "Verification status",
    disclaimer: "Statutory disclaimer",
    reconciliationSummary: "Reconciliation summary",
    assets: "Assets",
    schedule: "Tax schedule",
    taxCostBasis: "Tax cost basis",
  },
  placeholders: {
    interruptedYears: "Comma-separated years (e.g. 2027, 2028)",
    notes: "Classification evidence, annex group reference, or review note",
  },
  list: {
    title: "Tax Depreciation & Book-vs-Tax Reconciliation",
    titleShort: "Tax depreciation",
    description:
      "Country-profile tax depreciation schedules, statutory interruptions, and annual Book-vs-Tax reconciliation.",
    success: "Tax depreciation schedules loaded",
    back: "Back",
    configureAction: "Configure tax profile",
    lifecycleAction: "Lifecycle GL postings",
    disclaimerTitle: "Accountant sign-off required",
    reconciliationTitle: "Annual Book-vs-Tax reconciliation",
    scheduleTitle: "Year-by-year tax schedule",
    selectAssetPrompt:
      "Select an asset row to inspect its year-by-year tax schedule.",
    emptyTitle: "No fixed assets in this company",
    emptyDescription:
      "Create fixed assets first, then configure their statutory tax depreciation profiles.",
    noProfileYet: "Tax profile not configured yet for this asset.",
    metrics: {
      totalBook: "Annual book depreciation",
      totalTax: "Annual tax depreciation",
      netDelta: "Book minus tax delta",
      configured: "Assets with a tax plan",
      allAssets: "Assets in total: {{count}}",
    },
    columns: {
      asset: "Asset",
      profile: "Group & method",
      bookCharge: "Book depreciation",
      taxCharge: "Tax depreciation",
      delta: "Book − Tax delta",
      adjustment: "Tax-base impact",
      actions: "Actions",
    },
    scheduleColumns: {
      year: "Year",
      activeYear: "Active yr",
      openingValue: "Opening value",
      improvement: "Tech. improvement",
      taxCharge: "Tax charge",
      accumulated: "Accumulated",
      closingValue: "Closing value",
      status: "Status",
    },
  },
  configure: {
    title: "Configure Asset Tax Depreciation Profile",
    titleShort: "Configure tax plan",
    description:
      "Set statutory depreciation group, method, tax cost basis, start period, and optional interruption years.",
    success: "Tax depreciation profile saved",
    submitAction: "Save tax profile",
    viewListAction: "View tax reconciliation",
    previewTitle: "Deterministic schedule preview",
    savedTitle: "Saved tax depreciation profile",
    interruptedYearsHelp:
      "Comma-separated years to suspend tax depreciation (Year 1 cannot be interrupted).",
  },
  errors: {
    validation: {
      title: "Invalid tax profile",
      description:
        "Verify the country profile, tax group, method, start period, and interrupted years.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to view or configure tax depreciation schedules.",
    },
    forbidden: {
      title: "Access denied",
      description:
        "You need company accountant access to configure asset tax profiles.",
    },
    notFound: {
      title: "Asset not found",
      description: "The selected fixed asset was not found in this company.",
    },
    conflict: {
      title: "Configuration conflict",
      description: "Unable to update the asset tax profile due to a conflict.",
    },
    server: {
      title: "Tax plan error",
      description:
        "Unable to compute or save the tax depreciation schedule right now.",
    },
    network: {
      title: "Network error",
      description: "Unable to reach the server. Please retry.",
    },
    unknown: {
      title: "Unexpected error",
      description: "An unexpected error occurred.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "You have unsaved tax profile changes.",
    },
    invalidCostBasis: "Enter an amount above 0.",
    invalidStartYear: "Tax start year must be between 1900 and 2999.",
    invalidStartMonth: "Tax start month must be between 1 and 12.",
    invalidUsefulLife:
      "Useful life must be an integer between 1 and 100 years.",
    statutoryLifeMismatch:
      "Useful life years must match the statutory Slovak depreciation group duration.",
    acceleratedNotEligible:
      "Accelerated tax depreciation is only permitted for Slovak statutory Groups 2 and 3 (Act 595/2003 §28).",
    interruptionYearOneForbidden:
      "Tax depreciation cannot be interrupted in Year 1 when the asset is placed in service.",
    interruptionBeforeStart:
      "Interrupted years cannot precede the asset's tax depreciation start year.",
    invalidInterruptedYear: "Interrupted years must be valid calendar years.",
  },
};
