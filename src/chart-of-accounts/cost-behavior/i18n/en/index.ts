export const translations = {
  tags: {
    accounting: "Accounting",
    reports: "Reports",
    costs: "Costs",
  },
  enums: {
    costBehavior: {
      variable: "Variable cost",
      fixed: "Fixed cost",
      excluded: "Left out",
    },
    costClass: {
      direct: "Direct cost",
      indirect: "Overhead",
    },
    choice: {
      automatic: "Automatic (from account type)",
    },
    role: {
      revenue: "Revenue",
    },
    status: {
      reached: "Break-even reached",
      notReached: "Below break-even",
      noContribution: "Variable costs eat all revenue",
      noRevenue: "No revenue in this period",
    },
  },
  report: {
    title: "Break-even and contribution margin",
    titleShort: "Break-even",
    description:
      "How much revenue covers your fixed costs, what each sale contributes and how far you are above or below that line.",
    submit: "Calculate",
    success: "Break-even calculated",
    suggestedNote:
      "{{count}} accounts use the automatic classification. Check them so the numbers match how your costs really behave.",
    noMovements: "No revenue or expense bookings in this period.",
    accountsTitle: "Accounts in this period",
    automatic: "automatic",
  },
  classify: {
    title: "Classify a cost account",
    titleShort: "Classify cost",
    description:
      "Mark an account as variable, fixed or left out of the break-even, and as direct cost or overhead.",
    submit: "Save classification",
    success: "Classification saved",
    revenueRule:
      "Revenue accounts can only be counted or left out, and have no cost class.",
  },
  fields: {
    currencyPlaceholder: "Company currency",
    moreOptions: "More options",
    companyId: "Company",
    from: "From",
    to: "To",
    currency: "Currency",
    currencyHelp: "Leave empty for the company currency.",
    dimensionId: "Cost centre or project",
    dimensionHelp:
      "Only bookings assigned to this dimension, weighted by their share.",
    unitsSold: "Units sold",
    unitsSoldHelp:
      "Optional. Adds revenue, variable cost and contribution per unit and the break-even in units.",
    accountId: "Account",
    costBehavior: "Cost behaviour",
    costBehaviorHelp:
      "Variable costs grow with sales (goods, shipping, payment fees). Fixed costs stay (rent, salaries, software). Left out: not part of operations, such as income tax.",
    costClass: "Cost class",
    costClassHelp:
      "Direct costs belong to a product or job. Overhead keeps the company running.",
    reportCompanyName: "Company",
    reportCurrency: "Currency",
    fromResponse: "From",
    toResponse: "To",
    revenue: "Revenue",
    variableCosts: "Variable costs",
    contributionMargin: "Contribution margin",
    contributionMarginPercent: "Contribution margin ratio",
    fixedCosts: "Fixed costs",
    operatingResult: "Operating result",
    breakEvenRevenue: "Break-even revenue",
    marginOfSafety: "Margin of safety",
    marginOfSafetyPercent: "Margin of safety in % of revenue",
    status: "Status",
    directCosts: "Direct costs",
    indirectCosts: "Overhead",
    excludedNet: "Left out (net)",
    unclassifiedAccounts: "Accounts on automatic",
    perUnit: "Per unit",
    revenuePerUnit: "Revenue per unit",
    variableCostPerUnit: "Variable cost per unit",
    contributionPerUnit: "Contribution per unit",
    breakEvenUnits: "Break-even units",
    accounts: "Accounts",
    code: "Code",
    name: "Account",
    role: "Treated as",
    amount: "Amount",
    account: "Account",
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
      description: "The company, account or dimension does not exist here.",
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
    selectCompany: "Pick a company.",
  },
};
