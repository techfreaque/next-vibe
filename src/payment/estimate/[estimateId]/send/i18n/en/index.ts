export const translations = {
  category: "Estimates",
  tags: { payment: "payment", estimate: "estimate" },
  post: {
    title: "Mark estimate as sent",
    titleShort: "Mark estimate as sent",
    description: "Mark estimate as sent to customer",
    form: {
      title: "Mark estimate as sent",
      description: "Mark estimate as sent to customer",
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
      notFound: { title: "Not found", description: "Estimate not found" },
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
      description: "Mark estimate as sent to customer",
    },
  },
  estimateId: { label: "Estimate ID", description: "The estimate to act on" },
  widget: {
    back: "Back",
    submit: "Mark as sent",
    sent: "Estimate marked as sent to customer.",
    sendNote: "Confirm that you have sent this estimate to the customer.",
  },
  share: {
    viewUrl: "Customer link",
    emailedTo: "Emailed to",
    emailed:
      "Quote emailed to {{email}} with a link to accept or decline online.",
    noEmail:
      "No customer email on file. Copy the link and send it to the customer yourself.",
    copyLink: "Copy customer link",
    linkCopied: "Link copied",
  },
  email: {
    subject: "Quote {{number}} from {{company}}",
    text: "{{company}} sent you quote {{number}}.\n\nRead it and accept or decline online:\n{{url}}",
  },
};
