export const translations = {
  figureNames: {
    prepaidMovements: "Prepaid stock movements per month",
    prepaidDifference: "Prepaid stock: difference from the ledger",
    prepaidLedger: "Prepaid stock in the ledger",
    stockProductValues: "Stock value by product",
    stockCurrencyTotals: "Stock value by currency",
  },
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
        label: "Products in stock",
      },
      productsOutOfStock: {
        label: "Products out of stock",
      },
      productsLowOnStock: {
        label: "Products low on stock",
      },
      transfersInTransit: {
        label: "Transfers in transit",
      },
      warehouses: {
        label: "Warehouses",
      },
      stockToWatch: {
        label: "Low or sold out today",
      },
      stockValue: {
        label: "Stock value",
        description: "What the goods in stock cost, first in, first out",
      },
      expiringValue: {
        label: "Value expiring soon",
        description: "Cost of batches that expire within 30 days",
      },
      expiredValue: {
        label: "Expired value",
        description: "Cost of batches past their date",
      },
      stockByAge: {
        label: "Stock by age",
        description: "How long the goods have been in stock",
      },
      prepaidValue: {
        label: "Prepaid with suppliers",
        description: "What is left on accounts you pay in advance",
      },
      prepaidLow: {
        label: "Balances to top up",
        description: "Prepaid accounts that are low or empty",
      },
      prepaidBalances: {
        label: "Prepaid balance per supplier",
        description: "The largest balance first",
      },
    },
    columns: {
      reorder: "Reordering",
      supplier: "Supplier",
      age: "Age",
      quantity: "Quantity",
      value: "Value",
      product: "Product",
      warehouse: "Warehouse",
      available: "Available",
    },
    reorder: {
      noRule: "No minimum stock set",
      covered: "Incoming stock covers the minimum",
      needed: "Reorder needed",
      inactive: "Product inactive",
    },
    unnamedProduct: "Unnamed product",
    actions: {
      newOrder: "Start a manual order",
    },
    links: {
      valuation: "Stock valuation",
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
