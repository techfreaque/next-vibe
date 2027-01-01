export const translations = {
  category: "Payments",
  subCategory: "Payment terms",
  tags: {
    paymentTerms: "payment terms",
  },
  defaults: {
    immediate: "Due immediately",
    days14: "14 days net",
    days30: "30 days net",
    days30Discount2: "30 days net, 2% within 10 days",
    half30: "50% now, 50% in 30 days",
  },
  describe: {
    now: "{{percent}}% now",
    days: "{{percent}}% in {{days}} days",
    endOfMonth: "{{percent}}% at month end after {{days}} days",
    discount: "{{discount}}% off within {{days}} days",
  },
  schedule: {
    heading: "Payment terms: {{name}}",
    instalment: "{{amount}} due on {{date}}",
    discount:
      "Pay {{amount}} by {{date}} ({{percent}}% early payment discount)",
  },
  fields: {
    companyId: {
      label: "Company",
      description: "The company these payment terms belong to.",
      placeholder: "Pick a company",
    },
    termId: {
      label: "Payment terms",
      description: "The payment terms to change.",
    },
    name: {
      label: "Name",
      description: "Shown on invoices and in pickers, e.g. 30 days net.",
      placeholder: "30 days net",
    },
    note: {
      label: "Text on documents",
      description: "Printed on invoices. Leave empty to print the instalments.",
      placeholder: "Payable without deduction within 30 days.",
    },
    lines: {
      label: "Instalments",
      description:
        "Each instalment is a share of the total due after a number of days. The shares add up to 100%.",
    },
    percent: { label: "Share (%)" },
    days: { label: "Days" },
    endOfMonth: { label: "End of month" },
    discountPercent: { label: "Discount (%)" },
    discountDays: { label: "Discount days" },
  },
  response: {
    id: "ID",
    name: "Name",
    summary: "Instalments",
    note: "Text on documents",
    isActive: "Active",
    isDefault: "Standard",
    canWrite: "Can edit",
    lineCount: "Instalments",
  },
  list: {
    title: "Payment terms",
    titleShort: "Payment terms",
    description:
      "Due dates, instalments and early payment discounts your invoices use.",
    success: {
      title: "Payment terms loaded",
      description: "The company's payment terms are listed.",
    },
    widget: {
      add: "New payment terms",
      edit: "Edit",
      archive: "Archive",
      empty: "No payment terms yet.",
      standardBadge: "Standard",
    },
  },
  create: {
    title: "New payment terms",
    titleShort: "New terms",
    description: "Set instalments and an optional early payment discount.",
    success: {
      title: "Payment terms created",
      description: "Pick them on a contact or an invoice.",
    },
  },
  update: {
    title: "Edit payment terms",
    titleShort: "Edit terms",
    description:
      "Changes apply to new invoices. Issued invoices keep their schedule.",
    success: {
      title: "Payment terms saved",
      description: "New invoices use the changed terms.",
    },
  },
  archive: {
    title: "Archive payment terms",
    titleShort: "Archive",
    description: "Hide these terms from pickers.",
    success: {
      title: "Payment terms archived",
      description: "They no longer show in pickers.",
    },
    widget: {
      consequence:
        "Contacts that use these terms keep them until you pick others. Issued invoices are not changed.",
    },
  },
  lineEditor: {
    add: "Add instalment",
    remove: "Remove",
    total: "Total: {{percent}}%",
  },
  widget: {
    back: "Back",
    cancel: "Cancel",
    create: "Create",
    save: "Save",
  },
  errors: {
    sumNot100: "The instalment shares must add up to exactly 100%.",
    discountDays: "Discount days must not be later than the instalment's days.",
    termNotFound: "These payment terms do not exist in this company.",
    noCompany: "You are not a member of any company yet.",
    validation: {
      title: "Check your input",
      description: "Some values are missing or out of range.",
    },
    network: {
      title: "Network error",
      description: "The server could not be reached. Try again.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to manage payment terms.",
    },
    forbidden: {
      title: "No access",
      description: "Your role in this company cannot change payment terms.",
    },
    notFound: {
      title: "Not found",
      description: "These payment terms do not exist in this company.",
    },
    server: {
      title: "Server error",
      description: "The payment terms could not be processed.",
    },
    unknown: {
      title: "Unexpected error",
      description: "Something went wrong. Try again.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes first.",
    },
    conflict: {
      title: "Conflict",
      description:
        "The payment terms were changed meanwhile. Reload and retry.",
    },
  },
  missedDiscount: {
    late: "The early-payment discount ended on {{date}} and the payment came later, so the rest stays open.",
    short:
      "Too little was paid for the early-payment discount, so the rest stays open.",
  },
};
