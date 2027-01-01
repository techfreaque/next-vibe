export const translations = {
  figureNames: {
    collectionSummary: "Credit notes in this list",
  },
  category: "Supplier credit notes",
  tags: {
    vendorCredit: "Supplier credit notes",
    ap: "Payables",
  },
  enums: {
    status: {
      draft: "Draft",
      posted: "Posted",
      voided: "Voided",
    },
    allocationKind: {
      bill: "Against bill",
      refund: "Refund",
    },
  },
  errors: {
    validation: {
      title: "Check the credit note",
      description: "Some values are missing or out of range.",
    },
    network: {
      title: "No connection",
      description: "Check your connection and try again.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to work with supplier credit notes.",
    },
    forbidden: {
      title: "No access",
      description: "Your role in this company cannot do this.",
    },
    notFound: {
      title: "Credit note not found",
      description:
        "The credit note does not exist or belongs to another company.",
    },
    server: {
      title: "Server error",
      description: "The credit note could not be saved. Try again.",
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
      title: "Not possible in this status",
      description: "The credit note changed. Reload it and try again.",
    },
    notDraft: "Only draft credit notes can be edited.",
    notPosted: "Post the credit note first.",
    noLines: "Add at least one line with an amount above 0.",
    supplierRequired: "Pick a supplier or enter the supplier name.",
    vendorNotFound: "This supplier does not belong to the company.",
    billNotCreditable:
      "Only approved or paid bills of this company can be credited.",
    billLineMismatch: "This line is not on the credited bill.",
    billLimit: "This would credit more than the bill in total.",
    lineLimit:
      "This would credit more than is left on the bill line (quantity or amount).",
    unitPriceTooHigh:
      "The credited unit price cannot be higher than on the bill.",
    invalidLine:
      "Each line needs a description, a quantity above 0, a price of 0 or more and a tax rate from 0 to 100 %.",
    accountRequired:
      "Lines without a bill line need an expense, stock or goods received account.",
    invalidAccount:
      "Use an active expense, stock, prepaid, fixed asset or goods received account of this company.",
    invalidProduct: "This product is not in this company's catalog.",
    lineNotFound: "This line is not on the credit note.",
    originalPosting:
      "The posting of the credited bill could not be read. Check the bill's journal entry.",
    missingRate:
      "No exchange rate for this currency on the issue date. Add the rate first.",
    posting:
      "The credit note could not be booked. Check that the accounting period is open and the accounts exist.",
    billNotOpen: "This bill has nothing left to settle.",
    vendorMismatch: "The bill belongs to another supplier.",
    currencyMismatch: "The bill is in another currency.",
    amountTooHigh:
      "The amount is higher than what is left on the credit note or the bill.",
    amountInvalid: "Enter an amount above 0 with at most 2 decimals.",
    refundAccount: "Pick an active bank or cash account of this company.",
    liveAllocations:
      "Reverse the allocations and refunds of this credit note first.",
    alreadyReversed: "This allocation was already reversed.",
    voidClosedPeriod:
      "The credit note is booked in a closed period, so it cannot be voided. Record the correction as a new supplier bill or credit note in the current period.",
    noPeriod: "No open accounting period for this date.",
    alreadyVoided: "This credit note is already voided.",
  },
  fields: {
    companyId: {
      label: "Company",
      description: "The company that received the credit note.",
      placeholder: "Pick a company",
    },
    creditNoteId: {
      label: "Credit note",
      description: "The supplier credit note.",
      placeholder: "Pick a credit note",
    },
    originalBillId: {
      label: "Credited bill",
      description:
        "The supplier bill this credit note corrects. Lines are taken from it.",
      placeholder: "Pick the bill",
    },
    vendorId: {
      label: "Supplier",
      description: "The supplier who issued the credit note.",
      placeholder: "Pick a supplier",
    },
    supplierName: {
      label: "Supplier name",
      description: "As printed on the credit note.",
      placeholder: "Supplier Ltd",
    },
    supplierVatNumber: {
      label: "Supplier VAT number",
      description: "The supplier's VAT ID, if printed.",
      placeholder: "DE123456789",
    },
    creditNoteNumber: {
      label: "Credit note number",
      description: "The supplier's own number on the credit note.",
      placeholder: "CN-2026-014",
    },
    issueDate: {
      label: "Issue date",
      description: "The date on the credit note. The booking uses this date.",
    },
    currency: {
      label: "Currency",
      description: "The currency of the credit note.",
      placeholder: "EUR",
    },
    reason: {
      label: "Reason",
      description:
        "Why the supplier credits you: return, price reduction, rebate.",
      placeholder: "2 chairs returned damaged",
    },
    lines: {
      label: "Lines",
      description:
        "What is credited. Leave empty with a bill to credit everything still open on it.",
    },
    originalBillLineId: {
      label: "Bill line",
      description: "The bill line this line credits.",
    },
    description: {
      label: "Description",
      description: "What is credited.",
      placeholder: "Rebate Q4",
    },
    accountId: {
      label: "Account",
      description:
        "The account to credit. Empty on a bill line: the account the bill booked.",
      placeholder: "Pick an account",
    },
    productId: {
      label: "Product",
      description: "The product, if any.",
    },
    quantity: {
      label: "Quantity",
      description: "How many units are credited.",
    },
    unitPrice: {
      label: "Unit price (net)",
      description: "Net price per unit. Empty on a bill line: the bill price.",
    },
    taxRate: {
      label: "VAT rate",
      description: "As a fraction, 0.19 for 19 %.",
    },
    lineId: {
      label: "Line",
      description: "The credit note line to remove.",
    },
    billId: {
      label: "Bill",
      description: "An open bill of the same supplier and currency.",
      placeholder: "Pick the bill",
    },
    amount: {
      label: "Amount",
      description: "Amount in the credit note currency.",
    },
    accountNodeId: {
      label: "Where did you receive the refund?",
      description:
        "Choose your bank account or cash. Leave blank to use the main bank account.",
      placeholder: "Choose an account",
    },
    refundDate: {
      label: "Refund date",
      description: "When the money arrived.",
    },
    allocationId: {
      label: "Allocation",
      description: "The allocation or refund to reverse.",
    },
    search: {
      label: "Search",
      description: "Credit note number, supplier or reason.",
      placeholder: "Search credit notes",
    },
    status: {
      label: "Status",
      description: "Filter by status.",
      placeholder: "All statuses",
    },
    openOnly: {
      label: "Not fully used",
      description: "Only posted credit notes with credit left.",
    },
    page: {
      label: "Page",
      description: "Page number.",
    },
    pageSize: {
      label: "Per page",
      description: "Credit notes per page.",
    },
  },
  response: {
    id: "ID",
    creditNoteNumber: "Number",
    supplierName: "Supplier",
    supplierVatNumber: "VAT number",
    issueDate: "Date",
    currency: "Currency",
    status: "Status",
    subtotal: "Net",
    taxAmount: "VAT",
    total: "Total",
    remaining: "Credit left with the supplier",
    allocated: "Taken off bills",
    reason: "Reason",
    originalBillOpen: "Still owed on this bill",
    openAfterPosting: "Still owed after posting",
    originalBillNumber: "Credited bill",
    journalEntryNumber: "Journal entry",
    canWrite: "Can edit",
    count: "Credit notes",
    postedAt: "Posted",
    voidedAt: "Voided",
    allocationKind: "Kind",
    billNumber: "Bill",
    amount: "Amount",
    allocatedAt: "Date",
    reversedAt: "Reversed",
    billOpenAmount: "Bill still open",
  },
  create: {
    title: "New supplier credit note",
    titleShort: "New credit note",
    description:
      "Record a credit note from a supplier: from a bill, or a free rebate.",
    success: {
      title: "Credit note saved as draft",
      description: "Check the lines, then post it to book it.",
    },
    widget: {
      fromBill: "From a bill",
      free: "Additional items",
      billLines: "Bill lines",
      creditQuantity: "Quantity credited",
      quantityLimit:
        "Enter {{quantity}} or less, up to the quantity on the bill.",
      left: "Left",
      addLine: "Add line",
      removeLine: "Remove",
      needsAmount: "Enter the amount first.",
      submit: "Save draft",
      openNote: "Open credit note",
      back: "Back",
      emptyLinesHint: "Enter how many units the supplier credits.",
      amountQuestion: "How much does the supplier credit?",
      more: "Currency and VAT number",
      otherRate: "Other rate",
    },
  },
  update: {
    title: "Edit credit note",
    titleShort: "Edit",
    description: "Change number, date, VAT number or reason of a draft.",
    success: {
      title: "Credit note updated",
      description: "The draft was saved.",
    },
    widget: {
      submit: "Save",
    },
  },
  lineAdd: {
    title: "Add credit note line",
    titleShort: "Add line",
    description: "Add a line to a draft supplier credit note.",
    success: {
      title: "Line added",
      description: "The totals were updated.",
    },
    widget: {
      submit: "Add line",
    },
  },
  lineRemove: {
    title: "Remove credit note line",
    titleShort: "Remove line",
    description: "Remove a line from a draft supplier credit note.",
    success: {
      title: "Line removed",
      description: "The totals were updated.",
    },
    widget: {
      consequence: "The line is deleted from the draft.",
      submit: "Remove line",
    },
  },
  post: {
    title: "Post credit note",
    titleShort: "Post",
    description:
      "Book the credit note: payables go down, expense and input VAT are reversed.",
    success: {
      title: "Credit note posted",
      description: "The credit note is now in your books.",
    },
    widget: {
      consequence:
        "Posting applies the credit to any amount still due on the linked bill. You can record a refund or apply any credit left to another unpaid bill.",
      paidConsequence:
        "This bill is settled. After posting, you can record money the supplier sent back or apply the credit to another unpaid bill.",
      stockHint:
        "Stock is not changed by a credit note. Book returned goods as a stock movement.",
      submit: "Post",
    },
  },
  allocate: {
    title: "Use credit on a bill",
    titleShort: "Use on bill",
    description:
      "Set the remaining credit against an open bill of the same supplier.",
    success: {
      title: "Credit used on the bill",
      description: "The bill's open amount went down.",
    },
    widget: {
      consequence:
        "The bill's open amount goes down by this much. It counts as paid once nothing is left open.",
      submit: "Use credit",
    },
  },
  refund: {
    title: "Record supplier refund",
    titleShort: "Refund",
    description: "The supplier paid the remaining credit back to you.",
    success: {
      title: "Refund booked",
      description: "The refund is recorded on the account you chose.",
    },
    widget: {
      reference: "Bank statement reference (optional)",
      amountLimit: "Enter no more than {{amount}}.",
      account: "Where did the money arrive?",
      chooseAccount: "Choose the bank account or cash",
      consequence:
        "The refund uses up the same amount of credit with this supplier.",
      submit: "Book refund",
    },
  },
  void: {
    title: "Void credit note",
    titleShort: "Void",
    description: "Cancel a credit note. A posted note gets a reversing entry.",
    success: {
      title: "Credit note voided",
      description: "The booking was reversed.",
    },
    widget: {
      consequence:
        "The credit note no longer counts, and what it booked is taken back. Undo its use on bills and its refunds first.",
      submit: "Void",
    },
  },
  allocationReverse: {
    title: "Undo the use of this credit",
    titleShort: "Reverse",
    description:
      "Undo the use of credit on a bill, or a refund, so the credit is free again.",
    success: {
      title: "Use undone",
      description: "The credit is available again.",
    },
    widget: {
      consequence:
        "If the credit was used on a bill, that bill is open again. If it was a refund, the booking on the bank account is taken back.",
      submit: "Reverse",
    },
  },
  get: {
    title: "Supplier credit note",
    titleShort: "Credit note",
    description:
      "One supplier credit note with lines, allocations and bookings.",
    success: {
      title: "Credit note loaded",
      description: "The credit note was loaded.",
    },
    widget: {
      select: "Open",
      back: "Back",
      post: "Post",
      edit: "Edit",
      addLine: "Add line",
      removeLine: "Remove",
      void: "Void",
      reverse: "Reverse",
      supplierAction: "What did the supplier do?",
      billSettled:
        "There is nothing left to pay on this bill. If the money is back in your account, record the refund here.",
      moneyReturned: "Record refund",
      creditApplied: "They took it off a bill",
      openBill: "Open bill",
      viewCost: "See actual bill cost",
      openJournal: "Open entry",
      supplier: "Supplier",
      document: "Credit note",
      tabLines: "Lines",
      tabAllocations: "Used for",
      noLines: "No lines yet.",
      noAllocations: "Not used yet.",
      colDescription: "Description",
      colQuantity: "Qty",
      colPrice: "Unit price",
      colTax: "VAT",
      colTotal: "Total",
      actualCost: "Actual bill cost",
      returned:
        "You received {{amount}} back. Credit still available: {{remaining}}.",
      accountFromBill: "Same cost category as the bill",
      noValue: "-",
      stockHint: "Stock is not changed by a credit note.",
    },
  },
  list: {
    title: "Supplier credit notes",
    titleShort: "Credit notes",
    description: "Credit notes from suppliers, what is used and what is left.",
    success: {
      title: "Credit notes loaded",
      description: "The list was loaded.",
    },
    widget: {
      create: "New credit note",
      empty: "No supplier credit notes yet.",
      presetOpen: "Not fully used",
      presetDrafts: "Drafts",
      noMatch: "No credit notes with this status.",
    },
  },
  bill: {
    credited: "Credited",
    creditNotes: "Credit notes",
    createCreditNote: "Create credit note",
  },
};
