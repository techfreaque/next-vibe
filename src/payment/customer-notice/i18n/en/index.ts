export const translations = {
  emailTemplate: {
    name: "Billing notice",
    description:
      "Payment mails we send ourselves: receipt with invoice, refund with credit note, failed renewal, cancellation, plan ended",
    category: "Payments",
    preview: {
      kind: {
        planChangeScheduled: "Plan change scheduled",
        planChangeReminder: "Upcoming plan change",
        partialCryptoCredit: "Crypto payment credited",
        label: "Kind",
        description: "Which billing event the mail is about",
        receipt: "Receipt",
        refund: "Refund",
        delayedPaymentFailed: "Delayed payment failed",
        paymentFailed: "Renewal payment failed",
        cancelScheduled: "Plan canceled, active until period end",
        planEndsSoon: "Plan paid once ends soon",
        renewalReminder: "Renewal reminder",
        planEnded: "Plan ended",
      },
      privateName: {
        label: "Name",
        description: "First name of the customer",
      },
      itemName: {
        label: "Plan or pack",
        description: "What the customer paid for",
      },
      amount: {
        label: "Amount",
        description: "Formatted amount (receipt and refund)",
      },
      date: {
        label: "Date",
        description: "Payment day, refund day, grace end or access end",
      },
      processorName: {
        label: "Payment processor",
        description: "Name on the card statement",
      },
      documentUrl: {
        label: "Document link",
        description: "Link to the invoice or credit note",
      },
      accountUrl: {
        label: "Account link",
        description: "Link to the customer's subscription page",
      },
    },
  },

  email: {
    planChangeScheduled: {
      internalTitle: "Planned subscription change",
      subject: "Plan change scheduled",
      headline: "Plan change scheduled",
      previewText:
        "Your plan changes to {{itemName}} on {{date}}. You’ll be charged {{amount}} that day.",
      body: "Your plan changes to {{itemName}} on {{date}}. You’ll be charged {{amount}} that day.",
      next: "There’s no charge today. Your current plan and credits run until the change. You can cancel the change from your subscription page before it takes effect.",
      cta: "Manage your subscription",
    },
    planChangeReminder: {
      subject: "Upcoming plan change",
      headline: "Upcoming plan change",
      previewText:
        "Your plan changes to {{itemName}} on {{date}}. You’ll be charged {{amount}} that day.",
      body: "Your plan changes to {{itemName}} on {{date}}. You’ll be charged {{amount}} that day.",
      next: "You can cancel the change from your subscription page before it takes effect.",
      cta: "Manage your subscription",
    },
    partialCryptoCredit: {
      reference: "NOWPayments reference {{itemName}}.",
      details:
        "We received {{received}} {{currency}} of {{expected}} {{currency}}. The payment was short by {{shortfall}} {{currency}}. We applied {{amount}} of {{fullCredits}} credits to this purchase.",
      active:
        "Your plan was activated for its normal billing period. Your next renewal is at the full price.",
      remainderHelp: "Contact support to pay the remainder",
      subject: "Your crypto payment was added as credits",
      previewText: "{{amount}} credits added to your balance.",
      headline: "Crypto payment credited",
      body: "We received less than the checkout amount. Sorry for the inconvenience. We added {{amount}} credits for the amount received.",
      next: "The original checkout is incomplete. You can use the credits from your balance. NOWPayments reference {{itemName}}.",
      cta: "View your credits",
    },
    greeting: "Hi {{privateName}},",
    greetingNoName: "Hi,",
    processor:
      "{{processorName}} processes our card payments, so your card statement shows the charge from {{processorName}}.",
    help: "Questions? Reply to this mail.",
    signoff: "The {{appName}} team",
    receipt: {
      subject: "Your {{appName}} receipt",
      previewText: "We received {{amount}} for {{itemName}}.",
      headline: "Payment received",
      body: "We received {{amount}} for {{itemName}} on {{date}}. Thank you.",
      next: "Your invoice is ready. Your plan and credits are in your account.",
      documentCta: "View invoice",
      cta: "Open your account",
    },
    refund: {
      subject: "Your {{appName}} refund",
      previewText: "We refunded {{amount}} for {{itemName}}.",
      headline: "Refund issued",
      body: "We refunded {{amount}} for {{itemName}} on {{date}}.",
      next: "The money goes back to the card you paid with. Your bank can take 5 to 10 business days to show it.",
      documentCta: "View credit note",
      cta: "Open your account",
    },
    delayedPaymentFailed: {
      subject: "Your {{appName}} payment did not go through",
      previewText:
        "Your payment did not clear. You can try another payment method.",
      headline: "Your payment did not clear",
      body: "The payment that was processing did not go through.",
      next: "Open your account to check your plan or credits and choose another payment method.",
      cta: "Check your account",
    },
    paymentFailed: {
      subject: "Your {{appName}} renewal payment failed",
      previewText: "Update your card to keep {{itemName}}.",
      headline: "Your renewal payment did not go through",
      body: "We could not charge your card for {{itemName}}. Your plan stays active until {{date}}.",
      next: "Update your payment method in your account before then to keep your plan and your monthly credits.",
      cta: "Update payment method",
    },
    planCreditExpiry:
      "Plan credits expire at the end of the period they cover. On yearly plans, each monthly grant expires at the end of its own month. Unused plan credits do not roll over. Permanent credits, including credits from packs you bought separately, stay in your account and never expire.",
    cancelScheduled: {
      subject: "Your {{appName}} plan will not renew",
      previewText: "{{itemName}} stays active until {{date}}.",
      headline: "Your plan is canceled",
      body: "{{itemName}} will not renew and nothing more will be charged. Your plan stays active until {{date}}.",
      next: "You can pick a plan again at any time with the same account.",
      cta: "Open your account",
    },
    renewalReminder: {
      subject: "Your {{appName}} plan renews on {{date}}",
      previewText:
        "{{itemName}} renews on {{date}}. Nothing to do if you want to keep it.",
      headline: "Your plan renews soon",
      body: "{{itemName}} renews on {{date}}. Your card is charged again that day and your monthly credits refill.",
      bodyWithAmount:
        "{{itemName}} renews on {{date}}. Your card is charged {{amount}} that day and your monthly credits refill.",
      next: "Keeping it? Nothing to do. To stop the renewal, open your subscription page before {{date}}.",
      cta: "Open your subscription",
    },
    planEndsSoon: {
      subject: "Your {{appName}} plan ends on {{date}}",
      previewText:
        "{{itemName}} runs until {{date}}. Keep it with one payment.",
      headline: "Your plan ends soon",
      body: "{{itemName}} runs until {{date}}. You paid it once, so nothing is charged automatically.",
      next: "Want to keep going? Pay for the next 30 days now. They start when your current days are used up. If not, just let it end.",
      cta: "Keep my plan",
    },
    planEnded: {
      subject: "Your {{appName}} plan has ended",
      previewText: "{{itemName}} has ended.",
      headline: "Your plan has ended",
      body: "{{itemName}} ended on {{date}} and will not be charged again.",
      next: "You can pick a plan again at any time with the same account.",
      cta: "See plans",
    },
  },
};
