export const translations = {
  category: "Quotes",
  tags: { payment: "payment", estimate: "quote", invoice: "invoice" },
  post: {
    title: "Convert quote to invoice",
    titleShort: "Convert to invoice",
    description: "Convert an accepted quote into a draft invoice",
    form: {
      title: "Convert to invoice",
      description: "Convert this quote to an invoice",
    },
    response: {
      success: "Converted to invoice",
      message: "Status message",
      invoiceId: "Created invoice ID",
    },
    errors: {
      orderExists:
        "Nothing on order {{orderNumber}} is ready to invoice: goods are invoiced once delivered. Open the order to see what is left.",
      reconcile:
        "The saved items and quote total disagree. Duplicate the quote to review and correct the draft.",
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
      notFound: { title: "Not found", description: "Quote not found" },
      conflict: {
        title: "Conflict",
        description: "Quote must be in SENT or ACCEPTED status to convert",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "There are unsaved changes",
      },
    },
    success: { title: "Success", description: "Quote converted to invoice" },
  },
  estimateId: { label: "Quote ID", description: "The quote to convert" },
  widget: {
    back: "Back",
    submit: "Convert to invoice",
    converted: "Invoice created from this quote.",
    savedDraftNumber: "Draft invoice #{{number}} created",
    savedDraft: "Draft invoice created",
    convertedNumber: "Converted from quote {{number}}.",
    viewInvoice: "Open draft invoice",
    convertNote:
      "A draft invoice will be created with the same line items. The quote will be marked as converted.",
  },
};
