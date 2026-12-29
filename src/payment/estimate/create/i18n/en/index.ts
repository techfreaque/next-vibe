export const translations = {
  category: "Quotes",
  tags: {
    payment: "payment",
    estimate: "quote",
    ar: "accounts-receivable",
  },
  post: {
    title: "New quote",
    titleShort: "New quote",
    description:
      "Say what you offer and at what price. It stays a draft until you send it.",
    form: {
      title: "New quote",
      description: "Fill in the quote details",
    },
    response: {
      success: "Quote created",
      message: "Status message",
      estimate: {
        title: "Quote",
        subtitle: "Created quote",
        id: "Quote ID",
        companyId: "Company ID",
        estimateNumber: "Quote number",
        status: "Status",
        customerId: "Customer ID",
        customerEmail: "Customer email",
        customerName: "Customer name",
        currency: "Currency",
        validUntil: "Valid until",
        title_field: "Title",
        notes: "Notes",
        terms: "Terms",
        subtotal: "Subtotal",
        taxAmount: "Tax amount",
        total: "Total",
        invoiceId: "Invoice ID",
        createdAt: "Created at",
        updatedAt: "Updated at",
      },
    },
    errors: {
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required",
      },
      validation: {
        title: "Validation error",
        description: "Invalid quote parameters",
      },
      server: {
        title: "Server error",
        description: "Internal server error occurred",
      },
      unknown: {
        title: "Unknown error",
        description: "An unknown error occurred",
      },
      network: {
        title: "Network error",
        description: "Network error occurred",
      },
      forbidden: {
        title: "Forbidden",
        description: "Must be an admin or accountant of this company",
      },
      notFound: {
        title: "Not found",
        description: "Company not found",
      },
      conflict: {
        title: "Conflict",
        description: "A conflict occurred",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "There are unsaved changes",
      },
    },
    success: {
      title: "Success",
      description: "Quote created in draft status",
    },
    widget: {
      send: "Send to customer",
      more: "Notes and terms",
      linePlaceholder: "What do you offer?",
      otherRate: "Other rate",
      item: "Description",
      quantity: "Quantity",
      price: "Unit price",
      vatRate: "VAT %",
      add: "Add line",
      remove: "Remove line",
      empty: "Add the goods or services you are quoting.",
      summary: "Summary",

      back: "Back",
      submit: "Save quote",
      viewButton: "View quote",
    },
  },
  companyId: {
    label: "Company ID",
    description: "The company issuing this quote",
    placeholder: "Enter company ID",
  },
  opportunityId: {
    label: "Deal",
    description:
      "The deal this quote belongs to. It moves along when you send the quote and is won when the customer accepts.",
  },
  update: {
    title: "Edit quote",
    titleShort: "Edit",
    description:
      "Change customer, items, prices and notes. This works until you send the quote.",
    linesDescription: "All items of the quote. What you leave out is removed.",
    success: "Quote saved",
    submit: "Save quote",
    notFound: "This quote does not exist anymore.",
    onlyDrafts:
      "This quote is already sent. Duplicate it if you want to change something.",
  },
  partnerId: {
    label: "Customer",
    description:
      "Pick the customer from your contacts. Name and email come from it.",
  },
  customerId: {
    label: "Customer ID",
    description: "Optional: UUID of the customer",
    placeholder: "Enter customer ID",
  },
  customerEmail: {
    label: "Customer email",
    description: "Customer email address",
    placeholder: "customer@example.com",
  },
  customerName: {
    label: "Customer name",
    description: "Customer name",
    placeholder: "Enter customer name",
  },
  currency: {
    code: "{{code}}",
    label: "Currency",
    description: "Quote currency",
    placeholder: "Company currency",
  },
  validUntil: {
    label: "Valid until",
    description: "Date until which this quote is valid",
    placeholder: "Select expiry date",
  },
  title: {
    label: "Title",
    description: "Short title for this quote",
    placeholder: "e.g. Website redesign",
  },
  notes: {
    label: "Notes",
    description: "Optional notes visible on the quote",
    placeholder: "e.g. Prices valid for 30 days",
  },
  terms: {
    label: "Terms",
    description: "Payment or delivery terms",
    placeholder: "e.g. 50% upfront, 50% on delivery",
  },
  lines: {
    label: "Line items",
    description: "Items included in this quote",
  },
};
