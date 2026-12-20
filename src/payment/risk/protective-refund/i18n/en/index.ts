export const translations = {
  title: "Protective refund",
  description:
    "Refund all payments for an account or a selected list. End the affected memberships and remove the remaining credits from those purchases.",
  account: "Account ID",
  payments: "Payment IDs",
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
  email: {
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
