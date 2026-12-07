export const translations = {
  tags: {
    journal: "journal",
    voucher: "internal-voucher",
  },
  list: {
    title: "Internal vouchers",
    titleShort: "Internal vouchers",
    description:
      "Browse numbered internal accounting vouchers and their linked posted journal entries.",
    success: "Internal vouchers loaded",
    empty: "No internal vouchers have been posted for this company yet.",
    createAction: "New internal voucher",
    openJournal: "Open journal entry",
    allTypes: "All voucher types",
    allStatuses: "All statuses",
    previous: "Previous",
    next: "Next",
    back: "Back",
    pickCompany: "Select a company to view internal vouchers.",
    totalLabel: "Total vouchers",
    postedLabel: "Posted vouchers",
  },
  create: {
    title: "Post internal voucher",
    titleShort: "New voucher",
    description:
      "Create and immediately post a balanced numbered internal voucher from a template or manual lines.",
    success: "Internal voucher posted",
    replayNotice:
      "Idempotent replay: returned existing voucher {{voucherNumber}}.",
    postedNotice:
      "Posted voucher {{voucherNumber}} linked to journal entry {{entryNumber}}.",
    submitAction: "Post internal voucher",
    templateSection: "Optional template",
    selectTemplate: "Select a journal template",
    noTemplate: "Manual entry (no template)",
    loadTemplate: "Load template lines",
    voucherSection: "Voucher details",
    linesSection: "Balanced posting lines",
    previewSection: "Balance preview",
    addLine: "Add line",
    removeLine: "Remove",
    totalDebit: "Total debit",
    totalCredit: "Total credit",
    balanced: "Balanced",
    unbalanced: "Unbalanced ({{diff}})",
    openJournal: "View journal entry",
    backToList: "All internal vouchers",
    readOnlyNotice: "You have read-only access to this company’s ledger.",
    debitSide: "Debit",
    creditSide: "Credit",
    selectAccount: "Select account",
  },
  voucherType: {
    GENERAL: "General",
    ACCRUAL: "Accrual",
    DEFERRAL: "Deferral",
    PROVISION: "Provision",
    ESTIMATED_ITEM: "Estimated item",
    ADJUSTMENT: "Adjustment",
  },
  voucherStatus: {
    POSTED: "Posted",
    REVERSED: "Reversed",
  },
  fields: {
    companyId: "Company",
    voucherId: "Voucher ID",
    templateId: "Journal template",
    voucherType: "Voucher type",
    accountingDate: "Accounting date",
    currency: "Currency",
    description: "Description",
    evidenceReference: "Evidence reference",
    memo: "Memo",
    idempotencyKey: "Idempotency key",
    lines: "Posting lines",
    accountId: "Account",
    accountCode: "Account code",
    accountName: "Account name",
    side: "Side",
    amount: "Amount",
    lineDescription: "Line description",
    voucherNumber: "Voucher number",
    journalEntryId: "Journal entry ID",
    journalEntryNumber: "Journal entry",
    periodId: "Accounting period",
    status: "Status",
    total: "Total",
    page: "Page",
    pageSize: "Page size",
    totalDebit: "Total debit",
    totalCredit: "Total credit",
    createdAt: "Created at",
    idempotentReplay: "Idempotent replay",
    vouchers: "Internal vouchers",
  },
  placeholders: {
    evidenceReference: "e.g. DOC-2026-014 / Memo #12",
    description: "Describe the accounting adjustment or internal voucher",
    memo: "Optional internal audit note",
    idempotencyKey: "Optional unique key to prevent duplicate posting",
    lineDescription: "Line memo",
  },
  errors: {
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to access internal vouchers.",
    },
    validation: {
      title: "Invalid voucher details",
      description: "Check the voucher fields, accounts, and balanced amounts.",
    },
    forbidden: {
      title: "Access denied",
      description:
        "You do not have permission to perform this action for this company.",
    },
    notFound: {
      title: "Not found",
      description:
        "The requested voucher or template was not found for this company.",
    },
    conflict: {
      title: "Posting conflict",
      description:
        "The voucher cannot be posted into a closed or locked period.",
    },
    server: {
      title: "Server error",
      description: "Unable to process the internal voucher right now.",
    },
    unknown: {
      title: "Unexpected error",
      description:
        "An unexpected error occurred while processing the internal voucher.",
    },
    network: {
      title: "Network error",
      description:
        "Connection interrupted while processing the internal voucher.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "You have unsaved changes in this voucher form.",
    },
    periodClosed:
      "No open accounting period covers the selected accounting date.",
    invalidDate: "Enter a valid calendar accounting date (YYYY-MM-DD).",
    invalidEvidence:
      "Provide an evidence reference between 1 and 200 characters.",
    missingDescription:
      "Provide a description or choose a template with a default description.",
    missingLines:
      "Provide at least two balanced lines or choose a saved journal template.",
    unbalancedLines:
      "Debit and credit line totals must be strictly equal and positive.",
    invalidAccount:
      "Every line must reference an active, postable account belonging to this company.",
    currencyMismatch:
      "All posting lines must use the company’s accounting currency.",
    templateNotFound:
      "The selected journal template was not found for this company.",
  },
};
