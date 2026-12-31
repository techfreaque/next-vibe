export const translations = {
  tags: {
    purchasing: "Purchasing",
  },
  get: {
    title: "Purchasing figures",
    titleShort: "Figures",
    description:
      "Payments to suppliers, open purchase orders and deliveries, as numbers for dashboards.",
    fields: {
      companyId: {
        label: "Company",
        description: "The company to show dashboard data for",
      },
      range: "Period",
      figures: "Only these figures",
    },
    figures: {
      paidToSuppliers: {
        label: "Paid to suppliers",
        description: "Bank payments matched to a supplier",
      },
      paymentsWithoutBill: {
        label: "Payments without a bill",
        description: "Bank payments to suppliers with no bill attached",
      },
      topSuppliers: {
        label: "Top suppliers",
      },
      draftOrders: {
        label: "Draft purchase orders",
      },
      confirmedOrders: {
        label: "Confirmed purchase orders",
      },
      ordersToReceive: {
        label: "Awaiting delivery",
        description: "Orders sent or confirmed whose goods are not complete",
      },
      lateDeliveries: {
        label: "Late deliveries from suppliers",
      },
      activeSuppliers: {
        label: "Active suppliers",
      },
      openOrderValue: {
        label: "Still to arrive, including tax",
        description:
          "What is still to be delivered on sent and confirmed orders",
      },
      upcomingDeliveries: {
        label: "Upcoming deliveries",
      },
      supplierPerformanceRanking: "Supplier ranking",
      supplierPerformanceByMonth: "Supplier performance by month",
      supplierReliability: {
        label: "Supplier reliability",
        description:
          "On time and complete deliveries of the last 12 months, weakest first",
      },
    },
    payments: {
      one: "1 payment",
      many: "{{count}} payments",
    },
    dueSoon: {
      one: "1 due in the next 7 days",
      many: "{{count}} due in the next 7 days",
    },
    columns: {
      supplier: "Supplier",
      bills: "Bills",
      withoutBill: "Without bill",
      paid: "Paid",
      billed: "Billed",
      order: "Order",
      expected: "Expected",
      total: "Still to arrive, including tax",
    },
    late: "Late",
    links: {
      orders: "All purchase orders",
      suppliers: "Suppliers",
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
