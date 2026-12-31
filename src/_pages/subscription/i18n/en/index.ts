export const translations = {
  plansPage: {
    other: "Other payment methods",
    benefits:
      "Get more credits each month, buy packs that never expire and use the API. Spend the same balance on chat, including uncensored models, images, video and voice where available.",
    renews: "Renews on {{date}} for {{price}}.",
    renewsOn: "Renews on {{date}}.",
    ends: "Ends on {{date}}. Nothing more will be charged.",
    chatBack: "Back to your chat",
    chatUnsent: "What you wrote is still there. You only have to send it.",
  },
  buyHeading: "Plans and credit packs",
  subscription: {
    title: "Credits & Subscription",
    description: "Manage your credits and monthly subscription",
    billingInterval: "Billing Interval",
    currentPeriodStart: "Current Period Start",
    nextBillingDate: "Next Billing Date",
    endsOn: "Subscription Ends On",
    canceledOn: "Canceled On",
    endedOn: "Ended On",
    cancellation: {
      title: "Subscription Scheduled for Cancellation",
      description:
        "Your subscription will end on {{date}}. You will retain access until then.",
    },
    canceled: {
      title: "Subscription Canceled",
    },
    manage: {
      stripe: {
        button: "Manage Subscription",
      },
      nowpayments: {
        button: "View Subscription Details",
        info: "Your subscription is managed via email. Please check your inbox for payment links and subscription details from NOWPayments.",
      },
      portal: {
        error: "Couldn't open the billing portal. Try again.",
      },
    },
    overview: {
      howItWorks: {
        title: "How credits work",
        description:
          "Use one credit balance for every model. Start with free credits or choose a paid plan.",
        expiring: {
          title: "Monthly plans",
          description:
            "Plans from {{minPrice}} to {{maxPrice}} a month, up to {{maxCredits}} credits. All {{modelCount}} models.",
        },
        permanent: {
          title: "Credit packs",
          description:
            "Only accounts with an active subscription can buy packs. Each pack costs {{packPrice}} and adds {{packCredits}} credits that never expire.",
        },
        free: {
          title: "Free credits",
          description:
            "Guests can use up to {{guest}} free credits per month. Up to {{signedIn}} free credits per month for a verified account, or up to {{max}} with the newsletter bonus. Free credits alone do not include API keys or credit packs.",
        },
      },
      plans: {
        title: "Subscription plans",
        chooseLink: "Compare and buy plans",
        perMonth: "{{price}} / month",
        creditsPerMonth: "{{credits}} credits / month",
        perYear: "Annual billing: {{price}} per year",
      },
      costs: {
        title: "What things cost",
        features: {
          title: "Features",
          braveSearchLabel: "Brave Search (per search)",
          mojeekSearchLabel: "Mojeek Search (per search)",
          yepSearchLabel: "Yep Search (per search)",
          kagiSearchLabel: "Kagi Search (per search)",
          fetchUrlLabel: "Get Website as Text (per fetch)",
        },
      },
    },
    tabs: {
      overview: "Overview",
      buy: "Buy Credits",
      history: "History",
      plans: "Plans",
    },
    purchaseSuccess: {
      planHeadline: "Your plan is active",
      packHeadline: "Your credits are here",
      plan: "Plan",
      credits: "Credits",
      creditsMonthly: "{{credits}} credits every month",
      creditsAdded: "In your balance",
      creditsPending: "Arriving in a few seconds",
      renewsOn: "Renews on",
      activeUntil: "Active until",
      balance: "Your balance",
      reminder: "We email you {{days}} days before each renewal.",
      startChatting: "Start chatting",
      manage: "Manage subscription",
    },
    payment: {
      success: {
        title: "Payment Successful",
        subscription:
          "Your subscription has been activated successfully! Your credits will be available shortly.",
        credits:
          "Your credit pack purchase was successful! Your credits will be available shortly.",
      },
    },
  },
  meta: {
    category: "Pricing",
    imageAlt: "{{appName}} pricing: credits for every AI model",
    keywords:
      "AI chat pricing, uncensored AI pricing, pay per message AI, AI credits, {{appName}}",
    overview: {
      title: "Uncensored AI Subscription & Pricing | {{appName}}",
      heading: "Uncensored AI Subscription & Pricing",
      description:
        "Up to {{freeCredits}} free credits a month, no card needed. Plans from {{subPrice}} ({{subCredits}} to {{maxCredits}} credits) for {{modelCount}} uncensored and top AI models.",
    },
    buyCredits: {
      title: "Plans and credit packs | {{appName}}",
      description:
        "Plans start at {{subPrice}} for {{subCredits}} monthly credits. An active subscription is required to buy credit packs.",
    },
    prices: {
      title: "AI Model Prices in Credits | {{appName}}",
      description:
        "What each of {{modelCount}} AI models costs in credits: chat, pictures, video, music and voice. {{subCredits}} credits a month from {{subPrice}}.",
    },
    history: {
      title: "Credit history | {{appName}}",
      description:
        "Every credit in and out: purchases, monthly grants, referral earnings and what each chat cost.",
    },
  },
};
