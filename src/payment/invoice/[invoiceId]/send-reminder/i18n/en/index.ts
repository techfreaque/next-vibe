export const translations = {
  category: "Billing",
  tags: {
    payment: "payment",
    invoice: "invoice",
    ar: "ar",
  },
  post: {
    title: "Prepare payment reminder",
    titleShort: "Prepare reminder",
    description:
      "Create a reminder draft with the current overdue balance and an optional note.",
    form: {
      title: "Prepare reminder",
      description: "Review the outstanding amount before sharing the draft.",
    },
    response: {
      success: "Reminder draft ready",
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
        title: "Not overdue",
        description:
          "A draft requires an open invoice with an outstanding balance and a past due date.",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "There are unsaved changes",
      },
    },
    success: {
      title: "Reminder draft ready",
      description:
        "Saved in invoice history. The reminder is ready to share with the customer.",
    },
  },
  invoiceId: {
    label: "Invoice ID",
    description: "ID of the overdue invoice",
    placeholder: "Enter invoice ID",
  },
  message: {
    label: "Custom message",
    description: "Optional custom message to include in the reminder",
    placeholder: "Add a personal note to the reminder...",
  },
  widget: {
    preview: "Message preview",
    copy: "Copy reminder",
    copied: "Reminder copied",
    copyFailed: "Copy failed. Try again",
    download: "Download reminder",
    subject: "Payment reminder for invoice {{number}}",
    body: "Hi,\n\nJust a quick reminder that {{amount}} is still open. It was due on {{date}}. Could you let us know when you can pay? If you’ve already paid, thank you!",
    back: "Back",
    submit: "Save draft",
    reminderSent:
      "Draft saved to the invoice. You can copy or download it when you’re ready. Nothing was sent.",
    viewInvoice: "View invoice",
    automationTitle: "Automated dunning status",
    policyEnabled: "Automated reminders enabled",
    policyDisabled: "Automated reminders disabled",
    customerExcluded: "Customer excluded from automated reminders",
    holdActive: "Hold active: {{reason}}",
    lastDelivery: "Latest automated delivery: {{stage}} ({{status}})",
    openPolicy: "Reminder policy",
  },
};
