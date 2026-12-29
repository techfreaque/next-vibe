export const translations = {
  category: "Billing",
  tags: {
    payment: "payment",
    invoice: "invoice",
    ar: "ar",
    creditNote: "credit-note",
  },
  post: {
    title: "Create credit note",
    titleShort: "Credit note",
    description:
      "Issue a full or partial credit for a posted invoice. The note reverses the corresponding receivable, revenue and VAT.",
    form: {
      title: "Create credit note",
      description: "Issue a credit against an existing invoice",
    },
    response: {
      success: "Credit note created",
      message: "Status message",
      creditNote: {
        title: "Credit note",
        subtitle: "Created credit note details",
        id: "Credit note ID",
        invoiceId: "Original invoice ID",
        companyId: "Company ID",
        currency: "Currency",
        status: "Status",
        amount: "Amount",
        reason: "Reason",
        createdAt: "Created at",
        updatedAt: "Updated at",
      },
    },
    errors: {
      creditLines:
        "Enter credit lines with positive quantities and VAT rates from the original invoice.",
      creditLimit: "That is more than can still be credited on this invoice.",
      originalPosting:
        "Reconcile the original invoice posting before issuing a credit.",
      posting:
        "Check the company currency, open accounting period and original posting accounts.",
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
        title: "Cannot credit",
        description: "Only OPEN or PAID invoices can have credit notes",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "There are unsaved changes",
      },
    },
    success: {
      title: "Success",
      description: "Credit note created and journal entry posted",
    },
    widget: {
      readFailed: "Could not load the selected invoice",
      retryRead: "Retry invoice",
      number: "Credit note number",
      amountLabel: "{{label}} · {{amount}}",
      available: "Credit available",
      dismiss: "Close",
      namedSource: "Source invoice {{reference}}",
      sourceInvoice: "Source invoice",
      changeInvoice: "Change invoice",
      openNamedNote: "Open credit note {{reference}}",
      openNote: "Open credit note",
      itemsHint:
        "Change quantity or price to what you credit. You check everything before it is issued.",
      remainsAfter: "After this, {{amount}} of the invoice remains.",
      settleCredit: "Pay back or keep",
      reviewCredit: "Review credit",
      backToItems: "Back to items",
      reviewStep: "Items to credit",
      openNamedSource: "Open invoice {{reference}}",
      openSource: "Open source invoice",
      chooseInvoice: "Choose an issued invoice",
      modes: {
        amount: "An amount",
        items: "Selected items",
        full: "Full invoice",
      },
      amountQuestion: "How much was too much?",
      amountHint: "Including VAT. The VAT is corrected with it.",
      amountLimit:
        "The most you can credit is {{amount}}. Enter a smaller amount.",
      amountLine: "Price correction for {{reference}}",
      partial: "Selected items",
      creditTotal: "Credit to issue",
      unavailable: "This invoice has no amount available to credit.",
      issue: "Issue credit note",
      issued: "Credit note issued",
      back: "Back",
      submit: "Create credit note",
    },
  },
  invoiceId: {
    label: "Invoice ID",
    description: "The invoice being credited",
    placeholder: "Enter invoice ID",
  },
  companyId: {
    label: "Company ID",
    description: "Company issuing the credit note",
    placeholder: "Enter company ID",
  },
  reason: {
    label: "Reason",
    description: "Why this credit is being issued",
    placeholder: "Describe the reason for the credit",
  },
  lineItems: {
    label: "Line items",
    description:
      "Optional partial credit lines. If omitted, full credit is applied.",
    placeholder: "",
  },
};
