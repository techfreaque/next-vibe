export const translations = {
  yes: "Yes",
  no: "No",
  tags: {
    accounting: "Accounting",
    nonprofit: "Non-profit",
    statements: "Statements",
  },
  enums: {
    sphere: {
      main: "Main activity",
      business: "Business activity",
      ideal: "Non-commercial (ideal) sphere",
      assetManagement: "Asset management",
      purposeOperation: "Purpose-related operation",
      commercial: "Commercial operation",
      statutoryUnpaid: "Statutory activity, free of charge",
      statutoryPaid: "Statutory activity, paid",
      mission: "Mission activity",
      trading: "Trading activity",
    },
    control: {
      notMarked:
        "The company is not marked as non-profit yet. Mark it in the non-profit settings.",
      sphereWithoutDimension:
        "{{sphere}} has no dimension. All its bookings currently land in the main sphere.",
      taxableProfit:
        "{{sphere}} shows a profit of {{amount}}. This part is usually subject to income tax.",
      thresholdExceeded:
        "{{sphere}} revenue is above the yearly limit of {{amount}}. Check the tax consequences with your accountant.",
      notBalanced:
        "Assets do not equal liabilities plus own funds (difference {{amount}}). Check the books before using these statements.",
      noCountryProfile:
        "No rules for the company's country yet. The statements use a general split into mission and trading activity.",
    },
  },
  statements: {
    title: "Non-profit statements",
    titleShort: "Non-profit statements",
    description:
      "Income and expenses split by activity sphere, and assets and liabilities at the period end, prepared from your books for an association, foundation or other non-profit.",
    submit: "Prepare statements",
    success: "Statements prepared",
    draftNote:
      "Draft from your books for review by an accountant. Not certified and not ready for filing.",
    genericProfile: "No country rules on file",
    bySphereTitle: "Result by activity sphere",
    incomeTitle: "Income and expenses",
    noMovements: "No income or expense bookings in this period.",
    assetsTitle: "Assets and liabilities",
  },
  settings: {
    title: "Non-profit settings",
    titleShort: "Non-profit settings",
    description:
      "Mark the company as a non-profit and choose which cost centre or project marks each activity sphere.",
    submit: "Save",
    success: "Settings saved",
    untagged: "All bookings without a sphere dimension",
    howItWorks:
      "Tag bookings with the dimension of their sphere. Untagged bookings count as the main activity. Choose a sphere and leave the dimension empty to clear it.",
  },
  fields: {
    currencyPlaceholder: "Company currency",
    companyId: "Company",
    from: "From",
    fromHelp: "Empty: 1 January of this year.",
    to: "To",
    currency: "Currency",
    currencyHelp: "Leave empty for the company currency.",
    reportCompanyName: "Company",
    reportCurrency: "Currency",
    country: "Country rules",
    draft: "Draft",
    legalBasis: "Legal basis",
    isNonprofit: "Non-profit organisation",
    isNonprofitHelp:
      "Association, foundation, charity or other organisation that does not distribute profit.",
    sphereDimensions: "Spheres and their dimensions",
    spheres: "Spheres",
    incomeAccounts: "Income and expenses",
    totalRevenue: "Income",
    totalExpenses: "Expenses",
    totalResult: "Result",
    assets: "Assets",
    liabilities: "Liabilities",
    totalAssets: "Total assets",
    totalLiabilities: "Total liabilities",
    netAssets: "Own funds",
    isBalanced: "Balanced",
    controls: "Checks",
    sphere: "Activity sphere",
    sphereHelp: "Only the spheres of the company's country apply.",
    dimensionId: "Cost centre or project",
    dimensionHelp: "Choose by name. Leave blank to clear the assignment.",
    taxable: "Usually taxable",
    code: "Code",
    name: "Account",
    total: "Total",
    income: "income",
    kind: "Side",
    amount: "Amount",
  },
  errors: {
    validation: {
      title: "Check the input",
      description: "Some values are missing or invalid.",
    },
    network: {
      title: "Connection problem",
      description: "The request did not reach the server. Try again.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to use the accounting tools.",
    },
    forbidden: {
      title: "No access",
      description: "Your role in this company does not allow this.",
    },
    notFound: {
      title: "Not found",
      description: "The company or dimension does not exist here.",
    },
    server: {
      title: "Server error",
      description: "The calculation failed. Try again later.",
    },
    unknown: {
      title: "Unexpected error",
      description: "Something went wrong. Try again.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes first.",
    },
    conflict: {
      title: "Mixed currencies",
      description:
        "Bookings in several currencies without a company-currency value. Pick one currency.",
    },
    invalidRange: "The end date is before the start date.",
    sphereNotInProfile:
      "This sphere does not exist in the rules of the company's country.",
  },
};
