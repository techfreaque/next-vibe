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
    title: "Payment reminders",
    titleShort: "Reminders",
    description:
      "When customers are reminded of an unpaid invoice, who gets no reminder and what was sent.",
    loadSuccess: "Payment reminders loaded",
    saveTitle: "Change payment reminders",
    saveTitleShort: "Change reminders",
    saveDescription:
      "Set the days for all customers, make a rule for one customer or pause a single invoice.",
    saveSuccess: "Saved",
    companySection: "For all customers",
    scheduleSection: "When a reminder goes out",
    customTextSection: "Your own words in the email (optional)",
    overridesSection: "Customers with their own rule",
    holdsSection: "Paused invoices",
    upcomingSection: "Due today",
    deliveriesSection: "Sent so far",
    editAction: "Change",
    addOverrideAction: "Add customer",
    addHoldAction: "Pause an invoice",
    placeDisputeHold: "Pause",
    releaseHold: "Remind again",
    removeOverride: "Remove",
    runRemindersAction: "Read and send",
    saveAction: "Save",
    back: "Back",
    retry: "Retry",
    pickCompany: "Choose a company to see its payment reminders",
    enabledLabel: "On",
    disabledLabel: "Off",
    excludedLabel: "No reminders",
    releasedLabel: "Pause ended",
    notConfigured: "None",
    daysBeforeDue: "{{days}} days before the due date",
    daysAfterDue: "{{days}} days after the due date",
    noOverrides: "All customers follow the rule above.",
    noHolds: "No invoice is paused.",
    noUpcoming: "No reminder is due today.",
    noDeliveries: "Nothing sent yet.",
    disabledBanner:
      "No reminder goes out by itself. You can still send one from each invoice.",
    stageOrderInvalid: "Each reminder must come later than the one before it.",
    customerEmailRequired: "Choose a customer with an email address.",
    invoiceIdRequired: "Choose an invoice.",
    invoiceNotInCompany: "This invoice belongs to another company.",
    ownDays: "{{first}}, {{second}} and {{third}} days after the due date",
    pausedLabel: "Paused",
    noUpcomingOff:
      "Turn reminders on, and the invoices that are due for one appear here.",
  },
  run: {
    title: "Send payment reminders",
    titleShort: "Send reminders",
    description:
      "Read each message first. Nothing goes out before you send it.",
    success: "Reminders sent",
    previewRun: "Show messages",
    applyRun: "Send all ({{count}})",
    openPolicy: "Reminder settings",
    empty: "No reminder is due on this day",
    reviewAgain:
      "Some reminders changed in the meantime and were not sent. Show the messages again and read them.",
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
        "This customer or invoice gets no reminders. You can change that in the reminder settings.",
      paid: "This invoice is already paid.",
      cancelled: "This invoice was cancelled.",
    },
    emptyHint:
      "Either no invoice is late enough, or automatic reminders are off. You find the days in the reminder settings.",
  },
  stages: {
    pre_due: "Note before the due date",
    stage_1: "1st reminder",
    stage_2: "2nd reminder",
    stage_3: "3rd reminder",
  },
  deliveryStatus: {
    pending: "Pending",
    sent: "Sent",
    failed: "Failed",
    stopped: "Not sent",
    preview: "Not sent yet",
    skipped: "Skipped",
  },
  stopReasons: {
    paid: "Already paid",
    disputed: "Customer disputes it",
    excluded: "Gets no reminders",
    cancelled: "Cancelled",
    no_recipient: "No email address",
  },
  arrangement: {
    action: "Record payment promise",
    note: "When did they say they would pay?",
    example: "For example, next Friday",
    save: "Save payment promise",
    saved: "Payment promise saved",
    remaining:
      "The invoice is still unpaid. Reminders stay paused until you turn them back on.",
    pause:
      "Reminders stay paused for this invoice until you turn them back on.",
    invoice: "View invoice",
    overdue: "Overdue invoices",
  },
  holdReasons: {
    disputed: "The customer disputes the invoice",
    excluded: "This invoice shall get no reminders",
    arrangement: "We agreed on a later payment",
  },
  actions: {
    save_policy: "Reminders for all customers",
    upsert_customer_override: "Rule for one customer",
    delete_customer_override: "Remove the rule of a customer",
    set_hold: "Pause reminders for an invoice",
    release_hold: "Remind of an invoice again",
  },
  fields: {
    companyId: "Company",
    action: "What do you want to do?",
    enabled: "Send reminders automatically",
    excluded: "Send no reminders at all",
    preDueDays: "Note, days before the due date (empty: none)",
    stage1Days: "1st reminder, days after the due date",
    stage2Days: "2nd reminder, days after the due date",
    stage3Days: "3rd reminder, days after the due date",
    customStage1Text: "Extra text in the 1st reminder",
    customStage2Text: "Extra text in the 2nd reminder",
    customStage3Text: "Extra text in the 3rd reminder",
    customerEmail: "Customer",
    invoiceId: "Invoice",
    invoiceNumber: "Invoice number",
    holdReason: "Reason",
    holdNote: "Note for you",
    asOfDate: "Due on",
    dryRun: "Only show, send nothing",
    stage: "Reminder",
    status: "Status",
    stopReason: "Why not sent",
    openAmount: "Still to pay",
    dueDate: "Due date",
    daysOverdue: "Days overdue",
    attemptCount: "Attempts",
    sentAt: "Sent at",
    scheduledForDate: "Date",
    recipientEmail: "To",
    processedCount: "Invoices checked",
    sentCount: "Sent",
    previewCount: "Ready to send",
    stoppedCount: "Not sent",
    failedCount: "Failed",
    skippedCount: "Skipped",
    items: "Reminder results",
    saved: "Saved",
    canManage: "Can manage",
    policy: "For all customers",
    customerOverrides: "Customers with their own rule",
    holds: "Paused invoices",
    recentDeliveries: "Sent so far",
    upcomingPreview: "Due today",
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
  actionHints: {
    save_policy: "Counts for every customer without a rule of their own.",
    upsert_customer_override:
      "Send this customer no reminders at all, or send them on other days.",
    delete_customer_override:
      "After that the rule for all customers counts again.",
    set_hold: "No reminder goes out for this invoice until you end the pause.",
    release_hold: "From now on this invoice gets reminders again.",
  },
};
