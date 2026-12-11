export const translations = {
  category: "Sales",
  tags: {
    sales: "sales",
    dashboard: "dashboard",
  },
  get: {
    title: "Sales overview",
    titleShort: "Overview",
    description:
      "Open quotes, orders to ship, orders to invoice and what you sold this month.",
    companyId: {
      label: "Company",
      description: "The company whose sales you want to see.",
    },
    response: {
      selectedCompanyId: "Company",
      canWrite: "Can create quotes and orders",
      openQuoteCount: "Open quotes",
      toDeliverCount: "Orders to ship",
      toInvoiceCount: "Orders to invoice",
      confirmedThisMonthCount: "Orders this month",
      moneyByCurrency: "Amounts by currency",
      salesByMonth: "Sales by month this year",
      recent: "Latest orders and quotes",
    },
    widget: {
      loading: "Loading your sales...",
      noCompany:
        "You are not part of a company yet. Create one or ask to be invited.",
      kpiOpenQuotes: "Open quotes",
      kpiToDeliver: "Orders to ship",
      kpiToInvoice: "Orders to invoice",
      kpiConfirmedThisMonth: "Orders this month",
      openQuotesValue: "Quoted, not yet ordered",
      salesThisMonth: "Sold this month",
      recent: "Latest orders and quotes",
      noRecent: "No quotes or orders yet. Start with a quote.",
      colNumber: "Number",
      colKind: "Type",
      colCustomer: "Customer",
      colDate: "Date",
      colTotal: "Total",
      kindQuote: "Quote",
      kindOrder: "Order",
      newQuote: "New quote",
      newOrder: "New order",
      allOrders: "All orders",
      allQuotes: "All quotes",
      salesByMonth: "Sales by month (this year)",
      noSalesThisYear: "No sales recorded this year yet.",
      colMonth: "Month",
      colSales: "Sales",
      allSales: "All sales",
    },
    errors: {
      validation: {
        title: "Check your input",
        description: "The company id is not valid.",
      },
      unauthorized: {
        title: "Sign in first",
        description: "Sign in to see your sales.",
      },
      forbidden: {
        title: "No access to this company",
        description: "You are not a member of this company.",
      },
      conflict: {
        title: "Data changed",
        description: "Something changed while loading. Reload the overview.",
      },
      server: {
        title: "Could not load your sales",
        description: "The server failed to load the overview. Try again.",
      },
      unknown: {
        title: "Something went wrong",
        description: "The overview could not be loaded. Try again.",
      },
      network: {
        title: "No connection",
        description: "Check your internet connection and try again.",
      },
      notFound: {
        title: "Company not found",
        description: "This company does not exist or was removed.",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "Save or discard your changes first.",
      },
    },
    success: {
      title: "Sales overview loaded",
      description: "Your current quotes and orders.",
    },
  },
};
