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
  title: "Review a Stripe refund",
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
    amountExceedsCharge: "Enter an amount up to the original charge.",
    confirmRemaining:
      "Stripe will refund the remaining balance in {{currency}}.",
    confirmAmount: "Partial refund: {{amount}} ({{currency}}).",
    title: "Review Stripe refund",
    amountHelp:
      "Enter the amount for a partial refund. To refund the rest of the charge, choose Review remaining balance.",
    review: "Review partial refund",
    reviewRemaining: "Review remaining balance",
    reasonRequired: "Enter a reason for the refund.",
    validPartialAmount:
      "Enter a positive amount with up to two decimal places.",
    confirmTitle: "Confirm Stripe refund",
    confirmDescription:
      "Stripe will refund the payment for {{email}}. This action moves money.",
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
        ineligible: "This transaction is ineligible for a Stripe refund.",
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
