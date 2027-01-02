export const translations = {
  tags: { payment: "payment", bill: "bill", ap: "accounts-payable" },
  post: {
    title: "Record payment",
    titleShort: "Record payment",
    description:
      "Pay an approved bill in full or in part. Write off a small difference or keep an excess as supplier advance.",
    billId: { label: "Bill", description: "The bill to mark as paid" },
    errors: {
      requestKeyConflict:
        "This request key already belongs to a different request.",
      missingRate:
        "No exchange rate {{from}} to {{to}} for {{date}}. Add it under exchange rates or enter the rate on the payment.",
      fxIncomplete:
        "For a payment in another currency, enter the currency and the amount that moved. The rate is optional.",
      amountMismatch:
        "The amount does not match the payment at this rate. It settles {{amount}} {{currency}}.",
      bankCurrency:
        "This bank account holds {{bankCurrency}}, not {{paymentCurrency}}. Pick the matching account or currency.",
      amountPrecision:
        "Enter a positive amount with at most four decimal places.",
      changedMeanwhile:
        "The open amount of this bill has just changed. Load the payment run again and check it.",
      alreadySettled: "This bill has no open amount left.",
      overpayment: "The payment exceeds the open amount of the bill.",
      writeOffIncomplete: "Choose a write-off account and enter a reason.",
      writeOffWithAdvance:
        "A payment can write off a difference or keep an excess, not both.",
      writeOffNothingLeft:
        "Nothing is left to write off: the payment covers the open amount.",
      writeOffLimit:
        "The difference is above 5% of the document total. Record a part payment instead.",
      discountAccount:
        "Account {{code}} for discounts received is switched off. Switch it on in the chart of accounts, then record the payment again.",
      writeOffAccount:
        "Choose an active postable account of this company for the write-off. Bank, cash, receivable, payable and advance accounts are not allowed.",
      advanceAccount:
        "This company has no active supplier advances account. Add one with the type Advances paid to suppliers.",
      approvalPosting:
        "This bill needs a posted approval entry before payment.",
      paymentAccount:
        "Choose an active bank or cash account of this company, or its account for private money of the owner.",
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
      description: "This bill is paid in full.",
    },
    response: {
      amountPaid: "Paid so far",
      openAmount: "Still open",
      discount: "Discount taken",
      discountMissed: "Discount not taken",
      discountUntil: "Discount until",
      writtenOff: "Written off",
      advance: "Supplier advance",
      status: "Status",
      paidAt: "Paid at",
    },
    widget: {
      openBill: "Open this bill",
      pickAccount: "Choose an account",
      special: "Paid a different amount or in another currency?",
      reviewPayment: "Record payment",
      bookingSummary: "This records a payment of {{amount}} against {{bill}}.",
      fxSection: "Other currency",
      fxHint: "Only when you paid in another currency than the bill.",
      convertedAmount: "Settles {{amount}} of the bill",
      rateHint: "1 {{from}} = {{rate}} {{to}}",
      rateMissing: "No stored rate for this day. Enter the rate.",
      discountTaken: "{{amount}} discount deducted.",
      discountOffer: "Pay {{amount}} until {{date}}",
      partialRecorded: "Part payment recorded. {{amount}} is still open.",
      openAmount: "{{amount}} open",
      difference: "Difference",
      back: "Back",
      details: "Payment details",
      loadingBill: "Loading bill…",
      retry: "Try again",
      submit: "Record payment",
      paid: "{{amount}} to {{supplier}} is recorded as paid.",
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
      VOIDED: "Voided",
    },
  },
  accountNodeId: {
    label: "Paid from",
    description:
      "A bank or cash account of the company, or the owner's private money when the owner paid out of pocket. Leave blank to use the default payment account.",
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
  reference: {
    label: "Bank reference",
    description:
      "The text on the transfer. It is saved in the entry so that you find the payment again.",
    placeholder: "Optional",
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
  paymentCurrency: {
    label: "Payment currency",
    description:
      "Currency the money left your account in, if it differs from the bill. Leave empty for the bill currency.",
    placeholder: "EUR",
  },
  paymentAmount: {
    label: "Amount in payment currency",
    description: "Amount debited from your account in the payment currency.",
    placeholder: "0.00",
  },
  exchangeRate: {
    label: "Exchange rate",
    description:
      "Value of 1 unit of the payment currency in the bill currency. Leave empty to use the stored rate of the payment date.",
    placeholder: "1.10",
  },
  requestKey: {
    label: "Request key",
    description:
      "Send the same key to retry this request without booking it twice. Use a new key for the next one.",
  },
};
