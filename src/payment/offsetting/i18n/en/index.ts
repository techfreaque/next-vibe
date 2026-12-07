export const translations = {
  tags: {
    payment: "payment",
    offsetting: "mutual-offsetting",
    ar: "accounts-receivable",
    ap: "accounts-payable",
    netting: "bilateral-netting",
  },
  disclaimer:
    "Draft bilateral netting notice — verify unilateral/bilateral statutory conditions and signatures with legal/accounting counsel.",
  enums: {
    offsetStatus: {
      DRAFT: "Draft",
      POSTED: "Posted",
      REVERSED: "Reversed",
    },
    offsetSide: {
      RECEIVABLE: "Receivable (AR)",
      PAYABLE: "Payable (AP)",
    },
    postAction: {
      POST: "Post offset to GL",
      REVERSE: "Reverse posted offset",
    },
  },
  errors: {
    validation: {
      title: "Validation error",
      description: "Check the mutual offset details and try again.",
    },
    unauthorized: {
      title: "Not signed in",
      description: "Sign in to manage mutual AR/AP offsets.",
    },
    forbidden: {
      title: "Access denied",
      description:
        "You do not have permission for this company's mutual offsets.",
    },
    notFound: {
      title: "Not found",
      description: "The requested mutual offset or document was not found.",
    },
    conflict: {
      title: "Conflict",
      description:
        "The mutual offset cannot be processed in its current state.",
    },
    network: {
      title: "Network error",
      description: "Unable to reach the server. Please try again.",
    },
    server: {
      title: "Server error",
      description:
        "An unexpected error occurred while processing the mutual offset.",
    },
    unknown: {
      title: "Unexpected error",
      description: "An unexpected error occurred.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes before leaving.",
    },
    unbalancedAllocations:
      "Total receivable allocations must equal total payable allocations and be greater than zero.",
    emptyAllocations:
      "Select at least one open receivable invoice and one open payable bill.",
    duplicateDocument:
      "Each invoice or supplier bill may appear only once per mutual offset.",
    invalidAllocationAmount:
      "Every allocated amount must be a positive integer number of cents.",
    mixedCurrency:
      "All allocated invoices and bills must match the mutual offset currency.",
    overAllocation:
      "Allocated amount exceeds the current live open balance of {{documentNumber}}.",
    invalidCurrency: "Currency must be a 3-letter uppercase ISO code.",
    invalidDate: "Offset date must be a valid YYYY-MM-DD calendar date.",
    invalidReversalDate:
      "Reversal date must be a valid YYYY-MM-DD date on or after the offset date.",
    documentUnavailable:
      "One or more selected invoices or bills are no longer open for offsetting.",
    controlAccountMissing:
      "Active postable AR and AP control accounts are required for this company.",
    controlAccountInvalid:
      "Selected AR or AP control account is invalid for this company.",
    periodClosed:
      "No open accounting period covers the requested posting or reversal date.",
    idempotencyConflict:
      "This idempotency key was already used with a different mutual offset.",
    alreadyPosted: "This mutual offset has already been posted.",
    alreadyReversed: "This mutual offset has already been reversed.",
    notPosted: "Only posted mutual offsets can be reversed.",
    settlementPostingFailed:
      "Failed to post the balanced mutual offset journal entries.",
    settlementReversalFailed:
      "Failed to reverse one or more mutual offset journal entries.",
    bankMatchedSettlement:
      "A settlement journal entry is matched to a bank statement line and cannot be reversed.",
  },
  list: {
    title: "Mutual AR/AP Offsetting",
    titleShort: "AR/AP Offsetting",
    description:
      "Preview eligible bilateral balances, create balanced AR/AP offset drafts, post them to the general ledger, and review draft netting notices.",
    success: {
      title: "Mutual offsets loaded",
      description: "Eligible counterparties and mutual offsets retrieved.",
    },
    fields: {
      companyId: {
        label: "Company",
        description:
          "Company to view eligible counterparties and mutual offsets for.",
      },
      status: {
        label: "Status",
        description: "Filter mutual offsets by lifecycle status.",
        placeholder: "All statuses",
      },
      currency: {
        label: "Currency",
        description: "Optional 3-letter ISO currency filter.",
        placeholder: "EUR",
      },
      page: {
        label: "Page",
        description: "Page number for paginated mutual offsets.",
      },
      pageSize: {
        label: "Page size",
        description: "Number of mutual offsets per page.",
      },
    },
    response: {
      totalCount: "Total offsets",
      selectedCompanyId: "Selected company ID",
      selectedCompanyName: "Company",
      eligibleCounterparties: "Eligible bilateral counterparties",
      offsets: "Mutual offsets",
      offsetNumber: "Offset number",
      counterpartyName: "Counterparty",
      counterpartyTaxId: "Tax / VAT ID",
      currency: "Currency",
      offsetDate: "Offset date",
      totalOffsetCents: "Total offset (cents)",
      totalOffsetFormatted: "Total offset",
      status: "Status",
      writtenNoticeReference: "Notice reference",
      notes: "Notes",
      journalEntryId: "Primary GL entry",
      reversalJournalEntryId: "Reversal GL entry",
      postedAt: "Posted at",
      reversedAt: "Reversed at",
      createdAt: "Created at",
      documentNumber: "Document",
      side: "Side",
      allocatedCents: "Allocated (cents)",
      allocatedFormatted: "Allocated",
      openBeforeCents: "Open before (cents)",
      openBeforeFormatted: "Open before",
      receivableOpenCents: "Open AR (cents)",
      payableOpenCents: "Open AP (cents)",
      maxOffsettableCents: "Max offsettable (cents)",
    },
    widget: {
      createOffset: "Create Offset",
      allStatuses: "All statuses",
      eligibleHeading: "Eligible Bilateral Counterparties",
      eligibleSubtitle:
        "Counterparties with both open customer invoices (AR) and approved supplier bills (AP) in the same currency.",
      noEligibleTitle: "No eligible bilateral balances",
      noEligibleMessage:
        "Counterparties appear here once they have both open AR invoices and open AP bills in the same currency.",
      openReceivables: "Open AR",
      openPayables: "Open AP",
      maxOffsettable: "Max offsettable",
      documentsSummary: "{{arCount}} AR · {{apCount}} AP",
      createFromCounterparty: "Create offset",
      offsetsHeading: "Mutual Offsets",
      emptyTitle: "No mutual offsets yet",
      emptyMessage:
        "Create a balanced mutual offset from an eligible counterparty or enter allocations manually.",
      postAction: "Post to GL",
      reverseAction: "Reverse",
      viewNotice: "Notice",
      hideNotice: "Hide notice",
      downloadNotice: "Download notice (.md)",
      allocationsCount: "{{count}} allocations",
      offsetDateLabel: "Date: {{date}}",
      noticeTitle: "Draft Bilateral Netting Notice",
      pageInfo: "Page {{page}} of {{total}}",
      previous: "Previous",
      next: "Next",
    },
  },
  create: {
    title: "Create Mutual AR/AP Offset",
    titleShort: "Create Offset",
    description:
      "Create a balanced draft mutual offset between open customer invoices and open supplier bills for the same counterparty and currency.",
    success: {
      title: "Mutual offset draft created",
      description: "Balanced mutual offset draft saved and ready to post.",
    },
    fields: {
      companyId: {
        label: "Company",
        description: "Company creating the mutual offset.",
      },
      counterpartyName: {
        label: "Counterparty name",
        description: "Legal or display name of the bilateral counterparty.",
        placeholder: "Danube Partner s.r.o.",
      },
      counterpartyTaxId: {
        label: "Counterparty Tax / VAT ID",
        description: "Optional VAT or tax registration identifier.",
        placeholder: "SK2020123456",
      },
      currency: {
        label: "Currency",
        description:
          "3-letter ISO currency code shared by all selected documents.",
        placeholder: "EUR",
      },
      offsetDate: {
        label: "Offset date",
        description:
          "Effective accounting date of the bilateral offset (YYYY-MM-DD).",
        placeholder: "2026-12-07",
      },
      arAccountId: {
        label: "AR control account",
        description: "Optional active Accounts Receivable control account ID.",
      },
      apAccountId: {
        label: "AP control account",
        description: "Optional active Accounts Payable control account ID.",
      },
      writtenNoticeReference: {
        label: "Written notice reference",
        description:
          "Optional contract, agreement, or statutory notice reference.",
        placeholder: "NET-2026-01",
      },
      notes: {
        label: "Notes",
        description: "Optional internal accounting memo.",
        placeholder: "Bilateral netting per mutual agreement",
      },
      idempotencyKey: {
        label: "Idempotency key",
        description: "Optional unique key to prevent duplicate draft creation.",
        placeholder: "offset-2026-12-07-a",
      },
      receivableAllocations: {
        label: "Receivable allocations (AR)",
        description: "Open customer invoices and cent amounts to offset.",
      },
      payableAllocations: {
        label: "Payable allocations (AP)",
        description: "Open approved supplier bills and cent amounts to offset.",
      },
    },
    response: {
      id: "Offset ID",
      offsetNumber: "Offset number",
      status: "Status",
      totalOffsetCents: "Total offset (cents)",
      totalOffsetFormatted: "Total offset",
      idempotentReplay: "Idempotent replay",
    },
    widget: {
      back: "Back",
      selectCandidate: "Select eligible counterparty",
      selectCandidateHint:
        "Pick a bilateral counterparty to auto-fill open AR invoices and AP bills.",
      receivablesSection: "Receivable Invoices (AR)",
      payablesSection: "Payable Bills (AP)",
      openLabel: "Open: {{amount}}",
      allocateLabel: "Offset amount",
      arTotalLabel: "Total AR allocated",
      apTotalLabel: "Total AP allocated",
      differenceLabel: "Difference",
      balancedBadge: "Balanced",
      unbalancedBadge: "Unbalanced",
      autoBalance: "Auto-balance",
      submitDraft: "Create Offset Draft",
      postNow: "Post to GL now",
      backToList: "View all offsets",
      noOpenDocs:
        "Select a company with eligible open AR invoices and AP bills to populate allocations.",
    },
  },
  post: {
    title: "Post or Reverse Mutual Offset",
    titleShort: "Post / Reverse Offset",
    description:
      "Post a draft mutual offset atomically to the general ledger or reverse a previously posted mutual offset.",
    success: {
      title: "Mutual offset updated",
      description:
        "General ledger postings and AR/AP open balances updated atomically.",
    },
    fields: {
      offsetId: {
        label: "Mutual offset",
        description: "ID of the mutual offset to post or reverse.",
      },
      action: {
        label: "Action",
        description:
          "Choose POST to post a draft or REVERSE to reverse a posted offset.",
      },
      idempotencyKey: {
        label: "Idempotency key",
        description:
          "Optional unique key to make posting or reversal safely retryable.",
        placeholder: "post-offset-001",
      },
      reversalDate: {
        label: "Reversal date",
        description:
          "Optional YYYY-MM-DD date for reversal entries (defaults to offset date or today).",
        placeholder: "2026-12-08",
      },
      reversalReason: {
        label: "Reversal reason",
        description: "Optional memo recorded on reversing journal entries.",
        placeholder: "Counterparty disputed allocation",
      },
    },
    response: {
      id: "Offset ID",
      offsetNumber: "Offset number",
      status: "Status",
      totalOffsetCents: "Total offset (cents)",
      totalOffsetFormatted: "Total offset",
      journalEntryId: "Primary GL entry",
      reversalJournalEntryId: "Reversal GL entry",
      settlementJournalEntryIds: "Settlement GL entries",
      reversalJournalEntryIds: "Reversal GL entries",
      idempotentReplay: "Idempotent replay",
    },
    widget: {
      back: "Back",
      submitPost: "Post Mutual Offset to GL",
      submitReverse: "Reverse Mutual Offset",
      glNotice:
        "Posting creates balanced settlement journal entries reducing AR Control and AP Control equally with zero clearing residue, and updates live open balances immediately.",
      viewList: "Back to Mutual Offsets",
      postedSummary: "{{offsetNumber}} · {{status}} · {{total}}",
    },
  },
};
