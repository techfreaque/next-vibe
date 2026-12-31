export const translations = {
  tags: {
    payment: "payment",
  },
  get: {
    title: "Billing figures",
    titleShort: "Figures",
    description:
      "Open and overdue invoices, unpaid bills, drafts and sent quotes, as numbers for dashboards.",
    fields: {
      recurringSearch: "Search recurring invoices",
      companyId: {
        label: "Company",
        description: "The company to show dashboard data for",
      },
      range: "Period",
      figures: "Only these figures",
    },
    figures: {
      recurringMonthly: {
        label: "Recurring: amount per month",
        description:
          "What running invoices bring in one month. Quarters and years are spread evenly.",
      },
      recurringRunning: "Recurring: running",
      recurringDueSoon: "Recurring: due in the next 7 days",
      recurringOverdue: "Recurring: payment overdue",
      openInvoices: {
        label: "Open invoices",
      },
      overdueInvoices: {
        label: "Overdue from customers",
      },
      unpaidBills: {
        label: "Unpaid bills",
      },
      billsToPay: {
        label: "Bills to pay",
        description: "Approved supplier bills less what is already paid",
      },
      draftInvoices: {
        label: "Draft invoices",
        note: "Not issued yet",
      },
      sentQuotes: {
        label: "Quotes sent",
      },
      recentInvoices: {
        label: "Recent invoices",
      },
      recentQuotes: {
        label: "Recent quotes",
      },
      billsReceived: {
        label: "Bills received",
      },
      billsSettled: {
        label: "Bills settled",
      },
      recentBills: {
        label: "Latest bills",
      },
      customersOverLimit: {
        label: "Customers over their limit",
        description: "Owe more than the credit limit you set for them",
      },
      lateInstalments: {
        label: "Late instalments",
        description: "Instalments of running payment plans past their date",
      },
      lateFeesApproved: "Late fees approved",
      lateFeesWaived: "Late fees not charged",
      lateFeeOverdueInvoices: "Overdue invoices",
      lateFeesToApprove: {
        label: "Late fees to approve",
        description: "Calculated for overdue invoices and not decided yet",
      },
    },
    documents: {
      one: "1 document",
      many: "{{count}} documents",
    },
    drafts: {
      one: "1 draft",
      many: "{{count}} drafts",
    },
    columns: {
      supplier: "Supplier",
      date: "Date",
      customer: "Customer",
      number: "Number",
      due: "Due",
      validUntil: "Valid until",
      status: "Status",
      total: "Total",
      open: "Open",
    },
    noCustomer: "No customer",
    unnumbered: "Draft",
    actions: {
      send: "Send",
      makeInvoice: "Make invoice",
    },
    links: {
      recurring: "Recurring invoices",
      invoices: "All invoices",
      quotes: "Quotes",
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
