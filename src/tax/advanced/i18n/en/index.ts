export const translations = {
  tags: {
    tax: "tax",
    vat: "VAT",
    advances: "tax advances",
  },
  kind: {
    MOVABLE: "Movable asset (machine, vehicle, equipment)",
    IMMOVABLE: "Building or land",
  },
  frequency: {
    NONE: "No advances",
    QUARTERLY: "Quarterly",
    MONTHLY: "Monthly",
  },
  fields: {
    companyId: "Company",
    taxYear: "Tax year",
    baseYear: "Base year",
    baseYearHelp:
      "Year of the last tax assessment the advances are based on. Usually the year before.",
    baseTax: "Tax of the base year",
    baseTaxHelp: "Income tax assessed for the base year, before advances paid.",
    taxableSupplies: "Taxable turnover",
    exemptSupplies: "Exempt turnover without deduction",
    provisionalPercent: "Coefficient used during the year (%)",
    provisionalPercentHelp:
      "The deduction share you applied in your VAT returns this year, usually last year's final coefficient.",
    mixedInputVat: "Input VAT on mixed-use costs",
    kind: "Asset type",
    acquisitionYear: "Year first used",
    initialInputVat: "Input VAT on purchase",
    initialDeductionPercent: "Deduction share at purchase (%)",
    adjustmentYear: "Year to check",
    currentDeductionPercent: "Deduction share in that year (%)",
    profileId: "Country rules",
    legalBasis: "Legal basis",
    currency: "Currency",
    frequency: "Payment rhythm",
    upliftPercent: "Uplift (%)",
    annualAdvance: "Advances for the year",
    instalments: "Payment schedule",
    number: "No.",
    dueDate: "Due",
    amount: "Amount",
    rawPercent: "Exact share (%)",
    finalPercent: "Final coefficient (%)",
    provisionalDeduction: "Deducted during the year",
    finalDeduction: "Deductible for the year",
    adjustment: "Correction",
    periodYears: "Adjustment period (years)",
    yearNumber: "Year of the period",
    annualShare: "Input VAT per year",
    changePoints: "Change (percentage points)",
    calculatedAdjustment: "Calculated correction",
    belowMateriality: "Below the small-amount limit",
    remainingYears: "Years still to check",
    year: "Year",
  },
  advances: {
    title: "Tax advance schedule",
    titleShort: "Tax advances",
    description:
      "Works out how often you pay income tax advances, how much and by when, from last year's tax.",
    success: "Schedule calculated",
    calculate: "Calculate schedule",
    noAdvances:
      "No advances due: the base tax stays under the limit for advance payments.",
  },
  coefficient: {
    title: "VAT deduction coefficient",
    titleShort: "VAT coefficient",
    description:
      "Splits input VAT on costs used for both taxable and exempt sales, and shows the year-end correction.",
    success: "Coefficient calculated",
    calculate: "Calculate coefficient",
    deductMore:
      "Deduct {{amount}} more input VAT in the last return of the year.",
    payBack: "Pay back {{amount}} input VAT in the last return of the year.",
    noChange: "No year-end correction needed.",
  },
  capitalGoods: {
    asset: "Fixed asset",
    assetHelp:
      "Use the year the asset was placed in service from the register.",
    openAsset: "Open fixed asset",
    removeAsset: "Clear asset selection",
    title: "Capital goods VAT adjustment",
    titleShort: "Capital goods VAT",
    description:
      "Checks whether the input VAT on a machine, vehicle or building needs a correction because its taxable use changed.",
    success: "Adjustment calculated",
    calculate: "Calculate adjustment",
    outsidePeriod:
      "{{year}} lies outside the adjustment period. No correction for this year.",
    belowMateriality:
      "The correction of {{amount}} stays under the small-amount limit and is not booked.",
    deductMore: "Deduct {{amount}} more input VAT for {{year}}.",
    payBack: "Pay back {{amount}} input VAT for {{year}}.",
    noChange: "Use unchanged. No correction for {{year}}.",
  },
  draft: {
    title: "Draft for your tax advisor",
    notice:
      "These figures follow draft rules for your country. Have your tax advisor check them before you file or pay.",
  },
  errors: {
    assetNotFound: "The fixed asset was not found in this company’s register.",
    assetFirstUseRequired:
      "Record when the asset was placed in service before using it in this worksheet.",
    firstUseYearRequired:
      "Enter the year of first use or select a fixed asset.",
    validation: {
      title: "Invalid input",
      description: "Check the fields and try again.",
    },
    unauthorized: {
      title: "Not signed in",
      description: "Sign in to use the tax worksheets.",
    },
    forbidden: {
      title: "No access",
      description: "You do not have access to this company's tax worksheets.",
    },
    notFound: {
      title: "Not found",
      description: "The company was not found.",
    },
    conflict: {
      title: "Conflict",
      description: "The data changed in the meantime. Reload and try again.",
    },
    network: {
      title: "Network error",
      description: "The server cannot be reached. Try again.",
    },
    server: {
      title: "Server error",
      description: "The calculation failed unexpectedly.",
    },
    unknown: {
      title: "Unexpected error",
      description: "An unexpected error occurred.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes before leaving.",
    },
    notConfigured:
      "These tax worksheets are not configured for this company's country yet.",
    notConfiguredCurrency:
      "These tax worksheets only work for companies that keep their books in {{currency}}.",
    noSupplies: "Enter taxable or exempt turnover above zero.",
    baseYearAfterTaxYear: "The base year must be before the tax year.",
  },
};
