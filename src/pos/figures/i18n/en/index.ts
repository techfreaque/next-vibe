export const translations = {
  tags: {
    pos: "POS",
  },
  get: {
    title: "Till figures",
    titleShort: "Figures",
    description: "Sales, refunds and open tills, as numbers for dashboards.",
    fields: {
      companyId: {
        label: "Company",
        description: "The company to show dashboard data for",
      },
      range: "Period",
      figures: "Only these figures",
    },
    figures: {
      grossSales: {
        label: "Till sales before refunds",
      },
      netSales: {
        label: "Till sales after refunds",
        description: "Completed sales minus refunds of the same period",
      },
      refunds: {
        label: "Refunds at the till",
      },
      openTills: {
        label: "Open tills",
      },
      tills: {
        label: "Tills",
      },
    },
    sales: {
      one: "1 sale",
      many: "{{count}} sales",
    },
    refunds: {
      one: "1 refund",
      many: "{{count}} refunds",
    },
    tillsActive: "{{active}} active of {{total}}",
    columns: {
      till: "Till",
      location: "Location",
      currency: "Currency",
      expectedCash: "Cash that should be in the till",
      status: "Status",
    },
    states: {
      selling: "Selling",
      ready: "Ready",
      inactive: "Inactive",
    },
    actions: {
      openRegister: "Start selling",
      reviewShift: "Check cash",
      closeTill: "Count cash",
      openTill: "Open till",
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
