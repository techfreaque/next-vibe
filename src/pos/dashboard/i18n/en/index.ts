export const translations = {
  tags: {
    pos: "POS",
    dashboard: "dashboard",
  },
  get: {
    title: "Tills and day sales",
    titleShort: "Overview",
    description:
      "Open or close a till, check a shift and see sales and refunds by currency.",
    companyId: {
      label: "Company",
      description: "The company to show dashboard data for",
    },
    period: "Period",
    noCompany:
      "You are not part of a company yet. Create one or ask to be invited.",
    noTills: {
      title: "No tills yet",
      message: "Add a till to start selling at the counter.",
    },
    actions: {
      salesHistory: "Sales and receipts",
      newTill: "New till",
      createTill: "Add a till",
    },
    links: {
      sales: "Sales and receipts",
      tills: "Manage tills",
    },
    errors: {
      validation: {
        title: "Validation error",
        description: "Invalid request parameters",
      },
      network: {
        title: "Network error",
        description: "Network connection error",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required",
      },
      forbidden: {
        title: "Forbidden",
        description: "Must be a member of this company",
      },
      notFound: {
        title: "Not found",
        description: "Company not found",
      },
      server: {
        title: "Server error",
        description: "Internal server error occurred",
      },
      unknown: {
        title: "Unknown error",
        description: "An unknown error occurred",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "There are unsaved changes",
      },
      conflict: {
        title: "Conflict",
        description: "A conflict occurred",
      },
    },
    success: {
      title: "Success",
      description: "Dashboard data loaded",
    },
  },
};
