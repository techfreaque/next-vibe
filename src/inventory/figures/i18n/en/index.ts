export const translations = {
  tags: {
    inventory: "Inventory",
  },
  get: {
    title: "Inventory figures",
    titleShort: "Figures",
    description:
      "Products in stock, running low or sold out, transfers and warehouses, as numbers for dashboards.",
    fields: {
      companyId: {
        label: "Company",
        description: "The company to show dashboard data for",
      },
      range: "Period",
      figures: "Only these figures",
    },
    figures: {
      productsInStock: {
        label: "In stock",
      },
      productsOutOfStock: {
        label: "Out of stock",
      },
      productsLowOnStock: {
        label: "Low stock",
      },
      transfersInTransit: {
        label: "Transfers in transit",
      },
      warehouses: {
        label: "Warehouses",
      },
      stockToWatch: {
        label: "Stock needing attention",
      },
    },
    columns: {
      product: "Product",
      warehouse: "Warehouse",
      available: "Available",
    },
    unnamedProduct: "Unnamed product",
    actions: {
      newOrder: "New purchase order",
    },
    links: {
      stock: "Stock levels",
      transfers: "Transfers",
      warehouses: "Warehouses",
      reorder: "What to reorder",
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
