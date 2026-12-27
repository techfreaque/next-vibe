export const translations = {
  category: "Billing",
  tags: {
    payment: "payment",
    invoice: "invoice",
    reminders: "reminders",
    dunning: "dunning",
  },
  cron: {
    name: "Invoice payment reminders runner",
    description:
      "Evaluates overdue open invoices for opted-in companies and dispatches staged payment reminders.",
  },
  policy: {
    title: "Payment reminder policy",
    titleShort: "Reminder policy",
    description:
      "Configure automated payment reminder schedules, customer exclusions, dispute holds, and inspect delivery history.",
    loadSuccess: "Payment reminder policy loaded",
    saveTitle: "Update payment reminder policy",
    saveTitleShort: "Update policy",
    saveDescription:
      "Save company reminder cadence, per-customer overrides, or invoice dispute holds.",
    saveSuccess: "Payment reminder policy updated",
    companySection: "Company default policy",
    scheduleSection: "Reminder stage schedule",
    customTextSection: "Optional stage messages",
    overridesSection: "Customer overrides and exclusions",
    holdsSection: "Invoice dispute and pause holds",
    upcomingSection: "Upcoming and due reminders preview",
    deliveriesSection: "Recent reminder deliveries",
    editAction: "Edit policy",
    addOverrideAction: "Add customer override",
    addHoldAction: "Place hold",
    placeDisputeHold: "Dispute hold",
    releaseHold: "Release hold",
    removeOverride: "Remove override",
    runRemindersAction: "Run reminders",
    saveAction: "Save changes",
    back: "Back",
    retry: "Retry",
    pickCompany: "Select a company to manage payment reminder policies",
    enabledLabel: "Automated reminders enabled",
    disabledLabel: "Automated reminders disabled",
    excludedLabel: "Excluded",
    activeLabel: "Active",
    releasedLabel: "Released",
    notConfigured: "Not configured",
    daysBeforeDue: "{{days}} days before due date",
    daysAfterDue: "{{days}} days overdue",
    noOverrides: "No customer overrides or exclusions configured.",
    noHolds: "No invoice holds recorded.",
    noUpcoming: "No invoices are currently eligible for a reminder.",
    noDeliveries: "No reminder deliveries recorded yet.",
    disabledBanner:
      "Automated reminders are disabled for this company. Enable them in the policy settings when ready.",
    stageOrderInvalid:
      "Reminder stages must be strictly increasing (Stage 1 < Stage 2 < Stage 3).",
    customerEmailRequired:
      "A valid customer email is required for a customer override.",
    invoiceIdRequired:
      "Select an invoice belonging to this company to update its hold.",
    invoiceNotInCompany: "Invoice was not found in the selected company.",
  },
  run: {
    title: "Run payment reminders",
    titleShort: "Remind",
    description:
      "Preview or send staged payment reminders for overdue open invoices across enabled policies.",
    success: "Payment reminder run completed",
    previewRun: "Preview messages",
    applyRun: "Send reviewed reminders",
    openPolicy: "Reminder policy",
    empty: "No invoices required a reminder action for this date.",
    companyDisabled:
      "Automated reminders are currently disabled for this company.",
    reviewAgain:
      "Some reminders changed or are no longer eligible. Preview the current messages before sending again.",
    single: {
      title: "Payment reminder",
      hint: "Read the message, then send it. Nothing goes out before that.",
      subject: "Subject",
      send: "Send reminder",
      sent: "Reminder sent",
      sentHint: "It went to {{email}}.",
      failed: "The reminder was not sent",
      changed:
        "The invoice or the customer changed since you read the message. Read it again before you send it.",
      showAgain: "Show message again",
      allSent: "The last reminder was already sent",
      nothing:
        "This invoice has had all three reminders. Call the customer or agree on a new date.",
      notNeeded: "This invoice needs no reminder",
      noEmail:
        "The customer has no email address. Add one to the customer, then come back.",
      disputed: "This invoice is marked as disputed. Settle that first.",
      excluded:
        "This customer or invoice is excluded from reminders. You can change that in the reminder policy.",
      paid: "This invoice is already paid.",
      cancelled: "This invoice was cancelled.",
    },
  },
  stages: {
    pre_due: "Pre-due reminder",
    stage_1: "1st reminder",
    stage_2: "2nd reminder",
    stage_3: "3rd reminder",
  },
  deliveryStatus: {
    pending: "Pending",
    sent: "Sent",
    failed: "Failed",
    stopped: "Stopped",
    preview: "Preview",
    skipped: "Skipped",
  },
  stopReasons: {
    paid: "Paid / settled",
    disputed: "Disputed",
    excluded: "Excluded",
    cancelled: "Cancelled / void",
    no_recipient: "Missing recipient email",
  },
  holdReasons: {
    disputed: "Disputed invoice",
    excluded: "Excluded from reminders",
    arrangement: "Payment arrangement",
  },
  actions: {
    save_policy: "Company policy",
    upsert_customer_override: "Customer override / exclusion",
    delete_customer_override: "Remove customer override",
    set_hold: "Place invoice hold",
    release_hold: "Release invoice hold",
  },
  fields: {
    companyId: "Company",
    action: "Operation",
    enabled: "Enable automated reminders",
    excluded: "Exclude from automated reminders",
    preDueDays: "Pre-due reminder (days before due date)",
    stage1Days: "1st reminder (days overdue)",
    stage2Days: "2nd reminder (days overdue)",
    stage3Days: "3rd reminder (days overdue)",
    customStage1Text: "Custom 1st reminder note",
    customStage2Text: "Custom 2nd reminder note",
    customStage3Text: "Custom 3rd reminder note",
    customerEmail: "Customer email",
    invoiceId: "Invoice",
    invoiceNumber: "Invoice number",
    holdReason: "Hold reason",
    holdNote: "Hold note",
    asOfDate: "As-of date (YYYY-MM-DD)",
    dryRun: "Dry-run preview only",
    stage: "Stage",
    status: "Status",
    stopReason: "Stop reason",
    openAmount: "Open balance",
    dueDate: "Due date",
    daysOverdue: "Days overdue",
    attemptCount: "Attempts",
    sentAt: "Sent at",
    scheduledForDate: "Scheduled date",
    recipientEmail: "Recipient",
    processedCount: "Evaluated",
    sentCount: "Sent",
    previewCount: "Previewed",
    stoppedCount: "Stopped",
    failedCount: "Failed",
    skippedCount: "Skipped",
    items: "Reminder results",
    saved: "Saved",
    canManage: "Can manage",
    policy: "Company default policy",
    customerOverrides: "Customer overrides",
    holds: "Invoice holds",
    recentDeliveries: "Recent deliveries",
    upcomingPreview: "Upcoming preview",
  },
  email: {
    templateName: "Invoice payment reminder",
    templateDescription:
      "Staged payment reminder notice with remaining balance, bank transfer reference, and invoice link.",
    templateCategory: "Billing",
    preview: {
      companyName: {
        label: "Issuer company",
        description: "Name of the company sending the reminder",
      },
      invoiceNumber: {
        label: "Invoice number",
        description: "Invoice reference number",
      },
      stage: {
        label: "Reminder stage",
        description: "pre_due, stage_1, stage_2, or stage_3",
      },
      openAmountFormatted: {
        label: "Open amount",
        description: "Remaining open amount formatted with currency",
      },
      dueDate: {
        label: "Due date",
        description: "Original invoice due date",
      },
    },
    subject: {
      pre_due:
        "Upcoming due date for invoice {{invoiceNumber}} ({{companyName}})",
      stage_1:
        "Payment reminder for invoice {{invoiceNumber}} ({{companyName}})",
      stage_2:
        "Second payment reminder for invoice {{invoiceNumber}} ({{companyName}})",
      stage_3:
        "Final payment reminder for invoice {{invoiceNumber}} ({{companyName}})",
    },
    headline: {
      pre_due: "Upcoming invoice due date",
      stage_1: "Payment reminder",
      stage_2: "Second payment reminder",
      stage_3: "Final payment reminder",
    },
    previewText:
      "Invoice {{invoiceNumber}}: open balance {{amount}}, due {{dueDate}}.",
    greeting: "Hello {{customerName}},",
    greetingFallback: "Hello,",
    intro: {
      pre_due:
        "This is a courtesy reminder that invoice {{invoiceNumber}} from {{companyName}} is due on {{dueDate}}. The remaining open balance is {{amount}}.",
      stage_1:
        "According to our records, invoice {{invoiceNumber}} from {{companyName}} was due on {{dueDate}} and has a remaining open balance of {{amount}}.",
      stage_2:
        "We are following up on invoice {{invoiceNumber}} from {{companyName}}, which was due on {{dueDate}}. The remaining open balance is {{amount}}.",
      stage_3:
        "Invoice {{invoiceNumber}} from {{companyName}}, due on {{dueDate}}, still shows an open balance of {{amount}}. Please arrange payment or contact us if there is an open question regarding this invoice.",
    },
    detailsHeading: "Invoice and payment details",
    invoiceLabel: "Invoice number: {{invoiceNumber}}",
    dueDateLabel: "Due date: {{dueDate}}",
    openAmountLabel: "Remaining open balance: {{amount}}",
    referenceLabel: "Payment reference: {{reference}}",
    variableSymbolLabel: "Variable symbol: {{variableSymbol}}",
    accountHolderLabel: "Account holder: {{accountHolder}}",
    ibanLabel: "IBAN: {{iban}}",
    bicLabel: "BIC / SWIFT: {{bic}}",
    viewInvoiceCta: "View invoice and payment options",
    viewInvoiceLinkLine: "View invoice online: {{paymentUrl}}",
    alreadyPaidNote:
      "If you have already remitted payment, please disregard this notice.",
    signoff: "Kind regards,\n{{companyName}}",
  },
  errors: {
    validation: {
      title: "Check your input",
      description: "Verify dates, stage intervals, and required fields.",
    },
    network: {
      title: "Network error",
      description: "Check your connection and try again.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to manage invoice payment reminders.",
    },
    forbidden: {
      title: "Access denied",
      description: "Your company role does not allow this action.",
    },
    notFound: {
      title: "Record not found",
      description: "The requested company or invoice could not be found.",
    },
    server: {
      title: "Operation failed",
      description: "An unexpected error occurred. Please try again.",
    },
    unknown: {
      title: "Unexpected error",
      description: "An unexpected error occurred. Please try again.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Your changes are still in this form.",
    },
    conflict: {
      title: "Action blocked",
      description: "The reminder state prevented this update.",
    },
  },
};
