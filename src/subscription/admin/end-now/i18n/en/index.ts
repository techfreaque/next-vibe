export const translations = {
  title: "End subscription now",
  action: "End now",
  description: "End a subscription after a full refund or a payment dispute.",
  confirm:
    "The customer loses subscription access immediately. Any recurring billing for this subscription stops.",
  subscriptionId: "Subscription ID",
  paymentId: "Payment ID",
  endedAt: "Ended at",
  ended: "Subscription ended",
  errors: {
    unauthorized: "Sign in to continue.",
    forbidden: "Only an administrator can end this subscription.",
    validation: "Enter valid subscription and payment IDs.",
    notFound: "Subscription not found.",
    conflict:
      "This payment is no longer eligible. Refresh the subscription list and check its latest payment.",
    server: "The subscription could not be ended.",
    provider: "The payment provider could not confirm cancellation.",
    unsaved: "Your changes have not been saved.",
  },
};
