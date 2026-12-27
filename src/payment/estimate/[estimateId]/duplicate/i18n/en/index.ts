export const translations = {
  category: "Quotes",
  tags: { payment: "payment", estimate: "quote" },
  post: {
    title: "Duplicate quote",
    titleShort: "Duplicate",
    description: "Clone this quote to a new draft",
    form: {
      title: "Duplicate quote",
      description: "Clone this quote to a new draft",
    },
    response: {
      success: "Success",
      message: "Status message",
      newEstimateId: "New quote",
      estimateNumber: "New quote number",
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
      title: "Quote duplicated",
      description: "A new draft quote has been created",
    },
  },
  estimateId: {
    label: "Quote ID",
    description: "The quote to duplicate",
  },
  widget: {
    cancel: "Cancel",
    loading: "Loading quote",
    total: "Total",
    created: "Draft {{number}} created with the same lines.",
    back: "Back",
    submit: "Duplicate quote",
    viewDuplicate: "Open the copy",
    duplicateNote:
      "A new draft quote will be created with the same lines and details.",
  },
};
