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
      POSTED: "Booked",
      REVERSED: "Undone",
    },
    offsetSide: {
      RECEIVABLE: "Receivable (AR)",
      PAYABLE: "Payable (AP)",
    },
    postAction: {
      POST: "Book it",
      REVERSE: "Undo it",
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
      "Both sides must be equal and above zero. Change the amounts or let us suggest them.",
    emptyAllocations: "Enter an amount for at least one invoice and one bill.",
    duplicateDocument:
      "Each invoice or supplier bill may appear only once per mutual offset.",
    invalidAllocationAmount:
      "Every allocated amount must be a positive integer number of cents.",
    mixedCurrency:
      "All allocated invoices and bills must match the mutual offset currency.",
    overAllocation:
      "The amount is higher than what is still unpaid on {{documentNumber}}.",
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
    title: "Offset invoices against bills",
    titleShort: "Offsetting",
    description:
      "When a customer is also your supplier, settle both sides against each other and pay only the rest.",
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
        placeholder: "All currencies",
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
      createOffset: "New offset",
      allStatuses: "All",
      eligibleHeading: "You owe each other",
      eligibleSubtitle:
        "They have unpaid invoices from you and you have unpaid bills from them, in the same currency.",
      noEligibleTitle: "Nothing to offset",
      noEligibleMessage:
        "A business appears here once it owes you an invoice and you owe it a bill in the same currency.",
      openReceivables: "They owe you",
      openPayables: "You owe them",
      maxOffsettable: "Can be offset",
      documentsSummary: "Invoices: {{arCount}}, bills: {{apCount}}",
      createFromCounterparty: "Offset",
      offsetsHeading: "Your offsets",
      emptyTitle: "No offsets yet",
      emptyMessage: "Choose a business above to create the first one.",
      postAction: "Book",
      reverseAction: "Undo",
      viewNotice: "Show letter",
      hideNotice: "Hide letter",
      downloadNotice: "Download letter",
      allocationsCount: "Invoices and bills: {{count}}",
      offsetDateLabel: "{{date}}",
      noticeTitle: "Draft letter to the other business",
      pageInfo: "Page {{page}} of {{total}}",
      previous: "Previous",
      next: "Next",
    },
  },
  create: {
    title: "New offset",
    titleShort: "New offset",
    description:
      "Choose which invoices and bills cancel each other out. Nothing is booked until you confirm the draft.",
    success: {
      title: "Draft saved",
      description: "Balanced mutual offset draft saved and ready to post.",
    },
    fields: {
      companyId: {
        label: "Company",
        description: "Company creating the mutual offset.",
      },
      counterpartyName: {
        label: "Name in the letter",
        description: "Legal or display name of the bilateral counterparty.",
        placeholder: "Danube Partner s.r.o.",
      },
      counterpartyTaxId: {
        label: "Their VAT number",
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
        label: "Date",
        description: "The offset is booked on this day.",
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
        label: "Agreement or letter number",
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
      selectCandidate: "Who do you offset with?",
      selectCandidateHint:
        "Pick a bilateral counterparty to auto-fill open AR invoices and AP bills.",
      receivablesSection: "They owe you",
      payablesSection: "You owe them",
      openLabel: "Unpaid: {{amount}}",
      allocateLabel: "Offset amount",
      arTotalLabel: "From your invoices",
      apTotalLabel: "From their bills",
      differenceLabel: "Difference",
      balancedBadge: "Both sides match",
      unbalancedBadge: "Both sides must be equal",
      autoBalance: "Suggest amounts",
      submitDraft: "Save draft",
      postNow: "Book now",
      backToList: "View all offsets",
      noOpenDocs:
        "Select a company with eligible open AR invoices and AP bills to populate allocations.",
      more: "Letter and notes",
    },
  },
  post: {
    title: "Book or undo an offset",
    titleShort: "Book or undo",
    description:
      "Booking marks the chosen amounts on both sides as paid. Undoing opens them again.",
    success: {
      title: "Done",
      description:
        "General ledger postings and AR/AP open balances updated atomically.",
    },
    fields: {
      offsetId: {
        label: "Offset",
        description: "ID of the mutual offset to post or reverse.",
      },
      action: {
        label: "What do you want to do?",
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
        label: "Undo on",
        description: "Empty: the day of the offset.",
        placeholder: "Day of the offset",
      },
      reversalReason: {
        label: "Why?",
        description: "Optional memo recorded on reversing journal entries.",
        placeholder: "e.g. Wrong invoice chosen",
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
      submitPost: "Book offset",
      submitReverse: "Undo offset",
      glNotice:
        "Posting creates balanced settlement journal entries reducing AR Control and AP Control equally with zero clearing residue, and updates live open balances immediately.",
      viewList: "All offsets",
      postedSummary: "{{offsetNumber}} · {{status}} · {{total}}",
    },
  },
};
