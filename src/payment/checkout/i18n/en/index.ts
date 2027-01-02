export const translations = {
  guardianConsent:
    "If you’re under 18, you need a parent or legal guardian’s consent for purchases and subscriptions.",
  // Main checkout titles and descriptions
  title: "Create subscription checkout",
  titleShort: "Checkout",
  description: "Create a Stripe checkout session for subscription",
  category: "Subscription",

  // Tags
  tags: {
    subscription: "subscription",
    checkout: "checkout",
    stripe: "stripe",
  },

  // Form configuration
  form: {
    title: "Checkout configuration",
    description: "Configure checkout session parameters",
    fields: {
      planId: {
        label: "Subscription plan",
        description: "Select the subscription plan",
        placeholder: "Choose a plan",
      },
      billingInterval: {
        label: "Billing interval",
        description: "Select billing frequency",
        placeholder: "Choose billing interval",
      },
      payOnce: {
        label: "Pay once for 30 days",
        description:
          "UPI in India only. One payment covers 30 days of a monthly plan and never renews.",
      },
      prefillPaymentEmail: {
        label: "Fill in my email on the payment page",
        description:
          "Crypto and NOWPayments card checkout only. We send your confirmed email to ChangeNOW, which runs that payment page, so you don't have to type it. Turn it off and the field starts empty.",
      },
      provider: {
        label: "Payment provider",
        description: "Choose how you want to pay",
        placeholder: "Select payment provider",
      },
      metadata: {
        label: "Metadata",
        description: "Additional metadata for the checkout session",
        placeholder: "Enter metadata as JSON",
      },
    },
  },

  // Response fields
  response: {
    success: "Checkout session created successfully",
    sessionId: "Stripe session ID",
    checkoutUrl: "Checkout URL",
    message: "Status message",
  },

  // Error types
  errors: {
    validation: {
      title: "Validation error",
      description: "Invalid request parameters",
    },
    network: {
      title: "Network error",
      description: "Network connection error",
    },
    unauthorized: {
      title: "Unauthorized",
      description: "Authentication required",
    },
    forbidden: {
      title: "Forbidden",
      description: "Access forbidden",
    },
    notFound: {
      title: "Not found",
      description: "Resource not found",
    },
    serverError: {
      title: "Server error",
      description: "Internal server error occurred",
    },
    unknown: {
      title: "Unknown error",
      description: "An unknown error occurred",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "You have unsaved changes",
    },
    conflict: {
      title: "Conflict",
      description: "Data conflict occurred",
    },
  },

  // Success types
  success: {
    title: "Success",
    description: "Checkout session created successfully",
  },

  // POST endpoint specific translations
  post: {
    title: "Create checkout session",
    description: "Create a new subscription checkout session",
    form: {
      title: "Checkout session configuration",
      description: "Configure the checkout session parameters",
    },
    response: {
      title: "Checkout response",
      description: "Checkout session response data",
    },
    errors: {
      planUnknown:
        "We couldn't read your current plan, so we didn't open a payment. Nothing was charged. Please try again in a moment.",
      alreadySubscribed: {
        detail: "You already have an active subscription (user {{userId}})",
        title: "Already subscribed",
        description: "You already have an active subscription",
      },
      validation: {
        title: "Validation error",
        description: "Invalid checkout parameters",
        reason: {
          yearlyNotAvailable:
            "Yearly billing is only available for the {{plan}} plan. Pick monthly.",
        },
      },
      network: {
        title: "Network error",
        description: "Network connection error",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required",
      },
      forbidden: {
        title: "Forbidden",
        description: "Access forbidden",
      },
      notFound: {
        detail: "No account found for user {{userId}}",
        title: "Not found",
        description: "Checkout session not found",
      },
      server: {
        detail: "Checkout could not be started: {{error}}",
        title: "Server error",
        description: "Internal server error occurred",
      },
      unknown: {
        title: "Unknown error",
        description: "An unknown error occurred",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "You have unsaved changes",
      },
      conflict: {
        title: "Conflict",
        description: "Data conflict occurred",
      },
    },
    success: {
      title: "Success",
      description: "Checkout session created successfully",
    },
  },

  // General error message
  error: "An error occurred during checkout",
  errorDetail: "Checkout failed: {{error}}",

  // Subscription plan labels
  plans: {
    starter: {
      title: "Starter",
    },
    plus: {
      title: "Plus",
    },
    pro: {
      title: "Pro",
    },
    ultra: {
      title: "Ultra",
    },
  },

  enums: {
    paymentProvider: {
      stripe: "Stripe",
      nowpayments: "NowPayments",
      whop: "Whop",
    },
  },

  // Billing interval labels
  billing: {
    monthly: "Monthly",
    yearly: "Yearly",
  },
  partialCrypto: {
    shortfall: "Short by {{shortfall}} {{currency}}.",
    proportional: "{{credits}} of {{fullCredits}} credits granted.",
    scheduled:
      "{{credits}} of {{fullCredits}} credits scheduled for the start of the paid period.",
    active:
      "Your plan was activated for its normal billing period. Your next renewal is at the full price.",
    remainderHelp: "Contact support to pay the remainder",
    credited: "{{credits}} credits added to your balance.",
    title: "Crypto payment underpaid",
    checkTitle: "Check your crypto payment",
    reference: "NOWPayments reference {{paymentId}}.",
    amounts: "Received {{received}} {{currency}} of {{expected}} {{currency}}.",
    body: "These payments have yet to add credits. Contact support before sending more.",
    checkBody:
      "Payment updates can take a moment. Refresh this page to check the status, or contact support before sending more.",
    support: "Contact support",
    sendExact:
      "For crypto payments, make sure NOWPayments receives the full amount shown at checkout. If your wallet or exchange deducts a withdrawal fee, add that fee to the amount you send.",
  },
  availability: {
    purchaseDeclined:
      "Card payment isn’t available for this purchase. Contact support from your account for help.",
    purchaseDeclinedCrypto:
      "Card payment isn’t available for this purchase. Choose crypto if it’s offered at checkout, or contact support from your account for help.",
    purchaseDeclinedForNow:
      "Card payment isn’t possible right now. Nothing was charged. Try again by card in {{minutes}} minutes.",
    upiLabel: "UPI",
    upiDescription:
      "Paid once for {{days}} days. It doesn't renew by itself. You pay in rupees at Whop's exchange rate.",
    upiUnavailable:
      "UPI only works in India and for monthly plans. Pick another way to pay.",
    cardRenewsDescription:
      "Visa, Mastercard and more. Renews every month until you cancel.",
    whopCardLabel: "Card",
    whopCardDescription: "Visa, Mastercard and more. Secure checkout by Whop.",
    cardPaused: "Card payments are paused for now. Crypto works right away.",
    cardPausedError:
      "Card payments are paused for now. Pick crypto to finish checkout.",
    cardBlocked:
      "Card payments are turned off on this account to protect against stolen-card fraud. You can still pay with crypto.",
    cardBlockedNoCrypto:
      "Card payments are turned off on this account to protect against stolen-card fraud.",
    cardBlockedAppeal: "Appeal this decision",
    prefillEmail: "Fill in my email on the payment page (sent to ChangeNOW)",
    continueToPayment: "Continue to payment",
    nowpaymentsCardLabel: "Card or crypto (NOWPayments)",
    nowpaymentsCardDescription:
      "Visa, Mastercard, Apple Pay, Google Pay, or Bitcoin, Ethereum and more",
    cryptoAmountBelowMinimum:
      "This amount is below the crypto minimum. Add a pack or pick a bigger plan.",
    providerFailedError:
      "Card checkout is not responding right now. Try again in a minute or pay with crypto.",
    cryptoFailedError:
      "Crypto checkout is not responding right now. Try again in a minute.",
  },
  processing: {
    bankAlreadyPending:
      "A bank debit for this item is already pending. Wait for it to clear before trying again.",
    failed: "The payment did not clear. You can try another payment method.",
    title: "Payment processing",
    bank: "Bank debits usually take 2 to 5 business days. Some banks take longer.",
    delayed:
      "Your payment provider is still processing the payment. This can take several business days.",
    plan: "Your plan activates automatically when the payment clears.",
    credits: "Your credits are added automatically when the payment clears.",
    switchCard: "Pay by card now",
    switchHelp: "If both payments go through, we’ll refund one of them.",
    switchError:
      "We couldn’t open card checkout. Try again or wait for your payment to clear.",
  },
  retry: {
    pendingItem: "{{item}}: not paid yet",
    failedItem: "{{item}}: the payment didn’t go through",
    failedTitle: "Your payment didn't go through",
    pendingTitle: "Your checkout isn't finished",
    nothingCharged: "Nothing was charged.",
    confirmingTitle: "Confirming your payment",
    confirmingBody: "This takes a few seconds.",
    confirmingSlow:
      "Still confirming. We will email you as soon as it is done.",
    idCheck: "Ask for an ID check",
    pendingBody: "Pick up where you left off, or pay another way.",
    reason: {
      funds: "Your bank says the card has insufficient funds.",
      bankDeclined: "Your bank declined the payment.",
      notAllowed:
        "Your card blocks this kind of purchase. Online or international payments are often switched off in the bank app.",
      security:
        "Your bank stopped it as a security check. Approve it in your bank app or use another card.",
      cardDetails:
        "The card details did not go through. Check the number, expiry date and CVC.",
      other: "The payment was declined.",
      verificationFailed: "The bank verification wasn’t completed.",
      verificationExpired: "The bank verification expired.",
      reviewVoided: "Our security check stopped this payment.",
    },
    resumeCheckout: "Back to checkout",
    resumeCheckoutHint:
      "Your selection is kept. See available payment methods at checkout.",
    retryCard: "Try again by card",
    retryCardHint: "Another card works on the same page.",
    payCrypto: "Pay with crypto",
    payCryptoHint:
      "Bitcoin, USDT, Ethereum and 100+ coins. No bank in between.",
    packMethods:
      "Card keeps failing? The same checkout page also takes Apple Pay, Google Pay and, in some countries, SEPA direct debit.",
    planMethods: "Plans renew every period, so they need a card or crypto.",
    seePlans: "See plans",
    seePacks: "Buy credits",
    dismiss: "Not now",
    opening: "Opening checkout",
  },
};
