export const translations = {
  figureNames: {
    registerTotals: "Sales by currency",
  },
  category: "Sales",
  tags: {
    sales: "sales",
    register: "sales register",
  },
  enums: {
    channel: {
      website: "Website",
      pos: "Shop counter",
      invoice: "Invoice",
    },
    kind: {
      sale: "Sale",
      refund: "Refund",
    },
  },
  list: {
    title: "All sales",
    titleShort: "All sales",
    description:
      "Every sale and refund in one list: website payments, invoices and the shop counter, dated on the day the money came in.",
    fields: {
      companyId: {
        label: "Company",
        description: "The company whose sales you want to see.",
      },
      search: {
        label: "Search",
        description: "Number or customer name.",
        placeholder: "Number or customer",
      },
      channel: {
        label: "Channel",
        description: "Where the sale happened.",
        placeholder: "All channels",
      },
      kind: {
        label: "Type",
        description: "Sales or refunds.",
        placeholder: "Sales and refunds",
      },
      from: { label: "From", description: "First day (invoice date)." },
      to: { label: "To", description: "Last day (invoice date)." },
      page: { label: "Page", description: "Page number." },
      pageSize: { label: "Per page", description: "Rows per page." },
    },
    response: {
      total: "Number of sales",
      currentPage: "Page",
      pageSizeApplied: "Per page",
      pageCount: "Pages",
      selectedCompanyId: "Company",
      sales: "Sales",
      id: "Id",
      source: "Record",
      day: "Date",
      number: "Number",
      customerName: "Customer",
      channel: "Channel",
      provider: "Payment provider",
      kind: "Type",
      currency: "Currency",
      amount: "Amount",
      pageTotals: "Totals on this page",
      totals: "Totals by currency",
    },
    widget: {
      loading: "Loading sales...",
      empty: "No sales in this period.",
      emptyHint:
        "Website payments, invoices and shop sales show up here the day they are paid.",
      noMatch: "No sale matches these filters.",
      count: "{{shown}} of {{total}} sales",
      previous: "Previous",
      next: "Next",
      pageOf: "Page {{page}} of {{pages}}",
      noCustomer: "No customer",
      presetThisYear: "This year",
      presetRefunds: "Refunds",
      presetWebsite: "Website",
      all: "All",
    },
    errors: {
      validation: {
        title: "Check your input",
        description: "A filter value is not valid.",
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
        description: "Something changed while loading. Reload the list.",
      },
      server: {
        title: "Could not load sales",
        description: "The server failed to load the sales. Try again.",
      },
      unknown: {
        title: "Something went wrong",
        description: "The sales could not be loaded. Try again.",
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
      title: "Sales loaded",
      description: "Every sale and refund of the period.",
    },
  },
};
