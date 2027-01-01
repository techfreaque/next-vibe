export const translations = {
  localCheckout: {
    waiting: "Waiting for your payment",
    description:
      "Finish paying in the Whop tab. This page will show the result automatically.",
    open: "Open Whop checkout",
    failed: "Payment declined",
    closed: "This checkout is closed",
  },
  errors: {
    notConfigured: "Card payments via Whop are not set up yet.",
    productNotFound: "This product cannot be bought by card right now.",
    userNotFound: "Account not found.",
    checkoutFailed:
      "The card payment could not be opened just now and nothing was charged. Try again in a minute, or write to us.",
    webhookInvalidSignature: "Whop webhook signature is invalid.",
    webhookInvalidPayload: "Whop webhook payload could not be read: {{error}}",
    membershipFailed:
      "Your plan could not be loaded just now. Try again in a minute.",
    cancelFailed:
      "Your plan could not be canceled just now, so it still renews. Try again in a minute, or write to us and we cancel it.",
  },
};
