export const translations = {
  emailTemplate: {
    name: "Payment dispute notice",
    description:
      "Sent once when a card issuer disputes or flags a payment and the money goes back: credits removed, plan ended",
    category: "Payments",
    preview: {
      privateName: {
        label: "Name",
        description: "First name of the customer",
      },
      planEnded: {
        label: "Plan ended",
        description: "Whether the mail says the plan has ended",
      },
    },
  },

  email: {
    subject: "Your {{appName}} payment went back to your card",
    previewText:
      "Your card issuer disputed a payment. The money went back, the credits from it are removed.",
    headline: "Your payment went back to your card",
    greeting: "Hi {{privateName}},",
    returned:
      "Your card issuer raised a dispute about a payment to {{appName}}, so the money went back to your card.",
    creditsRemoved:
      "The credits from this payment have been removed from your account.",
    planEnded: "Your plan has ended as well.",
    notYou:
      "If you did not make this payment, there is nothing else you need to do.",
    wasYou:
      "If you did make it, you can pick a plan again at any time with the same account.",
    cta: "See plans",
    help: "Questions? Reply to this mail.",
    signoff: "The {{appName}} team",
  },
};
