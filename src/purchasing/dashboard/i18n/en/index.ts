export const translations = {
  tags: {
    purchasing: "Purchasing",
    dashboard: "dashboard",
  },
  get: {
    title: "Purchasing overview",
    titleShort: "Overview",
    description:
      "Payments to suppliers, latest bills, open purchase orders and deliveries of your company.",
    companyId: {
      label: "Company",
      description: "The company to show dashboard data for",
    },
    period: "Period",
    noCompany:
      "You are not part of a company yet. Create one or ask to be invited.",
    actions: {
      newOrder: "New purchase order",
      newSupplier: "New supplier",
    },
    links: {
      orders: "All purchase orders",
      suppliers: "Suppliers",
      bills: "Supplier bills",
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
