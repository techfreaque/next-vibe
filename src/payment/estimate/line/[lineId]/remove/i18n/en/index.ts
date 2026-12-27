export const translations = {
  category: "Quotes",
  tags: { payment: "payment", estimate: "quote", lines: "lines" },
  post: {
    title: "Remove quote line",
    titleShort: "Remove line",
    description: "Remove a line item from a draft quote",
    form: {
      title: "Remove quote line",
      description: "Remove this line item from the quote",
    },
    response: {
      estimateId: "Quote",
      success: "Success",
      message: "Status message",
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
      notFound: { title: "Not found", description: "Line item not found" },
      conflict: {
        title: "Conflict",
        description: "Quote must be in DRAFT status to remove lines",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "There are unsaved changes",
      },
    },
    success: {
      title: "Line removed",
      description: "Line item removed from the quote",
    },
  },
  lineId: { label: "Line ID", description: "The line item to remove" },
  widget: {
    lineTotal: "Line total",
    back: "Back",
    submit: "Remove line",
    removed: "Line item removed from quote.",
    confirmTitle: "Remove this line item?",
    confirmDescription:
      "This will permanently remove the line item from the quote. Totals will be recalculated.",
    confirmButton: "Remove",
    cancelButton: "Cancel",
  },
};
