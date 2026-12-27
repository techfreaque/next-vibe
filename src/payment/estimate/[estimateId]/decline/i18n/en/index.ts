export const translations = {
  category: "Quotes",
  tags: { payment: "payment", estimate: "quote" },
  post: {
    title: "Decline quote",
    titleShort: "Mark as declined",
    description: "Mark quote as declined by customer",
    form: {
      title: "Decline quote",
      description: "Mark quote as declined by customer",
    },
    response: { success: "Success", message: "Status message" },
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
      notFound: { title: "Not found", description: "Quote not found" },
      conflict: {
        title: "Conflict",
        description: "Cannot perform action in current status",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "There are unsaved changes",
      },
    },
    success: {
      title: "Success",
      description: "Mark quote as declined by customer",
    },
  },
  estimateId: { label: "Quote ID", description: "The quote to act on" },
  widget: {
    loading: "Loading quote",
    unavailable: "Only sent quotes can be declined.",
    total: "Total",
    back: "Back",
    submit: "Decline quote",
    declined: "Quote marked as declined.",
    confirmTitle: "Decline this quote?",
    confirmDescription:
      "This will mark the quote as declined. This action cannot be undone.",
    confirmButton: "Decline",
    cancelButton: "Cancel",
  },
};
