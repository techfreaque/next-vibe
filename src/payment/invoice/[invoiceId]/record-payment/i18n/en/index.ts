export const translations = {
  category: "Billing",
  tags: {
    payment: "payment",
    invoice: "invoice",
  },
  post: {
    title: "Record payment",
    titleShort: "Record payment",
    description:
      "Record a manual payment against an invoice. Marks it as Paid if fully settled.",
    form: {
      title: "Record payment",
      description: "Enter payment details to record against this invoice",
    },
    response: {
      success: "Payment recorded",
      message: "Status message",
    },
    errors: {
      missingRate:
        "No exchange rate {{from}} to {{to}} for {{date}}. Add it under exchange rates or enter the rate on the payment.",
      fxIncomplete:
        "For a payment in another currency, enter the currency and the amount that moved. The rate is optional.",
      amountMismatch:
        "The amount does not match the payment at this rate. It settles {{amount}} {{currency}}.",
      bankCurrency:
        "This bank account holds {{bankCurrency}}, not {{paymentCurrency}}. Pick the matching account or currency.",
      amountRequired: "Enter the amount received.",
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
        "This company has no active customer advances account. Add one with the type Customer advances received.",
      ledgerRequired:
        "Write-offs and advances need an invoice that belongs to a company ledger.",
      advanceCustomer:
        "This invoice names no customer, so the excess cannot be kept for later. Link a contact first.",
      receiptKeyConflict:
        "This receipt key already belongs to a different payment.",
      paymentPrecision:
        "Enter a positive amount with at most two decimal places.",
      paymentStatus:
        "Record payments against open invoices with a positive amount.",
      overpayment: "The payment exceeds the invoice balance.",
      fullPayment:
        "Enter the full remaining amount for an invoice without a company.",
      issuancePosting:
        "The invoice needs a posted receivable matching its total before payment.",
      paymentAccount:
        "Choose an active bank or cash account from this company.",
      paymentPosting:
        "Check the payment date, company currency and posting accounts.",
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required",
      },
      validation: {
        title: "Validation Error",
        description: "Invalid payment parameters",
      },
      server: {
        title: "Server Error",
        description: "Internal server error occurred",
      },
      unknown: {
        title: "Unknown Error",
        description: "An unknown error occurred",
      },
      network: {
        title: "Network Error",
        description: "Network error occurred",
      },
      forbidden: {
        title: "Payment access required",
        description:
          "You need permission to manage this invoice before you can record a payment.",
      },
      notFound: {
        title: "Not Found",
        description: "Invoice not found",
      },
      conflict: {
        title: "Conflict",
        description: "Invoice is already paid or voided",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "There are unsaved changes",
      },
    },
    success: {
      title: "Success",
      description: "Manual payment recorded",
    },
  },
  enums: {
    manualPaymentMethod: {
      cash: "Cash",
      bankTransfer: "Bank Transfer",
      other: "Other",
    },
  },
  invoiceId: {
    label: "Invoice ID",
    description: "ID of the invoice to record payment against",
    placeholder: "Enter invoice ID",
  },
  amount: {
    label: "Amount paid",
    description: "Amount received",
    placeholder: "0.00",
  },
  method: {
    label: "Payment method",
    description: "How the payment was received",
    placeholder: "Select method",
  },
  paidAt: {
    label: "Payment date",
    description: "When the payment was received",
    placeholder: "Select date",
  },
  receiptKey: {
    label: "Receipt key",
    description:
      "Use the same key to retry this payment. Use a new key for another receipt.",
  },
  accountNodeId: {
    label: "Payment account",
    description: "Choose the bank or cash account that received the payment.",
    placeholder: "Choose an account",
  },
  widget: {
    paymentDetails: "Payment details",
    remainingAfterPayment: "After this payment, {{amount}} will still be due.",
    defaultAccount: "Posts to {{name}} by default.",
    fxSection: "Other currency",
    fxHint: "Only when the money arrived in another currency than the invoice.",
    convertedAmount: "Settles {{amount}} of the invoice",
    rateHint: "1 {{from}} = {{rate}} {{to}}",
    rateMissing: "No stored rate for this day. Enter the rate.",
    difference: "Difference",
    backToInvoices: "Back to invoices",
    retryInvoice: "Try again",
    loadingInvoice: "Checking invoice access…",
    details: "Payment details",
    back: "Back",
    submit: "Record payment",
    received: "{{amount}} from {{customer}} is booked.",
    paymentRecorded: "The payment is booked.",
    viewInvoice: "View invoice",
    useFullAmount: "Use full amount {{amount}}",
    amountDue: "{{amount}} open",
    notOpenTitle: "This invoice is not open",
    notOpenMessage:
      "Only issued, unpaid invoices take payments. Issue the invoice first, or open the right one.",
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
    label: "Keep the excess as customer advance",
    description:
      "Books the amount above the open balance as an advance you can apply to this customer's next invoice.",
  },
  paymentCurrency: {
    label: "Payment currency",
    description:
      "Currency the money arrived in, if it differs from the invoice. Leave empty for the invoice currency.",
    placeholder: "EUR",
  },
  paymentAmount: {
    label: "Amount in payment currency",
    description: "Amount credited to your account in the payment currency.",
    placeholder: "0.00",
  },
  exchangeRate: {
    label: "Exchange rate",
    description:
      "Value of 1 unit of the payment currency in the invoice currency. Leave empty to use the stored rate of the payment date.",
    placeholder: "1.10",
  },
};
