export const translations = {
  figureNames: {
    commissionWarnings: "Commission: what to check",
    commission: "Commission earned",
  },
  tags: {
    sales: "sales",
  },
  get: {
    title: "Sales figures",
    titleShort: "Figures",
    description:
      "Open quotes, orders, sales and the documents waiting for you, as numbers for dashboards.",
    fields: {
      companyId: {
        label: "Company",
        description: "The company whose sales you want to see.",
      },
      range: "Period",
      figures: "Only these figures",
    },
    figures: {
      commissionAttribution: "Sales behind the commission",
      commissionSummary: "Commission by currency",
      productProfit: {
        label: "What’s left after purchase costs",
        unknown:
          "No product can be ranked yet. Add the missing purchase prices below.",
        description:
          "Ranked by how much is left after purchase costs, with a separate ranking per currency. We use recorded costs first and estimate missing costs from the product’s purchase price. Products without enough information are listed below the ranking. Rent and wages are excluded.",
        sales: "Sales before tax",
        cost: "Recorded purchase costs",
        missing: "Purchase price missing",
        amount: "Amount left",
        basis: "Cost basis",
        estimated: "Estimated",
        recorded: "Recorded costs",
        foreignCurrency: "Sale in a different currency",
        addPrice: "Add purchase price",
        editPrice: "Change purchase price",
      },
      productRevenue: {
        label: "Money from sales before tax and after credits",
        description:
          "Ranks products within each currency by posted invoice and till sales during the selected period, less credits and refunds. Costs are excluded. Credits without a product appear separately.",
        product: "Product",
        rank: "Rank",
        unallocated: "Credits without a product",
      },
      openQuotes: {
        label: "Open quotes",
      },
      quotedAmount: {
        label: "Quoted, not yet ordered",
      },
      ordersToShip: {
        label: "Orders to ship",
      },
      ordersToInvoice: {
        label: "Sales orders to invoice",
      },
      confirmedOrders: {
        label: "Confirmed sales orders",
      },
      soldAmount: {
        label: "Amount sold",
      },
      salesByMonth: {
        label: "Sales by month",
      },
      requestList: {
        label: "Requests from customers",
      },
      draftOrderList: {
        label: "Draft sales orders",
      },
      orderToInvoiceList: {
        label: "Which sales orders to invoice",
      },
      latestDocuments: {
        label: "Latest orders and quotes",
      },
      commission: {
        label: "Commission",
        description: "Earned by your salespeople in the period",
      },
      commissionByPerson: {
        label: "Commission per salesperson",
        description: "Sales and commission of each person in the period",
      },
    },
    columns: {
      salesperson: "Salesperson",
      number: "Number",
      kind: "Type",
      customer: "Customer",
      date: "Date",
      total: "Total",
      sales: "Sales",
      request: "Request",
      stage: "Stage",
      status: "Status",
      value: "Value",
    },
    kinds: {
      quote: "Quote",
      order: "Order",
    },
    links: {
      quotes: "All quotes",
      orders: "All orders",
      sales: "All sales",
      requests: "All requests",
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
