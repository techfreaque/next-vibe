export const translations = {
  tags: {
    clients: "Clients",
  },
  get: {
    title: "Client overview",
    titleShort: "Clients",
    description:
      "Every company you keep the books for, with open items, tax filings due and the close status. Open a row to see its to-do list.",
    success: "Clients loaded",
    show: "Refresh",
    empty: "No companies found",
    emptyHint:
      "You see the companies you are a member of. Ask a client to invite you as accountant.",
  },
  fields: {
    search: "Search",
    searchPlaceholder: "Company name",
    onlyOpen: "Only with open items",
    onlyOpenHint: "Hide companies with nothing to do.",
    clients: "Open work per client",
    totals: "Totals",
  },
  totals: {
    companies: "Client companies",
    withOpenItems: "{{count}} with open items",
    taxFilingsDue: "Tax filings due",
    documentsToBook: "Documents and bank lines to book",
    periodsToClose: "Months to close",
  },
  columns: {
    company: "Company",
    role: "Your role",
    openItems: "Open items",
    overdueInvoices: "Overdue invoices",
    billsToPay: "Bills to pay",
    toBook: "To book",
    tax: "Tax filings",
    close: "Close",
  },
  tax: {
    none: "Nothing due",
    due: "{{count}} due, next {{date}}",
    count: "{{count}} due",
  },
  close: {
    open: "{{count}} past months open",
    closedThrough: "Closed through {{period}}",
    none: "No month closed yet",
  },
  roles: {
    owner: "Owner",
    admin: "Admin",
    accountant: "Accountant",
    member: "Member",
    viewer: "Viewer",
  },
  errors: {
    validation: {
      title: "Check your input",
      description: "Some fields are invalid.",
    },
    network: {
      title: "Connection problem",
      description: "The request did not reach the server. Try again.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to see your clients.",
    },
    forbidden: {
      title: "Not allowed",
      description: "You cannot open this overview.",
    },
    notFound: {
      title: "Not found",
      description: "Nothing found.",
    },
    server: {
      title: "Overview failed",
      description: "The client overview could not be loaded. Try again.",
    },
    unknown: {
      title: "Something went wrong",
      description: "An unexpected error happened. Try again.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes first.",
    },
    conflict: {
      title: "Changed meanwhile",
      description: "Data changed. Reload and try again.",
    },
  },
};
