export const translations = {
  tags: {
    journal: "journal",
    accruals: "accruals",
    recurring: "recurring",
  },
  cron: {
    name: "Journal accruals & recurring runner",
    description:
      "Posts due monthly accrual, deferral, and recurring journal installments for opted-in active schedules.",
  },
  list: {
    title: "Accruals & recurring schedules",
    titleShort: "Accrual schedules",
    description:
      "Track prepaid expenses, deferred revenue, accrued items, and recurring monthly journal schedules.",
    success: "Accrual schedules loaded",
    empty:
      "No accrual or recurring schedules have been created for this company yet.",
    createAction: "New schedule",
    runDueAction: "Run due postings",
    allKinds: "All schedule kinds",
    allStatuses: "All statuses",
    back: "Back",
    pickCompany: "Select a company to inspect accrual and recurring schedules.",
    activeSchedules: "Active schedules",
    postedInstallments: "Posted installments",
    pendingInstallments: "Pending installments",
    autoPostOn: "Auto-post enabled",
    autoPostOff: "Manual run only",
    progress: "{{posted}} / {{total}} posted",
    installmentsTitle: "Monthly installments",
    openJournal: "Open journal",
  },
  create: {
    title: "Create accrual or recurring schedule",
    titleShort: "New schedule",
    description:
      "Define a monthly accrual, deferral, estimated item, or recurring entry schedule with exact cent-level installments.",
    success: "Schedule created",
    createdNotice:
      "Created schedule {{scheduleNumber}} with {{count}} monthly installments.",
    submitAction: "Create schedule",
    detailsSection: "Schedule details",
    accountsSection: "Debit & credit accounts",
    previewSection: "Monthly installment preview",
    previewEmpty:
      "Enter a positive total amount, start month (YYYY-MM), and installment count (1–120) to preview exact monthly installments.",
    previewTotal: "Sum of {{count}} installments: {{total}}",
    autoPostHint:
      "Opt-in: disabled by default. When enabled, the daily cron job posts due monthly installments automatically.",
    selectAccount: "Select account",
    viewSchedules: "All schedules",
    runDueAction: "Run due postings",
    readOnlyNotice: "You have read-only access to this company’s ledger.",
    back: "Back",
  },
  run: {
    title: "Run due accrual installments",
    titleShort: "Run accruals",
    description:
      "Preview or post due monthly accrual, deferral, and recurring journal installments.",
    success: "Accrual run completed",
    previewRun: "Preview due installments",
    applyRun: "Post due installments",
    openSchedules: "View schedules",
    empty: "No due pending installments matched the selected cutoff month.",
    back: "Back",
  },
  kind: {
    PREPAID_EXPENSE: "Prepaid expense",
    DEFERRED_REVENUE: "Deferred revenue",
    ACCRUED_EXPENSE: "Accrued expense",
    ACCRUED_REVENUE: "Accrued revenue",
    ESTIMATED_ITEM: "Estimated item",
    RECURRING: "Recurring entry",
  },
  scheduleStatus: {
    ACTIVE: "Active",
    COMPLETED: "Completed",
    PAUSED: "Paused",
    CANCELLED: "Cancelled",
  },
  installmentStatus: {
    PENDING: "Pending",
    POSTED: "Posted",
    SKIPPED: "Skipped",
    FAILED: "Failed",
  },
  runOutcome: {
    POSTED: "Posted",
    PREVIEW: "Preview",
    SKIPPED: "Skipped",
    FAILED: "Failed",
  },
  fields: {
    companyId: "Company",
    scheduleId: "Schedule ID",
    scheduleNumber: "Schedule number",
    kind: "Schedule kind",
    name: "Schedule name",
    description: "Description",
    evidenceReference: "Evidence reference",
    debitAccountId: "Debit account",
    creditAccountId: "Credit account",
    currency: "Currency",
    totalAmount: "Total amount",
    startMonth: "Start month (YYYY-MM)",
    installmentCount: "Installments (months)",
    autoPost: "Auto-post via daily cron",
    status: "Status",
    asOfMonth: "As-of month (YYYY-MM)",
    dryRun: "Dry-run preview",
    installmentIndex: "#",
    periodMonth: "Period month",
    postingDate: "Posting date",
    amount: "Amount",
    journalEntryNumber: "Journal entry",
    lastError: "Last error",
    postedAt: "Posted at",
    total: "Total",
    schedules: "Schedules",
    installments: "Installments",
    processedCount: "Processed",
    postedCount: "Posted",
    previewCount: "Preview",
    skippedCount: "Skipped",
    failedCount: "Failed",
    completedScheduleCount: "Schedules completed",
    items: "Run items",
  },
  placeholders: {
    name: "e.g. Annual office insurance deferral",
    description: "Monthly amortization of annual prepaid insurance",
    evidenceReference: "e.g. POL-2026-88 / Contract #4",
    startMonth: "2026-01",
    asOfMonth: "2026-03",
  },
  errors: {
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to access accrual and recurring schedules.",
    },
    validation: {
      title: "Invalid schedule details",
      description:
        "Check the accounts, amount, start month, and installment count.",
    },
    forbidden: {
      title: "Access denied",
      description:
        "You do not have permission to perform this action for this company.",
    },
    notFound: {
      title: "Not found",
      description: "The requested schedule or company was not found.",
    },
    conflict: {
      title: "Posting conflict",
      description:
        "An accounting period is closed or locked for this installment.",
    },
    server: {
      title: "Server error",
      description: "Unable to process accrual schedules right now.",
    },
    unknown: {
      title: "Unexpected error",
      description:
        "An unexpected error occurred while processing accrual schedules.",
    },
    network: {
      title: "Network error",
      description: "Connection interrupted while processing accrual schedules.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "You have unsaved changes in this schedule form.",
    },
    sameAccounts: "Debit and credit accounts must be distinct.",
    invalidAccounts:
      "Both debit and credit accounts must be active, postable accounts belonging to this company.",
    invalidAmount:
      "Total amount must be positive (up to 2 decimal places) and at least 0.01 per installment.",
    invalidMonth: "Enter a valid year-month in YYYY-MM format.",
    periodClosed:
      "No open accounting period covers the installment posting date.",
    scheduleNotFound: "Schedule not found for this company.",
  },
};
