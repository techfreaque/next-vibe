export const translations = {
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
      commissionAttribution: "Commission by salesperson",
      commissionSummary: "Total",
      productProfit: {
        unknown:
          "Gross profit is unavailable. No product has a recorded stock cost for every sale and refund in this period.",
        label: "Gross profit from recorded stock costs",
        description:
          "Sales before tax and after credits, less recorded stock costs. Profit is shown only when every sale and refund for a product has a matching till stock movement in company currency. Invoices have no direct link to their stock costs. Overhead is excluded.",
        sales: "Net sales",
        cost: "Recorded stock costs",
        missing: "Sales or refunds without matched costs",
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
        label: "Orders to invoice",
      },
      confirmedOrders: {
        label: "Orders",
      },
      soldAmount: {
        label: "Sold",
      },
      salesByMonth: {
        label: "Sales by month",
      },
      requestList: {
        label: "Requests",
      },
      draftOrderList: {
        label: "Draft orders",
      },
      orderToInvoiceList: {
        label: "Orders to invoice",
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
