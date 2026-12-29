export const translations = {
  tags: {
    accounting: "Accounting",
  },
  get: {
    title: "Accounting figures",
    titleShort: "Figures",
    description:
      "Cash and bank balance, profit and the state of the books, as numbers for dashboards.",
    fields: {
      companyId: {
        label: "Company",
        description: "Company to load the dashboard for",
      },
      range: "Period",
      figures: "Only these figures",
    },
    figures: {
      cashBalance: {
        label: "Cash and bank",
        description: "Posted balance of all cash and bank accounts today",
        lastPosted: "Last posted cash/bank entry {{timestamp}}",
      },
      profit: {
        label: "Profit",
        description: "Income less costs from posted entries, up to today",
      },
      income: {
        label: "Income",
        description: "Posted income up to today",
      },
      costs: {
        label: "Costs",
        description: "Posted costs up to today",
      },
      resultByMonth: {
        label: "Income and costs by month",
        description: "Posted income, costs and profit per month",
      },
      books: {
        label: "State of the books",
        description: "The period that is open today and entries not posted yet",
        currentPeriod: "Current Period",
        noPeriod: "No open period",
        noPeriodHint:
          "Open an accounting period before posting journal entries.",
        reviewPeriods: "Review & close",
        drafts: "Draft entries",
      },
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
      title: "Success",
      description: "Dashboard data loaded",
    },
  },
};
