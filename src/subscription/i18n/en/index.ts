export const translations = {
  churnMail: {
    canceled: "canceled",
    scheduled: "cancels at period end",
    protectiveIntro:
      "Card fraud protection ended this subscription. Exclude it from churn and skip feedback or win-back mail.",
    disputedIntro:
      "The card issuer flagged or disputed the payment. The money was returned and the plan ended. Skip feedback and win-back mail. This alert replaces any earlier alert that omitted the reason.",
    plan: "Plan",
    provider: "Provider",
    status: "Status",
    accessEnds: "Access ends",
    subscribed: "Subscribed",
    gross: "Gross paid",
    refunded: "Refunded",
    net: "Net revenue",
    trigger: "Trigger",
    reason: "Reason",
    feedback: "Feedback",
    comment: "Comment",
    source: "Reported via",
    case: "Case ID",
    refund: "Issuer dispute refund",
    user: "User ID",
    subscription: "Subscription ID",
    unknown: "no reason given",
    days: "{{count}} days",
    active: "until access ends",
    protective: "protective refund (card fraud protection)",
    actorAdmin: "by admin",
    actorCard: "automatic blocked card",
    actorRule: "automatic risk rule (credit pack on an unused new plan)",
  },
  // Import checkout translations
  checkout: {
    // Main checkout titles and descriptions
    title: "Create Subscription Checkout",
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
      title: "Checkout Configuration",
      description: "Configure checkout session parameters",
      fields: {
        planId: {
          label: "Subscription Plan",
          description: "Select the subscription plan",
          placeholder: "Choose a plan",
        },
        billingInterval: {
          label: "Billing Interval",
          description: "Select billing frequency",
          placeholder: "Choose billing interval",
        },
        provider: {
          label: "Payment Provider",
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
        title: "Validation Error",
        description: "Invalid request parameters",
      },
      network: {
        title: "Network Error",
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
        title: "Not Found",
        description: "Resource not found",
      },
      serverError: {
        title: "Server Error",
        description: "Internal server error occurred",
      },
      unknown: {
        title: "Unknown Error",
        description: "An unknown error occurred",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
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
      title: "Create Checkout Session",
      description: "Create a new subscription checkout session",
      form: {
        title: "Checkout Session Configuration",
        description: "Configure the checkout session parameters",
      },
      response: {
        title: "Checkout Response",
        description: "Checkout session response data",
      },
      errors: {
        alreadySubscribed: {
          title: "Already Subscribed",
          description: "You already have an active subscription",
        },
        validation: {
          title: "Validation Error",
          description: "Invalid checkout parameters",
          reason: {
            enterpriseCustomPricing: "ENTERPRISE plan requires custom pricing",
          },
        },
        network: {
          title: "Network Error",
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
          title: "Not Found",
          description: "Checkout session not found",
        },
        server: {
          title: "Server Error",
          description: "Internal server error occurred",
        },
        unknown: {
          title: "Unknown Error",
          description: "An unknown error occurred",
        },
        unsavedChanges: {
          title: "Unsaved Changes",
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

    // Subscription plan labels
    plans: {
      starter: {
        title: "Starter",
      },
    },

    // Billing interval labels
    billing: {
      monthly: "Monthly",
      yearly: "Yearly",
    },
  },

  // Main subscription domain
  category: "Billing",

  // Tags
  tags: {
    subscription: "subscription",
    billing: "billing",
    get: "get",
    create: "create",
    update: "update",
    cancel: "cancel",
  },

  // Subscription plans
  plans: {
    starter: {
      title: "Starter Plan",
    },
    professional: {
      title: "Professional Plan",
    },
    premium: {
      title: "Premium Plan",
    },
    enterprise: {
      title: "Enterprise Plan",
    },
  },

  // Billing intervals
  billing: {
    monthly: "Monthly",
    yearly: "Yearly",
  },

  // GET endpoint
  get: {
    title: "Get Subscription",
    titleShort: "My subscription",
    description: "Retrieve current subscription details",
    form: {
      title: "Subscription Details",
      description: "View your current subscription information",
    },
  },

  // POST endpoint
  post: {
    title: "Create Subscription",
    titleShort: "Create Session",
    description: "Create a new subscription",
    form: {
      title: "Subscription Creation",
      description: "Create a new subscription with the selected plan",
    },
    errors: {
      validation: {
        title: "Invalid Input",
        description: "Please check your subscription details and try again",
      },
      network: {
        title: "Connection Error",
        description: "Unable to connect. Please check your internet connection",
      },
      unauthorized: {
        title: "Sign In Required",
        description: "Please sign in to create a subscription",
      },
      forbidden: {
        title: "Access Denied",
        description: "You don't have permission to create a subscription",
      },
      notFound: {
        title: "Plan Not Found",
        description: "The subscription plan you selected couldn't be found",
      },
      server: {
        title: "Something Went Wrong",
        description: "We couldn't create your subscription. Please try again",
      },
      unknown: {
        title: "Unexpected Error",
        description: "Something unexpected happened. Please try again",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "You have changes that haven't been saved",
      },
      conflict: {
        title: "Subscription Exists",
        description: "You already have an active subscription",
      },
    },
    success: {
      title: "Subscription Created",
      description: "Your subscription has been activated successfully",
    },
  },

  // PUT endpoint
  put: {
    title: "Update Subscription",
    titleShort: "Update Sub",
    description: "Update existing subscription",
    form: {
      title: "Subscription Update",
      description: "Update your subscription plan or billing interval",
    },
    errors: {
      validation: {
        title: "Invalid Update",
        description: "Please check your changes and try again",
      },
      network: {
        title: "Connection Error",
        description: "Unable to save your changes. Please try again",
      },
      unauthorized: {
        title: "Sign In Required",
        description: "Please sign in to update your subscription",
      },
      forbidden: {
        title: "Access Denied",
        description: "You don't have permission to update this subscription",
      },
      notFound: {
        title: "Subscription Not Found",
        description: "We couldn't find your subscription to update",
      },
      server: {
        title: "Update Failed",
        description: "We couldn't save your changes. Please try again",
      },
      unknown: {
        title: "Unexpected Error",
        description: "Something unexpected happened. Please try again",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "You have changes that haven't been saved",
      },
      conflict: {
        title: "Update Conflict",
        description:
          "Your subscription has changed. Please refresh and try again",
      },
    },
    submit: {
      label: "Update Subscription",
      loading: "Updating...",
    },
    success: {
      title: "Subscription Updated",
      description: "Your subscription has been updated successfully",
    },
  },

  // DELETE endpoint
  delete: {
    title: "Cancel Subscription",
    titleShort: "Cancel Sub",
    description: "Cancel your subscription",
    warning:
      "Canceling your subscription will end your access at the end of the billing period.",
    form: {
      title: "Subscription Cancellation",
      description: "Cancel your subscription with optional settings",
    },
    errors: {
      validation: {
        title: "Invalid Request",
        description: "Please check your cancellation details and try again",
      },
      network: {
        title: "Connection Error",
        description: "Unable to process cancellation. Please try again",
      },
      unauthorized: {
        title: "Sign In Required",
        description: "Please sign in to cancel your subscription",
      },
      forbidden: {
        title: "Access Denied",
        description: "You don't have permission to cancel this subscription",
      },
      notFound: {
        title: "Subscription Not Found",
        description: "We couldn't find your subscription to cancel",
      },
      server: {
        title: "Cancellation Failed",
        description: "We couldn't cancel your subscription. Please try again",
      },
      unknown: {
        title: "Unexpected Error",
        description: "Something unexpected happened. Please try again",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "You have changes that haven't been saved",
      },
      conflict: {
        title: "Cancellation Conflict",
        description:
          "Your subscription status has changed. Please refresh and try again",
      },
    },
    submit: {
      label: "Cancel Subscription",
      loading: "Canceling...",
    },
    success: {
      title: "Subscription Canceled",
      description: "Your subscription has been canceled successfully",
    },
  },

  // Form fields
  form: {
    fields: {
      planId: {
        label: "Subscription Plan",
        description: "Select your subscription plan",
        placeholder: "Choose plan",
      },
      billingInterval: {
        label: "Billing Interval",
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
        label: "Payment Provider",
        description: "Select your payment provider",
      },
      catalogProductId: {
        label: "Catalog Product",
        description: "Link to a catalog product for this subscription",
      },
      cancelAtPeriodEnd: {
        label: "Cancel at Period End",
        description: "Cancel subscription at the end of current period",
      },
      reason: {
        label: "Why are you canceling?",
        description: "Optional. Pick the closest match.",
        placeholder: "Pick a reason",
      },
      comment: {
        label: "Anything we should fix?",
        description: "Optional. Your words go straight to the team.",
        placeholder: "What would have made you stay?",
      },
    },
  },

  // Response fields
  response: {
    checkoutUrl: "Checkout URL",
    sessionId: "Session ID",
    hasSubscription: "Has Subscription",
    id: "Subscription ID",
    userId: "User ID",
    status: "Subscription Status",
    planId: "Plan ID",
    billingInterval: "Billing Interval",
    currentPeriodStart: "Current Period Start",
    currentPeriodEnd: "Current Period End",
    renewalCharge: "Next charge",
    accountCurrency: "Account currency",
    cancelAtPeriodEnd: "Cancel at Period End",
    cancelAt: "Cancel At",
    canceledAt: "Canceled At",
    endedAt: "Ended At",
    gracePeriodEndsAt: "Grace Period Ends At",
    retryPaymentUrl: "Retry Payment URL",
    cardCountry: "Card Country",
    recentCardAuthFailure: "Recent Card Authentication Failure",
    oneTime: "Paid Once",
    canPayAgain: "Can Pay Again",
    canKeep: "Can Be Kept",
    upiAvailable: "UPI Available",
    checkoutProviders: "Available Payment Methods",
    nowPaymentsAcceptsCards: "Crypto Checkout Takes Cards",
    cardPaymentsBlocked: "Card Payments Blocked",
    cryptoMinUsd: "Crypto Minimum (USD)",
    unpaidCheckout: "Unfinished Checkout",
    trialStart: "Trial Start Date",
    trialEnd: "Trial End Date",
    success: "Operation successful",
    message: "Status message",
    subscriptionId: "Subscription ID",
    stripeCustomerId: "Stripe Customer ID",
    updatedFields: "Updated Fields",
    endsAt: "Ends At",
    createdAt: "Created At",
    updatedAt: "Updated At",
    provider: "Payment Provider",
    providerSubscriptionId: "Provider Subscription ID",
  },

  // Error types
  errors: {
    tierChange: {
      pastDue:
        "Your last renewal is still open. Renew your plan first, then change it.",
      notActive: "Your plan is not active. Start a new plan instead.",
      oneTime: "This plan was paid once. Pick your new plan when it ends.",
      cryptoNotSupported:
        "Crypto plans can't switch mid-period. Pick your new plan when this one ends.",
      paymentRequired:
        "Your bank wants a confirmation for the upgrade. Open the invoice to finish it: {{url}}",
      failed: "Plan change failed: {{error}}",
      upgraded:
        "Upgraded to {{plan}}. {{credits}} extra credits added for this period.",
      changed: "Switched to {{plan}}.",
      downgraded:
        "Switching to {{plan}} at your next renewal. You keep your current credits until then.",
      unchanged: "You are already on this plan.",
      yearlyAtRenewal:
        "Yearly plans change at renewal, so no paid month is lost. Pick your new plan when this year ends, or ask support to move it sooner.",
      cardUnavailable:
        "Card checkout is down right now. Try again later, or ask support to change your plan.",
      checkoutOpened: "Opening checkout for your new plan...",
    },
    validation: {
      title: "Validation Error",
      description: "Invalid subscription parameters",
    },
    network: {
      title: "Network Error",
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
      title: "Not Found",
      description: "Subscription not found",
    },
    not_found: "Subscription not found",
    not_found_description: "The requested subscription could not be found",
    server: {
      title: "Server Error",
      description: "Internal server error occurred",
    },
    serverError: {
      title: "Server Error",
      description: "Internal server error occurred",
    },
    unknown: {
      title: "Unknown Error",
      description: "An unknown error occurred",
    },
    unsavedChanges: {
      title: "Unsaved Changes",
      description: "You have unsaved changes",
    },
    use_checkout_flow: "Please use the checkout flow to purchase subscriptions",
    use_checkout_flow_description:
      "Direct subscription creation is not allowed. Please use the checkout process.",
    conflict: {
      title: "Conflict",
      description: "Data conflict occurred",
    },
    sync_failed: "Failed to sync subscription with database",
    database_error: "Database error occurred: {{error}}",
    create_crashed: "Subscription creation failed",
    cancel_failed: "Failed to cancel subscription: {{error}}",
    user_not_found: "User not found",
    stripe_customer_creation_failed: "Failed to create Stripe customer",
    not_implemented_on_native:
      "{{method}} is not implemented on native platform. Please use the web version for this operation.",
    no_provider_id: "No payment provider ID found",
  },

  sync: {
    failed: "Failed to synchronize subscription: {{error}}",
    stripe_error: "Stripe synchronization error: {{error}}",
    success: "Subscription synchronized successfully",
  },

  // Cancel operation
  cancel: {
    success: "Subscription canceled successfully",
  },

  // Success types
  success: {
    title: "Success",
    description: "Operation completed successfully",
  },

  // Status translations
  status: {
    incomplete: "Incomplete",
    incomplete_expired: "Incomplete Expired",
    trialing: "Trialing",
    active: "Active",
    pastDue: "Past Due",
    canceled: "Canceled",
    unpaid: "Unpaid",
    paused: "Paused",
  },

  // Email translations
  payOnce: {
    picked: "{{plan}}: {{credits}} credits for {{days}} days",
    credits: "{{credits}} credits for {{days}} days",
    note: "With UPI you pay once for {{days}} days and it doesn't renew by itself. A card renews every month.",
    status: "Paid once, runs until {{date}}. It doesn't renew by itself.",
    payAgain: "Pay for the next {{days}} days",
    payAgainHint:
      "The new {{days}} days start on {{date}}, so you lose nothing.",
    nothingToCancel:
      "This plan was paid once and ends by itself. There is nothing to cancel.",
  },
  email: {
    success: {
      headline: "You're in. Uncensored, no lectures.",
      subject: "Your {{appName}} subscription is active",
      previewText:
        "{{privateName}}, you're live. {{subscriptionCredits}} credits/month, {{modelCount}} chat models, zero restrictions.",
      activeBadge: "Active",
      greeting: "Hey {{privateName}},",
      intro:
        "Your {{appName}} subscription is active. All {{modelCount}} chat models are yours from now on.",
      models: {
        title: "{{modelCount}} chat models in three categories",
        sample: "A selection of the available models:",
        mainstream: "Mainstream",
        mainstreamHint: "AI models from well-known providers.",
        open: "Open Source",
        openHint: "AI models with publicly available weights.",
        uncensored: "Uncensored",
        uncensoredHint: "AI models with fewer content restrictions.",
      },
      included: {
        title: "Your subscription includes:",
        credits: "{{subscriptionCredits}} credits per month (auto-renewed)",
        creditsOnce: "{{subscriptionCredits}} credits, ready to use now",
        ends: "Paid once, runs until {{date}}. It doesn't renew by itself",
        nolimits: "No daily limits. Spend your credits whenever you want",
        uncensored:
          "Access to uncensored AI models for controversial questions, critical debates and taboo topics",
        cancel: "Cancel anytime in your account settings",
      },
      cta: "Start Chatting Now",
      packs: {
        title: "Extra credits, available any time",
        description:
          "If you need extra credits, you can buy {{packCredits}} credits for {{packPrice}} at any time. They add to your monthly balance and never expire.",
      },
      manageOnce: "See your plan anytime in",
      manage: "Manage or cancel your subscription anytime in",
      manageLink: "your account settings",
      signoff: "Happy chatting,\nThe {{appName}} Team",
    },
  },

  // Email template metadata (for preview registry)
  emailTemplates: {
    success: {
      name: "Subscription Success Email",
      description: "Confirmation email sent when user activates a subscription",
      category: "subscription",
      preview: {
        privateName: {
          label: "User Name",
          description: "The user's display name",
        },
        userId: {
          label: "User ID",
          description: "The user's unique identifier",
        },
        leadId: {
          label: "Lead ID",
          description: "The associated lead identifier",
        },
        planName: {
          label: "Plan Name",
          description: "The subscription plan name",
        },
      },
    },
  },

  // Widget-specific keys (cancel confirmation dialog, etc.)
  widget: {
    renewal: {
      label: "Auto-renew",
      turnOff: "Turn off auto-renew",
      title: "Turn off auto-renew?",
      description:
        "You’ll keep access until the end of your current billing period. Your subscription won’t renew.",
      keep: "Keep auto-renew on",
    },
    back: "Back",
    confirm: {
      title: "Cancel your subscription?",
      description:
        "This ends your access at the end of the billing period. There's no undo.",
      cancel: "Keep subscription",
      proceed: "Yes, cancel it",
    },
  },

  // Widget display keys
  title: "Your Subscription",
  description: "Manage your subscription and billing",
  notAvailable: "N/A",
  canceledOn: "Canceled On",
  endedOn: "Ended On",
  billingInterval: "Billing Interval",
  currentPeriodStart: "Current Period Start",
  endsOn: "Ends On",
  nextBillingDate: "Next Billing Date",
  cancellation: {
    title: "Subscription Cancellation Scheduled",
    description:
      "Your subscription will be canceled on {{date}}. You will continue to have access until then.",
    keep: {
      button: "Keep {{plan}}",
      note: "Keep it and you pay nothing today. It then renews on {{date}}.",
      notePrice:
        "Keep it and you pay nothing today, then {{price}} on {{date}}.",
      failed:
        "That didn’t work. {{plan}} still ends on the date shown. Try again.",
    },
  },
  canceled: {
    title: "Subscription Ended",
    description:
      "Your subscription has ended. Renew to regain access to all features.",
  },
  pastDue: {
    renewalPaused: "Your card plan didn’t renew",
    title: "Your last payment didn't go through",
    description:
      "Your plan stays active until {{date}}. You can top up with a credit pack until then.",
    reason: "Often the bank held it back for your approval (3D Secure or OTP).",
    indiaMandate:
      "Your card is from India: Indian banks only allow recurring card charges with an approved e-mandate, and charges over ₹15,000 need your OTP every time. Watch for your bank's SMS or app notice before each renewal.",
    retry: "Approve or retry payment",
    buyPack: "Top up with a credit pack",
    payCrypto: "Pay with crypto",
  },
  checkoutTip: {
    title: "Card asked for a code?",
    body: "Approve the OTP or 3D Secure check in your bank app or SMS, and keep the payment tab open until it confirms.",
    india:
      "Indian cards: international online payments are often switched off by default. Turn them on in your bank app (card controls), then try again.",
    other: "Still failing? Try another card or pay with crypto.",
  },
  planUnknown: {
    title: "Your plan can't be loaded right now",
    body: "Your plan hasn't changed. Buying is paused until we can read it.",
    retry: "Try again",
  },
  noSubscription: {
    title: "No active plan",
    description:
      "A plan adds monthly credits for every model. Credits you already have stay until they expire.",
    cta: "View Plans",
  },
  manage: {
    nowpayments: {
      info: "Please contact support to manage your NowPayments subscription.",
      button: "Manage Subscription",
    },
    stripe: {
      button: "Manage Subscription",
    },
    whop: {
      button: "Payment method & invoices",
    },
    portal: {
      error: "Failed to open customer portal. Please try again.",
    },
  },

  // Enum translations
  enums: {
    plan: {
      subscription: "Starter",
      plus: "Plus",
      pro: "Pro",
      ultra: "Ultra",
    },
    status: {
      incomplete: "Incomplete",
      incompleteExpired: "Incomplete Expired",
      trialing: "Trialing",
      active: "Active",
      pastDue: "Past Due",
      canceled: "Canceled",
      unpaid: "Unpaid",
      paused: "Paused",
      canceling: "Canceling",
    },
    billing: {
      monthly: "Monthly",
      yearly: "Yearly",
    },
    cancellation: {
      tooExpensive: "Too Expensive",
      missingFeatures: "Missing Features",
      switchingService: "Switching Service",
      unused: "Not Using It Enough",
      customerService: "Customer Service",
      tooComplex: "Too Complicated",
      lowQuality: "Quality Not Good Enough",
      technicalIssues: "Technical Issues",
      badExperience: "Bad Experience",
      other: "Other",
    },
    cancellationTrigger: {
      customerRequest: "Customer Request",
      paymentFailed: "Payment Failed",
      paymentDisputed: "Payment Disputed",
      retentionPolicy: "Automatic Cancellation",
      issuerAlertRefund: "Refunded after card issuer dispute alert",
      protectiveRefund: "Protective refund (card fraud protection)",
    },
    cancellationSource: {
      provider: "Payment Provider",
      inApp: "In App",
      admin: "Admin",
      system: "System",
    },
    paymentProvider: {
      nowpayments: "NowPayments",
      stripe: "Stripe",
      whop: "Whop",
    },
  },

  // Buy / pricing page translations
  quickCheckout: {
    pack: {
      title: "{{credits}} credits",
      note: "One-time top-up. Never expire.",
      aria: "Buy {{credits}} credits for {{price}}, one-time",
    },
    plan: {
      title: "{{credits}} credits / month",
      note: "{{plan}}. Cancel anytime.",
      perMonth: "/mo",
      aria: "Start {{plan}}: {{credits}} credits every month for {{price}}",
    },
    upgrade: {
      title: "Upgrade to {{plan}}",
      note: "{{credits}} credits / month",
      aria: "Upgrade to {{plan}}: {{credits}} credits every month for {{price}}",
      confirm:
        "You pay the difference for the rest of this period now. The extra credits land right away.",
      confirmButton: "Upgrade now",
      confirmCheckout:
        "Card checkout opens for the new plan. It starts today with its full credits, and the credits you have stay.",
      cancel: "Cancel",
      working: "Upgrading...",
    },
    opening: "Opening checkout...",
    secure: "Card or crypto.",
    secureCard: "Pay by card, checkout in seconds.",
    allPlans: "All plans and crypto",
    moreOptions: "Crypto and more options",
    error: "Checkout didn't open. Try again.",
  },
  tiers: {
    timing: {
      cancelBeforeInterval:
        "Cancel your scheduled change on your current plan before changing how often you pay.",
      nextAfterCheckout:
        "If you pay today, your next renewal is expected on {{date}} for {{price}}. Checkout confirms the final terms.",
      replacesSchedule:
        "Opening checkout cancels the existing scheduled change.",
      checking: "Checking the renewal price…",
      laterUpgrade: "Upgrade on {{date}}",
      heading: "When should your plan change?",
      downgradeHeading:
        "Your new plan starts when your current billing period ends.",
      now: "Upgrade now",
      nowBody:
        "Pay {{price}} today. A new billing period starts today with {{credits}} credits. You give up the unused days of your current plan. Credits you already have keep their expiry dates.",
      later: "Change on {{date}}",
      laterBody:
        "Pay nothing today. Pay {{price}} on {{date}} and get {{credits}} credits. Until then, keep your current plan and credits.",
      planned: "Changes to {{plan}} on {{date}} · {{price}}",
      nowInstead: "Upgrade now instead",
      cancel: "Cancel the change",
      canceled: "Your planned change was canceled.",
      unavailable: "This change at renewal is currently unavailable.",
      notPossible:
        "This plan can’t change by itself. Cancel it: you keep it until the last day you paid for. Then pick the new plan here. Until then you pay nothing.",
      cancelFailed:
        "That didn’t work just now. Your change is still planned. Try again in a moment.",
      keepCurrent: "Keep my current plan",
    },
    examples: {
      heading: "What {{credits}} credits a month buy",
      subheading: "Messages per month with a few popular models.",
      perMessage: "about {{credits}} credits per message",
      messages: "about {{amount}} messages",
      note: "Measured on our members' real chats. Long chats cost more, short questions less.",
    },
    faq: {
      heading: "Questions before you pay",
      credit: {
        question: "What is a credit worth?",
        answer:
          "One credit is {{unitPrice}}. Light models cost less than a credit per message, frontier models more. The examples above use the real model prices.",
      },
      unused: {
        question: "What happens to unused credits?",
        answer:
          "Plan credits cover your billing month and refill at renewal. Credit packs never expire.",
      },
      cancel: {
        question: "Can I cancel?",
        answer:
          "Yes, anytime, right here. You keep your plan and its credits until the period you paid for ends.",
      },
      free: {
        question: "What stays free?",
        answer:
          "Guests can use up to {{freeCreditsGuest}} free credits per month. Up to {{freeCreditsSignedIn}} free credits per month for a verified account, or up to {{freeCreditsMax}} with the newsletter bonus.",
      },
      api: {
        question: "Does a plan unlock the API?",
        answer:
          "Yes. Any plan or credit pack unlocks API keys for OpenAI and Anthropic compatible clients. Free credits don’t.",
      },
      pay: {
        question: "How can I pay?",
        answer: "Card through Whop, or crypto through NOWPayments.",
      },
      more: "More answers in the help center",
    },
    heading: "Pick your plan",
    subheading:
      "Fresh credits every month for all {{modelCount}} models. Cancel anytime.",
    changeHeading: "Change plan",
    changeSubheading: "You're on {{plan}}: {{credits}} credits a month.",
    recommended: "Recommended",
    current: "Your plan",
    perMonth: "/ month",
    perYear: "/ year",
    creditsPerMonth: "credits / month",
    picked: "{{plan}}: {{credits}} credits every month",
    pickedNote:
      "All {{modelCount}} models. Credits renew every month. Cancel anytime.",
    cta: {
      start: "Get {{plan}}",
      upgrade: "Upgrade to {{plan}}",
      downgrade: "Switch to {{plan}} at renewal",
      intervalYearly: "Switch to {{plan}} yearly",
      intervalMonthly: "Switch to {{plan}} monthly",
      current: "Your current plan",
    },
    signInHint: "Create a free account to start a plan.",
    cryptoHint:
      "Paying in crypto? Plus, Pro and Ultra take it monthly or yearly, Starter yearly.",
    confirm: {
      upgradeTitle: "Upgrade to {{plan}}?",
      upgradeBody:
        "You pay the difference for the rest of this period now, and the extra credits land right away. From your next renewal: {{price}} a month for {{credits}} credits.",
      upgradeButton: "Pay and upgrade",
      downgradeAt: "Downgrade on {{date}}",
      downgradeAtBody:
        "You keep your current plan and credits until {{date}}. There’s no charge today. From that date you pay {{price}} {{period}} and receive {{credits}} credits a month instead of {{previousCredits}}. You keep access to the same features.",
      downgradeTitle: "Switch to {{plan}}?",
      downgradeBody:
        "Starts at your next renewal on {{date}}. Until then you keep your current plan and credits. After that: {{price}} a month for {{credits}} credits.",
      downgradeButton: "Switch at renewal",
      intervalTitle: "Change billing?",
      intervalBody:
        "Your billing period restarts today and Stripe settles the prorated difference. New plan: {{plan}}, {{price}}{{period}}, {{credits}} credits a month.",
      intervalButton: "Switch billing",
      checkoutNowBody:
        "You pay {{price}} {{period}} at card checkout. {{plan}} starts today with {{credits}} credits a month. Your existing credits keep their expiry dates and your old plan stops renewing.",
      checkoutLaterBody:
        "You pay {{price}} {{period}} at card checkout today. {{plan}} starts on {{date}}, when your current paid period ends. You keep your current plan and credits until then.",
      checkoutButton: "Continue to checkout",
      cancel: "Not now",
      working: "Switching...",
    },
    packsLocked: {
      title: "Credit packs: {{price}} for {{credits}} credits",
      body: "Packs top up an active plan. Start a plan, then add packs whenever you run low. They never expire.",
    },
    topUp: {
      heading: "Top up",
      subheading:
        "Running low before renewal? Packs stack on your plan and never expire.",
    },
  },
  buy: {
    provider: {
      stripe: "Card, PayPal & wallets",
      stripeDescription: "Card, PayPal, Apple Pay, Google Pay via Stripe",
      nowpayments: "Crypto (NowPayments)",
      nowpaymentsDescription: "Pay with Bitcoin, Ethereum, and more",
      cryptoAmountTooLow:
        "This amount is below the crypto minimum. Pick yearly billing or a bigger plan.",
    },
    login: "Sign In",
    signup: "Sign Up Free",
  },

  // Page metadata
  meta: {
    subscription: {
      title: "Subscription",
      description: "Manage your subscription and billing",
    },
    buyCredits: {
      title: "Buy Credits",
      description: "Purchase additional credits for your account",
    },
    history: {
      title: "Billing History",
      description: "View your billing and transaction history",
    },
    overview: {
      title: "Subscription Overview",
      description: "View your subscription status and details",
    },
  },
};
