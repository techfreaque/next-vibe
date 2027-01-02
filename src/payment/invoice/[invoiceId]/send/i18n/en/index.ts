export const translations = {
  category: "Billing",
  tags: {
    payment: "payment",
    invoice: "invoice",
  },
  post: {
    title: "Issue invoice",
    titleShort: "Issue invoice",
    description:
      "The invoice gets its final number and goes into your books. After that you can only cancel it or correct it with a credit note.",
    form: {
      title: "Issue invoice",
      description: "Create a customer view link after issuing.",
    },
    response: {
      success: "Invoice issued",
      message: "Status message",
      viewUrl: "Customer view URL",
    },
    errors: {
      invoiceLines: "Add invoice lines with a positive total before issuing.",
      posting:
        "Check the invoice total, company currency, accounting period and posting accounts.",
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required",
      },
      validation: {
        title: "Validation error",
        description: "Invalid parameters",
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
        description: "Access forbidden",
      },
      notFound: {
        title: "Not found",
        description: "Invoice not found",
      },
      conflict: {
        title: "Conflict",
        description: "Invoice is not in draft status",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "There are unsaved changes",
      },
    },
    success: {
      title: "Invoice issued",
      description: "The customer view link is ready to share.",
    },
  },
  invoiceId: {
    label: "Invoice ID",
    description: "ID of the invoice to send",
    placeholder: "Enter invoice ID",
  },
  delivery: {
    share: "Share invoice",
    description:
      "Copy the customer view link or send it to the email saved on the invoice.",
    send: "Send by email",
    confirmDescription: "Send the invoice link to the confirmed recipient.",
    recipient: "Invoice recipient",
    noRecipient:
      "No eligible recipient is saved on this invoice. You can still copy the link.",
    status: "Email status",
    notIssued: "Only issued invoices can be shared.",
    recipientChanged:
      "The invoice recipient has changed or is unavailable. Open Share invoice again.",
    emailSubject: "Invoice {{number}}",
    emailText:
      "{{company}} has issued invoice {{number}}. Open the invoice here:\n{{url}}",
    states: {
      ready: "Ready to send",
      pending:
        "An email attempt is in progress or unconfirmed. Sending is paused.",
      accepted: "Accepted by the mail server.",
      retryable: "The mail server was not contacted. You can retry.",
      uncertain:
        "We could not confirm the mail outcome. Check with the recipient before sending the link separately.",
    },
  },
  widget: {
    customerMissing:
      "This invoice has no customer, so nobody can receive it. Create it again and choose a customer.",
    emailFailed:
      "The invoice is issued, but the email did not go out: {{reason}}",
    issued: "Invoice {{number}} is issued.",
    sentTo: "Sent to {{email}}.",
    emailTo: "Send to",
    explain:
      "The customer gets the invoice as a PDF. After that it can no longer be changed.",
    explainEInvoice:
      "The customer gets an e-invoice (ZUGFeRD): a PDF that their software can read too. After that it can no longer be changed.",
    issueOnly: "Issue without sending",
    issueAndSend: "Issue and send",
    back: "Back",
    submit: "Issue invoice",
    sent: "It has not been sent yet.",
    copy: "Copy customer link",
    copied: "Link copied",
    copyError: "Could not copy the link. Select and copy the URL above.",
    viewUrl: "Customer view link",
  },
};
