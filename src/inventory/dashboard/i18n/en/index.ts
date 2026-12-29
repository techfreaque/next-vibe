export const translations = {
  tags: {
    inventory: "Inventory",
    dashboard: "dashboard",
  },
  get: {
    title: "Inventory overview",
    titleShort: "Overview",
    description:
      "What is in stock, what runs low and which transfers are on their way.",
    companyId: {
      label: "Company",
      description: "The company to show dashboard data for",
    },
    period: "Period",
    noCompany:
      "You are not part of a company yet. Create one or ask to be invited.",
    noWarehouses: {
      title: "No warehouses yet",
      message: "Create a warehouse to start receiving and moving stock.",
    },
    actions: {
      createProduct: "Add product",
      reorder: "Reorder",
      newTransfer: "New transfer",
      receiveStock: "Receive stock",
      createWarehouse: "Create warehouse",
    },
    links: {
      stock: "Stock levels",
      transfers: "Transfers",
      warehouses: "Warehouses",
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
