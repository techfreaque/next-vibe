export const translations = {
  category: "Billing",
  tags: {
    payment: "payment",
    invoice: "invoice",
    ar: "accounts-receivable",
  },
  post: {
    title: "New invoice",
    titleShort: "New invoice",
    description: "Prepare an invoice for your customer.",
    form: {
      title: "New invoice",
      description: "Fill in the invoice details",
    },
    response: {
      success: "Invoice created",
      message: "Status message",
      invoice: {
        title: "Invoice",
        subtitle: "Created invoice",
        id: "Invoice ID",
        companyId: "Company ID",
        customerId: "Customer ID",
        invoiceSequenceNumber: "Invoice number",
        currency: "Currency",
        status: "Status",
        dueDate: "Due date",
        notes: "Notes",
        amount: "Amount",
        createdAt: "Created at",
        updatedAt: "Updated at",
      },
    },
    errors: {
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required",
      },
      validation: {
        title: "Validation error",
        description: "Invalid invoice parameters",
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
        description: "Must be an admin or accountant of this company",
      },
      notFound: {
        title: "Not found",
        description: "Company not found",
      },
      conflict: {
        title: "Conflict",
        description: "A conflict occurred",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "There are unsaved changes",
      },
    },
    success: {
      title: "Invoice created",
      description: "Invoice created in draft status",
    },
    widget: {
      issueOnly: "Issue without email",
      issuedNumber: "Invoice {{number}} issued",
      issuedWithoutEmail: "The customer owes {{amount}}. No email was sent.",
      taxHelp: "Enter prices before VAT. VAT is added to the total.",
      sendNow: "Issue invoice",
      customerMissing: "Choose who gets this invoice.",
      closeDefaults: "Done",
      changeDefaults: "Change",
      suppliedOn: "supplied {{date}}",
      suppliedToday: "supplied today",
      ownDate: "Own date",
      termsCustomerNamed: "As agreed with the customer: {{name}}",
      termsCustomer: "As agreed with the customer: {{days}} days",
      termsStandard: "{{days}} days",
      draftNext:
        "The total is {{amount}}. You can now review, issue or send the invoice.",
      draftSaved: "Draft invoice saved",
      draftSavedNumber: "Draft invoice #{{number}} saved",
      draftHint: "Save a draft to review before issuing.",
      items: "Line items",
      itemsDescription:
        "Optional draft lines. Use a decimal VAT rate from 0 to 1.",
      itemsTotalError: "The total is too large for one invoice.",
      customerSelected: "Customer selected",
      clearCustomer: "Clear customer",
      back: "Back",
      submit: "Save draft",
      saving: "Saving draft…",
      retrySave: "Save draft again",
      saveFailed: "Could not save the invoice draft",
      saveFailedHint:
        "Your entries are still here. Review them, then save the draft again.",
      viewButton: "View invoice",
    },
  },
  update: {
    title: "Edit draft",
    titleShort: "Edit",
    description:
      "Change customer, dates, items or notes before the invoice goes out.",
    submit: "Save changes",
    notFound: "This invoice does not exist.",
    onlyDrafts:
      "This invoice is already issued. Void it or write a credit note to correct it.",
    invoiceId: { label: "Invoice", description: "The draft to change" },
    linesDescription:
      "The full list of lines. A line with its id is changed, one without is added, a missing one is removed.",
    success: {
      title: "Draft saved",
      description: "The invoice shows your changes.",
    },
  },
  companyId: {
    label: "Company",
    description: "The company issuing this invoice",
    placeholder: "Enter company ID",
  },
  partnerId: {
    label: "Customer",
    description:
      "Pick the customer from your contacts. Name, email and payment terms come from it.",
  },
  paymentTermsId: {
    label: "Payment terms",
    description:
      "Instalments and early payment discount. Leave empty to use the customer's terms.",
  },
  customerId: {
    label: "Customer account (signed up online)",
    description: "Find a customer by name.",
    placeholder: "Enter customer ID",
  },
  dueDate: {
    label: "Due date",
    description:
      "Leave empty to use the customer's payment terms, or 30 days if there are none.",
    placeholder: "Select due date",
  },
  currency: {
    code: "{{code}}",
    label: "Currency",
    description: "Invoice currency",
    placeholder: "Company currency",
  },
  notes: {
    label: "Notes",
    description: "Optional notes visible on the invoice",
    placeholder: "e.g. Payment terms: 30 days",
  },
  supplyDate: {
    label: "Supply date",
    description:
      "Day the goods or services were delivered. Defaults to the issue date.",
  },
  vatTreatment: {
    label: "VAT treatment",
    description:
      "Domestic VAT, reverse charge or an exemption. Reverse charge and EU supplies need the customer VAT ID.",
    options: {
      DOMESTIC: "Domestic sale with VAT",
      REVERSE_CHARGE_DOMESTIC: "Domestic reverse charge",
      EU_SERVICES_REVERSE_CHARGE: "Services to an EU business (reverse charge)",
      EU_GOODS_EXEMPT: "Goods to an EU business (exempt)",
      EU_TRIANGULAR: "EU triangular transaction (intermediary)",
      EXPORT_EXEMPT: "Export outside the EU (exempt)",
      SERVICES_OUTSIDE_EU:
        "Services to customers outside the EU (not taxed here)",
      EXEMPT: "VAT exempt supply",
    },
  },
};
