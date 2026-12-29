export const translations = {
  category: "Quotes",
  tags: { payment: "payment", estimate: "quote" },
  post: {
    title: "Send the quote or record sending",
    titleShort: "Send quote",
    description:
      "Email the quote to the customer, or note that you sent it yourself.",
    form: {
      title: "Send quote",
      description:
        "Email the quote to the customer, or note that you sent it yourself.",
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
      title: "Quote sent",
      description: "Quote sent",
    },
  },
  estimateId: { label: "Quote ID", description: "The quote to act on" },
  widget: {
    markOnly: "Mark as sent, no email",
    back: "Back",
    submit: "Send by email",
    sent: "Quote sent",
    sendNote:
      "The customer gets a link to read the quote and accept or decline it online. After that you can no longer change it.",
  },
  share: {
    emailFailed:
      "The quote is marked as sent, but the email did not go out. Copy the link and send it yourself.",
    emailTo: "Send to",
    viewUrl: "Customer link",
    emailedTo: "Emailed to",
    emailed:
      "Quote emailed to {{email}} with a link to accept or decline online.",
    noEmail:
      "No email went out. Copy the link if the customer should answer online.",
    copyLink: "Copy customer link",
    linkCopied: "Link copied",
  },
  email: {
    subject: "Quote {{number}} from {{company}}",
    text: "{{company}} sent you quote {{number}}.\n\nRead it and accept or decline online:\n{{url}}",
  },
};
