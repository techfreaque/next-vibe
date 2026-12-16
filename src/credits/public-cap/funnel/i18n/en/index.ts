export const translations = {
  tags: {
    credits: "credits",
    freeTier: "free tier",
  },
  get: {
    title: "Free-tier prompt",
    titleShort: "Free-tier prompt",
    description:
      "Your free-tier state right now: this hour's stage, your tier, its daily limit and the next step that adds credits.",
    stage: "Stage this hour",
    nextSlotAt: "Next hourly slot",
    tier: "Your free tier",
    prompt: "Next step",
    promptReason: "Why now",
    freeAllowance: "Free credits per month",
    freeLeft: "Free credits left",
    dailyLimit: "Daily limit at busy hours",
    nextDailyLimit: "Daily limit with the next step",
    notifyAvailable: "Email when capacity is back",
    success: {
      title: "Free-tier state loaded",
      description: "Your free-tier state is up to date.",
    },
  },
  post: {
    title: "Free-tier prompt event",
    titleShort: "Prompt event",
    description:
      "Records that a free-tier prompt was shown, used or closed, or books an email for when the next hourly slot opens.",
    metric: {
      label: "Event",
      description: "shown, clicked, dismissed or notify",
    },
    stage: {
      label: "Stage",
      description: "The hourly stage the prompt was shown in",
    },
    prompt: {
      label: "Prompt",
      description: "signup, newsletter, plan or slotFull",
    },
    clientEventId: "Event ID",
    recorded: "Recorded",
    notifyAt: "Email goes out at",
    success: {
      title: "Recorded",
      description: "The event was recorded.",
    },
  },
  errors: {
    notifyUnavailable:
      "Email alerts need an account with an address we can deliver to.",
    validation: {
      title: "Invalid request",
      description: "Check the event, stage and prompt values.",
    },
    network: {
      title: "Network error",
      description: "The connection dropped. Try again.",
    },
    unauthorized: {
      title: "Not signed in",
      description: "Sign in to use this.",
    },
    forbidden: {
      title: "Not allowed",
      description: "Your account cannot use this.",
    },
    notFound: {
      title: "Not found",
      description: "Nothing found for this request.",
    },
    server: {
      title: "Server error",
      description:
        "Could not load or save your free-tier state. Try again shortly.",
    },
  },
  prompt: {
    dismiss: "Close",
    used: "You've used {{used}} of your {{allowance}} free credits this month.",
    busy: "Busy hour on the free tier.",
    signup: {
      title: "Sign up free: +{{bonus}} credits monthly, chats saved",
      benefit:
        "An account adds {{bonus}} credits every month and keeps your chats on every device.",
      limited:
        "Busy hour: guests can use {{limit}} free credits a day. With a free account it's {{next}}.",
      cta: "Sign up free",
    },
    newsletter: {
      title: "Confirm the newsletter: +{{bonus}} credits monthly",
      benefit:
        "The newsletter adds {{bonus}} credits to your account every month.",
      limited:
        "Busy hour: accounts can use {{limit}} free credits a day. With the newsletter it's {{next}}.",
      consent:
        "Subscribes {{email}}. One click in the mail confirms it, one click unsubscribes.",
      cta: "Get +{{bonus}} credits",
      claiming: "Subscribing...",
      pending: "Almost there: click the link we sent to {{email}}.",
    },
    plan: {
      title: "Starter: {{credits}} credits a month for {{price}}",
      benefit: "Paid credits never wait for free-tier limits.",
      limited:
        "Busy hour: free use is capped at {{limit}} credits a day. Paid credits are not.",
      cta: "Get Starter",
    },
  },
  widget: {
    stage: {
      normal: "Normal",
      prompt: "Busy",
      limited: "Daily limits on",
      slotFull: "This hour is full",
      exhausted: "Today is used up",
    },
    tier: {
      guest: "Guest",
      account: "Account",
      accountNewsletter: "Account + newsletter",
    },
    nextSlot: "Next slot {{time}}",
    none: "Nothing to add right now.",
  },
};
