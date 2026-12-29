export const translations = {
  tags: {
    accounting: "Accounting",
  },
  title: "Accounting dashboard",
  get: {
    title: "Accounting dashboard",
    titleShort: "Dashboard",
    description:
      "See outstanding balances, cash, profit and the current accounting period.",
    companyId: {
      label: "Company",
      description: "Company to load the dashboard for",
    },
    period: "Period",
    selectCompany: {
      title: "Select a company to load its accounting records.",
      message:
        "Choose a company above to see balances, current period and accounting shortcuts.",
      action: "Manage companies",
    },
    setup: {
      title: "Set up your books",
      message:
        "Set up the accounts and tax settings for your business before recording transactions.",
      askAdmin: "Ask a company administrator to set up the books.",
      action: "Start setup",
    },
    actions: {
      newExpense: "Enter an expense",
      newEntry: "New entry",
      createPeriod: "Create Period",
    },
    groups: {
      daily: "Daily work & review",
      reports: "Financial reports",
      setup: "Setup & exports",
    },
    links: {
      bills: "Bills",
      invoices: "Invoices",
      bank: "Bank Reconciliation",
      journalEntries: "Journal Entries",
      postingReview: "Posting Review",
      periods: "Periods",
      supplierEvidence: "Supplier Evidence",
      profitLoss: "Profit & Loss",
      trialBalance: "Trial Balance",
      balanceSheet: "Balance Sheet",
      receivablesAging: "Receivables Aging",
      payablesAging: "Payables Aging",
      vatReturn: "VAT return draft",
      taxReport: "Tax Report",
      statutoryStatements: "Country statements (draft)",
      journalExport: "Journal Export",
      chartOfAccounts: "Chart of Accounts",
      exchangeRates: "Exchange Rates",
      companies: "Companies",
    },
    errors: {
      unauthorized: {
        title: "Unauthorized",
        description: "Login required",
      },
      validation: {
        title: "Validation error",
        description: "Check your inputs",
      },
      forbidden: {
        title: "Forbidden",
        description: "No access to this company",
      },
      server: {
        title: "Server error",
        description: "Could not load dashboard",
      },
      unknown: {
        title: "Unknown error",
        description: "An unexpected error occurred",
      },
      conflict: {
        title: "Conflict",
        description: "Data conflict",
      },
      network: {
        title: "Network error",
        description: "Could not reach the server",
      },
      notFound: {
        title: "Not found",
        description: "Company not found",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "You have unsaved changes",
      },
    },
    success: {
      title: "Dashboard loaded",
      description: "Accounting overview retrieved",
    },
  },
};
