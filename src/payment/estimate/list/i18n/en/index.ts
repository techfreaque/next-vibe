export const translations = {
  category: "Quotes",
  tags: {
    payment: "payment",
    estimate: "quote",
    list: "list",
  },
  get: {
    title: "Quotes",
    titleShort: "Quotes",
    description:
      "Search quotes by reference, customer, email, title or quote ID, and filter by company or status.",
    form: {
      title: "Quote filters",
      description: "Filter and paginate quotes",
    },
    response: {
      totalCount: "Total count",
      id: "Quote ID",
      estimateNumber: "Quote number",
      status: "Status",
      customerId: "Customer ID",
      customerName: "Customer",
      currency: "Currency",
      total: "Total",
      validUntil: "Valid until",
      lineCount: "Line count",
      createdAt: "Date",
      updatedAt: "Updated at",
    },
    errors: {
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required",
      },
      validation: {
        title: "Validation error",
        description: "Invalid parameters",
      },
      server: { title: "Server error", description: "Internal server error" },
      unknown: {
        title: "Unknown error",
        description: "An unknown error occurred",
      },
      network: {
        title: "Network error",
        description: "Network error occurred",
      },
      forbidden: { title: "Forbidden", description: "Access denied" },
      notFound: { title: "Not found", description: "Company not found" },
      conflict: { title: "Conflict", description: "A conflict occurred" },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "There are unsaved changes",
      },
    },
    success: {
      title: "Success",
      description: "Quotes retrieved",
    },
  },
  enums: {
    estimateStatus: {
      DRAFT: "Draft",
      SENT: "Sent",
      ACCEPTED: "Accepted",
      DECLINED: "Declined",
      EXPIRED: "Expired",
      CONVERTED: "Converted",
    },
  },
  companyId: {
    label: "Company ID",
    description: "Filter by company",
    placeholder: "Enter company ID",
  },
  search: {
    label: "Search documents",
    description:
      "Search quotes by reference, customer, email, title or quote ID, and filter by company or status.",
    placeholder: "Quote number, customer or title",
  },
  status: {
    label: "Status",
    description: "Filter by status",
    placeholder: "All statuses",
  },
  partnerId: {
    label: "Contact",
    description: "Show only documents for this customer contact.",
  },
  customerId: {
    label: "Customer ID",
    description: "Filter by customer",
    placeholder: "Enter customer ID",
  },
  page: {
    label: "Page",
    description: "Page number",
  },
  pageSize: {
    label: "Page size",
    description: "Items per page",
  },
  widget: {
    presetWaiting: "Waiting for answer",
    presetToInvoice: "Accepted, not invoiced",
    filters: "Filters",
    pageCount: "Total pages",
    back: "Back",
    title: "Quotes",
    newEstimate: "New quote",
    loading: "Loading quotes...",
    noEstimates: "No quotes yet.",
    noEstimatesHint: "Create your first quote to get started.",
    empty: {
      title: "No quotes yet.",
      hint: "Create your first quote to get started.",
      cta: "New quote",
    },
    valid: "Valid",
    lines: "lines",
    line: "line",
    view: "View",
    status: {
      draft: "Draft",
      sent: "Sent",
      accepted: "Accepted",
      declined: "Declined",
      expired: "Expired",
      converted: "Converted",
    },
  },
};
