export const translations = {
  enums: {
    periodKind: {
      year: "Years",
      quarter: "Quarters",
      month: "Months",
    },
    direction: {
      improving: "Improving",
      worsening: "Getting worse",
      stable: "Stable",
      unknown: "Too little history",
    },
  },
  tags: {
    ratios: "financial ratios",
    reports: "reports",
  },
  ratios: {
    currentRatio: "Current ratio",
    quickRatio: "Quick ratio",
    cashRatio: "Cash ratio",
    grossMargin: "Gross margin",
    operatingMargin: "Operating margin",
    netMargin: "Net margin",
    roa: "Return on assets",
    roe: "Return on equity",
    debtRatio: "Debt ratio",
    equityRatio: "Equity ratio",
    debtToEquity: "Debt to equity",
    interestCoverage: "Interest coverage",
    assetTurnover: "Asset turnover",
    dso: "Days to get paid (DSO)",
    dpo: "Days to pay suppliers (DPO)",
    dio: "Days stock on hand (DIO)",
  },
  amounts: {
    revenue: "Revenue",
    netProfit: "Net profit",
    totalAssets: "Total assets",
    totalEquity: "Equity",
    cash: "Cash and bank",
  },
  history: {
    title: "Ratio history",
    titleShort: "Ratio history",
    description:
      "Your key financial ratios per year, quarter or month side by side: change to the period before, the average and the direction. Saved periods show what was reported then.",
    success: "Ratio history loaded",
    show: "Compare",
    saveSnapshot: "Save complete periods",
    toDate: "(to date)",
    savedValue: "saved: {{value}}",
    empty: "No bookings in these periods",
    emptyMessage: "Pick more periods or a longer period type.",
    formulaTitle: "Formulas version {{version}}",
    disclaimer:
      "Ratios come straight from the posted ledger with the same formulas as the financial analysis. They are management figures, not an audited statement.",
    errors: {
      mixedCurrencies:
        "The books mix currencies without company-currency amounts, so ratios cannot be compared.",
    },
  },
  snapshot: {
    title: "Save ratios",
    titleShort: "Save",
    description:
      "Freezes the ratios of every complete period with the formula version used. Later bookings into those periods then show up as a difference.",
    success: "Ratios saved",
    submit: "Save",
    result: "Saved: {{saved}}. Already saved before: {{kept}}.",
    errors: {
      nothingComplete: "No complete period with bookings to save yet.",
    },
  },
  fields: {
    companyId: "Company",
    periodKind: "Compare by",
    periods: "Periods",
    periodsHint:
      "How many periods to show, the current one included (2 to 12).",
    currency: "Currency",
    formulaVersion: "Formula version",
    columns: "Periods",
    ratios: "Ratios",
    amounts: "Base figures",
    ratio: "Ratio",
    amount: "Figure",
    change: "Change to period before",
    average: "Average",
    trend: "Direction",
    overwrite: "Replace saved values",
    overwriteHint: "Saves the current figures over earlier saved ones.",
    saved: "Saved",
    kept: "Kept",
  },
  errors: {
    validation: {
      title: "Check your input",
      description: "Some fields are missing or invalid.",
    },
    network: {
      title: "Network error",
      description: "The server could not be reached. Try again.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to continue.",
    },
    forbidden: {
      title: "No access",
      description:
        "You need accountant, admin or owner rights in this company to save ratios.",
    },
    notFound: {
      title: "Not found",
      description: "This company does not exist.",
    },
    server: {
      title: "Something went wrong",
      description: "The ratios could not be calculated. Try again.",
    },
    unknown: {
      title: "Unexpected error",
      description: "Something unexpected happened. Try again.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "You have changes that are not saved yet.",
    },
    conflict: {
      title: "Not possible right now",
      description: "The data changed. Reload and try again.",
    },
  },
};
