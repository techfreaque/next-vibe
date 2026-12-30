export const translations = {
  category: "Quotes",
  tags: { payment: "payment", estimate: "quote" },
  post: {
    title: "Accept quote",
    titleShort: "Mark as accepted",
    description: "Mark quote as accepted by customer",
    form: {
      title: "Accept quote",
      description: "Mark quote as accepted by customer",
    },
    response: {
      success: "Success",
      message: "Status message",
      orderId: "Sales order id",
      orderNumber: "Sales order",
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
      partner:
        "The customer contact is archived or belongs to another company, or a product is not in this company's catalog. Fix the quote first.",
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
      description: "Mark quote as accepted by customer",
    },
  },
  estimateId: { label: "Quote ID", description: "The quote to act on" },
  widget: {
    cancel: "Cancel",
    loading: "Loading quote",
    unavailable: "You can’t create an order from this quote right now.",
    total: "Total",
    back: "Back",
    submit: "Accept quote",
    accepted: "Quote marked as accepted.",
    orderCreated: "Sales order {{orderNumber}} is created and confirmed.",
    openOrder: "Open sales order",
    confirmOrder: "Record the customer’s yes and create the confirmed order.",
    createOrder: "Create order",
    confirmMessage: "This will mark the quote as accepted by the customer.",
  },
};
