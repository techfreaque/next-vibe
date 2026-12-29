export const translations = {
  opsMail: {
    refunded: "Refund confirmed for {{amount}}.",
    disputed: "A card dispute was recorded for {{amount}}.",
    action: "What to do",
    disputeNext: "Review the dispute and any response deadline.",
    noticeNext: "Check whether the customer has received the notice.",
    done: "The refund is recorded. No further action is needed.",
    trigger: "Trigger",
    provider: "Provider",
    amount: "Amount",
    fees: "Original processing fees retained",
    disputeFees: "Issuer alert and dispute fees",
    providerReason: "Provider reason",
    risk: "Risk",
    signals: "Signals",
    hold: "Hold decision reason",
    customerMail: "Customer mail",
    reference: "Reference",
    payment: "Payment",
    case: "Case",
    dossier: "Dossier",
    unavailable: "unavailable",
    none: "none recorded",
    issuerDispute: "card issuer dispute",
    manual: "admin protective refund",
    blockedCard: "automatic refund after a match to a blocked card account",
    riskRule: "automatic protective risk rule",
    issuerAlert: "automatic issuer alert refund",
    automatic: "automatic provider refund",
    admin: "admin refund",
    duplicate: "automatic refund of a duplicate card-switch payment",
    standard: "provider refund",
    flagged:
      "Automatic refund: the issuer or the customer in the Resolution Center flagged {{payment}}",
    thisPayment: "this payment",
    otherPayment: "payment {{id}} from the same buyer",
    sent: "sent",
    pending: "pending",
    unconfirmed: "unconfirmed",
    providerUnknown: "provider delivery unknown",
    notSent: "not sent",
  },
  title: "Review a refund",
  titleShort: "Refund",
  description:
    "Find a payment, choose a partial or remaining refund, and review it before issuing it.",
  category: "Payment refunds",

  tags: {
    refund: "refund",
    transaction: "transaction",
  },

  success: {
    created: "Refund processed successfully",
  },

  reason: {
    requestedByCustomer: "Requested by customer",
  },

  form: {
    title: "Refund form",
    description: "Enter refund details",
    fields: {
      transactionId: {
        label: "Transaction ID",
        description: "ID of the transaction to refund",
        placeholder: "Enter transaction ID",
      },
      amount: {
        label: "Refund amount",
        description: "Optional partial refund in the transaction currency",
        placeholder: "Enter amount",
      },
      reason: {
        label: "Refund reason",
        description: "Reason for the refund",
        placeholder: "Enter reason",
      },
      confirmationId: {
        label: "Confirmation ID",
        description:
          "Repeat an unanswered request with the same ID and the refund happens once.",
      },
      metadata: {
        label: "Metadata",
        description: "Additional refund metadata",
        placeholder: "Enter metadata as JSON",
      },
    },
  },

  widget: {
    credits:
      "Available credits from this payment are removed in proportion to the refund. Any used credits are recorded for review.",
    fee: "The original processing fee stays with the provider.",
    feeAmount: "The provider retains the original fee of {{amount}}.",
    endSubscription: "End this subscription now",
    subscriptionEnds: "The subscription ends immediately.",
    subscriptionStays: "The subscription stays as it is.",
    fullOnly:
      "Whop can refund the remaining balance in the currency the customer paid. Partial refunds require the same billing and settlement currency.",
    cryptoManual:
      "Pay back NOWPayments payments by hand. Record the payout against the credit note with Invoice refund (invoice-refund).",
    whopUnavailable:
      "Whop did not confirm the refund. Check the payment before trying again.",
    refundChanged:
      "The refund request changed or is still pending. Check the payment and review it again.",
    whopUnclearStatus: "Refund outcome unclear",
    whopUnclear:
      "Whop has yet to confirm whether it issued this refund. Check the payment at Whop before taking further action. Repeating this request only checks its status.",
    whopPending:
      "Whop has yet to confirm the refund. Check its status before issuing another.",
    transactionDetails: "Saved transaction",
    customerEmail: "Customer email",
    customerId: "Customer ID",
    originalAmount: "Original charge",
    chooseTransaction: "Find a payment",
    enterTransaction:
      "Open a payment in Transactions to check the charge and refund amount.",
    transactionDate: "Charged on",
    lookupLoading: "Loading saved transaction",
    transactionMissing: "Transaction not found",
    lookupFailed: "Couldn’t load the transaction",
    retryLookup: "Retry lookup",
    amountExceedsCharge: "Enter an amount up to the remaining balance.",
    confirmAmount: "Amount to return {{amount}} ({{currency}}).",
    title: "Review a refund",
    amountHelp:
      "Enter the amount for a partial refund. To refund the rest of the charge, choose Review remaining balance.",
    review: "Review partial refund",
    reviewRemaining: "Review remaining balance",
    reasonRequired: "Enter a reason for the refund.",
    validPartialAmount:
      "Enter a positive amount with up to two decimal places.",
    confirmTitle: "Confirm refund",
    confirmDescription:
      "Send the money back to the original payment method for {{email}}.",
    confirm: "Issue refund",
    cancel: "Cancel",
  },

  post: {
    title: "Process refund",
    description: "Process a payment refund",
    response: {
      success: "Refund processed successfully",
      message: "Status message",
      refund: {
        title: "Refund details",
        description: "Processed refund information",
        id: "Refund ID",
        userId: "User ID",
        transactionId: "Transaction ID",
        stripeRefundId: "Stripe refund ID",
        amount: "Refund amount",
        currency: "Currency",
        status: "Refund status",
        reason: "Refund reason",
        createdAt: "Created at",
        updatedAt: "Updated at",
      },
    },
    errors: {
      validation: {
        title: "Validation error",
        description: "Invalid refund parameters",
        ineligible: "This payment is ineligible for a refund.",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required",
      },
      forbidden: {
        title: "Forbidden",
        description: "Permission denied",
      },
      notFound: {
        detail: "No transaction found with id {{transactionId}}",
        title: "Not found",
        description: "Transaction not found",
      },
      server: {
        detail: "Could not process the refund: {{error}}",
        noPaymentIntent:
          "This transaction has no linked Stripe payment, so it cannot be refunded",
        title: "Server error",
        description: "Internal server error occurred",
      },
      network: {
        title: "Network error",
        description: "Network connection error",
      },
      unknown: {
        title: "Unknown error",
        description: "An unexpected error occurred",
      },
      conflict: {
        title: "Conflict",
        description: "Refund conflict detected",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "There are unsaved changes",
      },
    },
    success: {
      title: "Success",
      description: "Refund processed successfully",
    },
  },
};
