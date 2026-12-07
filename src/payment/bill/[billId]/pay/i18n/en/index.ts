export const translations = {
  tags: { payment: "payment", bill: "bill", ap: "accounts-payable" },
  post: {
    title: "Pay bill",
    titleShort: "Pay bill",
    description:
      "Pay an approved bill in full or in part. Write off a small difference or keep an excess as supplier advance.",
    billId: { label: "Bill", description: "The bill to mark as paid" },
    errors: {
      amountPrecision:
        "Enter a positive amount with at most four decimal places.",
      alreadySettled: "This bill has no open amount left.",
      overpayment: "The payment exceeds the open amount of the bill.",
      writeOffIncomplete: "Choose a write-off account and enter a reason.",
      writeOffWithAdvance:
        "A payment can write off a difference or keep an excess, not both.",
      writeOffNothingLeft:
        "Nothing is left to write off: the payment covers the open amount.",
      writeOffLimit:
        "The difference is above 5% of the document total. Record a part payment instead.",
      writeOffAccount:
        "Choose an active postable account of this company for the write-off. Bank, cash, receivable, payable and advance accounts are not allowed.",
      advanceAccount:
        "This company has no active supplier advances account. Add one with the type Advances paid to suppliers.",
      approvalPosting:
        "This bill needs a posted approval entry before payment.",
      paymentAccount:
        "Choose an active bank or cash account from this company.",
      paymentPosting:
        "Check the payment date, company currency and posting accounts.",
      validation: { title: "Validation error", description: "Invalid input" },
      unauthorized: {
        title: "Not signed in",
        description: "Sign in to pay bills",
      },
      forbidden: {
        title: "Access denied",
        description: "Accountant or Admin role required",
      },
      conflict: {
        title: "Bill cannot be paid",
        description: "Only approved bills with an open amount can be paid.",
      },
      server: {
        title: "Server error",
        description: "Could not record the payment",
      },
      unknown: {
        title: "Unknown error",
        description: "An unexpected error occurred",
      },
      network: { title: "Network error", description: "Check your connection" },
      notFound: {
        title: "Bill not found",
        description: "This bill does not exist",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "You have unsaved changes",
      },
    },
    success: {
      title: "Bill paid",
      description: "Payment posted to the ledger",
    },
    response: {
      amountPaid: "Paid so far",
      openAmount: "Still open",
      writtenOff: "Written off",
      advance: "Supplier advance",
      status: "Status",
      paidAt: "Paid at",
    },
    widget: {
      partialRecorded: "Part payment recorded. {{amount}} is still open.",
      openAmount: "{{amount}} open",
      difference: "Difference",
      back: "Back",
      details: "Payment details",
      loadingBill: "Loading bill…",
      retry: "Try again",
      submit: "Record payment",
      paymentRecorded: "Payment recorded",
    },
  },
  enums: {
    billStatus: {
      DRAFT: "Draft",
      RECEIVED: "Received",
      APPROVED: "Approved",
      PAID: "Paid",
      DISPUTED: "Disputed",
    },
  },
  accountNodeId: {
    label: "Bank or cash account",
    description: "Leave blank to use the default payment account.",
  },
  paidAt: {
    label: "Payment date",
    description: "Date the payment was made",
    placeholder: "2024-01-31",
  },
  amount: {
    label: "Amount paid",
    description: "Leave empty to pay the full open amount.",
    placeholder: "0.00",
  },
  writeOffAccountId: {
    label: "Write-off account",
    description:
      "Account that takes the difference, for example bank charges or a cash discount you granted. Leave empty to keep the rest open.",
  },
  writeOffReason: {
    label: "Write-off reason",
    description:
      "Shown on the journal entry, for example bank charge or 2% early payment discount.",
    placeholder: "Bank charge",
  },
  overpaymentAsAdvance: {
    label: "Keep the excess as supplier advance",
    description:
      "Books the amount above the open balance as an advance to settle this supplier's next bill.",
  },
};
