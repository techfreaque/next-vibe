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
    period: "Period",
    noCompany:
      "You are not part of a company yet. Create one or ask to be invited.",
    actions: {
      newQuote: "New quote",
      newOrder: "New order",
    },
    links: {
      sales: "All sales",
      orders: "All orders",
      quotes: "All quotes",
      invoices: "Invoices",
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
