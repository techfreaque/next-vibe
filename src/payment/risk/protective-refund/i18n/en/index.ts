export const translations = {
  title: "Protective refund",
  description:
    "Refund all payments for an account or a selected list. End the affected memberships and remove the remaining credits from those purchases.",
  account: "Account ID",
  payments: "Payment IDs",
  reason: "Reason",
  reasonHint: "Why the money goes back. It is stored with the case.",
  reasonMissing: "Write why the money goes back.",
  reasons: {
    threeCountries:
      "Card, billing address and IP were in three countries, without 3D Secure.",
    newBuyerAccounts:
      "After this purchase somebody tried another card under another Whop profile.",
    cardTesting:
      "After this purchase the account tried several other cards under different names.",
    unusedPlanPack:
      "A credit pack was bought on a new plan that was barely used.",
    blockedCard:
      "The card belongs to an account that is blocked from card payments.",
    issuerFlag: "The bank or the cardholder flagged a payment of this account.",
  },
  resume: "Case ID to resume",
  validation:
    "Provide one account, a list of payment IDs, or a case to resume.",
  confirm: "Confirm protective refund",
  case: "Refund case",
  complete: "Refund completed",
  pending: "Some actions still need attention",
  mailSent: "Customer email sent",
  mailPending: "Customer email pending",
  mailUnconfirmed: "Customer email delivery unconfirmed",
  byHand: {
    title: "Refunded by hand",
    description:
      "Record a crypto refund you already sent from the wallet. This books it, removes the credits and closes the case. It sends no money.",
    payment: "Payment ID",
    amount: "Amount you sent back",
    amountHint: "In the currency of the payment.",
    reference: "Transaction ID",
    referenceHint: "The ID of your transfer on the blockchain.",
    submit: "Record refund",
    saved: "Refund recorded",
    recordedBy: "Recorded by",
    errorTitle: "Refund not recorded",
    notOpen:
      "No open crypto payment of a protective refund was found for this ID.",
    tooMuch: "The amount is higher than the payment.",
    referenceUsed: "This transaction ID already belongs to another refund.",
    notSaved:
      "The refund could not be recorded. Try again with the same transaction ID.",
  },
  email: {
    paymentSubject: "We refunded your payment",
    paymentRefunded: "We sent {{amount}} back to you.",
    paymentRefundedAndEnded:
      "We sent {{amount}} back to you and ended the plan it paid for.",
    subject: "We refunded your card payment",
    refunded:
      "To protect cardholders from fraud, we check every card payment. We couldn't confirm that this payment was made by the cardholder, so we refunded {{amount}} in full.",
    refundedAndEnded:
      "To protect cardholders from fraud, we check every card payment. We couldn't confirm that this payment was made by the cardholder, so we refunded {{amount}} in full and ended the plan it paid for.",
    options:
      "This is not an accusation. If it was your card, you can appeal with an ID check in your account. You can also pay with crypto right away, and you can keep using the free plan.",
    crypto: "Pay with crypto",
    appeal: "Appeal with ID check",
  },
};
