export const translations = {
  title: "General ledger",
  titleShort: "General ledger",
  description:
    "Every account with opening balance, each posting and its source document, and the closing balance.",
  tag: "General ledger",
  company: {
    label: "Company",
    description: "The company whose books you want to read.",
    placeholder: "Choose a company",
  },
  currency: {
    label: "Currency",
    description:
      "Leave empty for the company currency. A code shows only postings booked in that currency.",
  },
  dateFrom: {
    label: "From",
    description: "First day of the period.",
  },
  dateTo: {
    label: "To",
    description: "Last day of the period.",
  },
  accountCodeFrom: {
    label: "Account from",
    description: "Lowest account number to include.",
  },
  accountCodeTo: {
    label: "Account to",
    description: "Highest account number to include.",
  },
  accountType: {
    label: "Account type",
    description: "Show only assets, liabilities, equity, revenue or expenses.",
  },
  accountTypes: {
    ASSET: "Assets",
    LIABILITY: "Liabilities",
    EQUITY: "Equity",
    REVENUE: "Revenue",
    EXPENSE: "Expenses",
  },
  page: {
    label: "Page",
  },
  pageSize: {
    label: "Accounts per page",
    description: "How many accounts one page shows, with all their postings.",
  },
  columns: {
    code: "Account no.",
    account: "Account",
    opening: "Opening balance",
    debit: "Debit",
    credit: "Credit",
    closing: "Closing balance",
    date: "Date",
    entry: "Entry",
    source: "Source",
    partner: "Partner",
    description: "Description",
    balance: "Balance",
  },
  totals: {
    accounts: "Accounts",
    debits: "Total debits",
    credits: "Total credits",
    balanced: "Debits equal credits",
  },
  widget: {
    back: "Back",
    selectCompany: "Choose a company to open its general ledger.",
    loading: "Loading the general ledger",
    empty: "No postings and no balances in this period.",
    noLines: "No postings in this period",
    openingRow: "Opening balance",
    closingRow: "Closing balance",
    periodTotal: "Period total",
    balanced: "Debits equal credits for the period.",
    unbalanced: "Debits and credits differ by {{amount}}.",
    pageInfo: "Accounts {{from}} to {{to}} of {{total}}",
    previous: "Previous accounts",
    next: "Next accounts",
    openEntry: "Open entry {{entry}}",
    openSource: "Open source document",
    downloadCsv: "Download CSV",
    copyCsv: "Copy CSV",
    copiedCsv: "CSV copied",
    copyFailed: "Could not copy",
    mixedCurrency:
      "Postings use several currencies without a company-currency value. Choose a currency.",
  },
  success: {
    title: "General ledger ready",
    description: "Postings and balances for the selected period are loaded.",
  },
  errors: {
    validation: {
      title: "Check the report filters",
      description: "Choose a company and a valid period.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to read the general ledger.",
    },
    forbidden: {
      title: "Company unavailable",
      description: "You do not have access to this company's books.",
    },
    notFound: {
      title: "Not found",
      description: "The company or account could not be found.",
    },
    server: {
      title: "Could not load the general ledger",
      description: "Try loading the report again.",
    },
    network: {
      title: "Connection unavailable",
      description: "Check your connection and try again.",
    },
    conflict: {
      title: "Mixed currencies",
      description:
        "Some postings have no company-currency value. Choose one currency.",
    },
    unknown: {
      title: "Unexpected error",
      description: "Try again or contact support.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Keep or discard your changes before leaving.",
    },
  },
};
