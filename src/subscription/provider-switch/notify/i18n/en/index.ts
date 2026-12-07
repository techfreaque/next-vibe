export const translations = {
  category: "Payments",
  tag: "Plan move notice",

  post: {
    title: "Plan Move Notice",
    titleShort: "Plan Move Notice",
    description:
      "One-time mail to every card subscriber: move the plan to the new payment provider. Dry run lists recipients and renders a preview. A real run sends each user once and refuses until the new provider is live.",
    container: {
      title: "Plan move notice",
      description:
        "Card subscribers (active, trial, past due, ending at period end) who have not been mailed yet",
    },
    fields: {
      dryRun: {
        label: "Dry run",
        description: "List recipients and render a preview. Sends nothing.",
      },
      reminder: {
        label: "Renewal reminder",
        description:
          "Follow up within 72 hours of renewal or during payment grace.",
      },
      batchSize: {
        label: "Batch size",
        description:
          "Most mails this run sends (also capped by the hourly budget)",
      },
      hourlyCap: {
        label: "Hourly cap",
        description:
          "Most platform mails per hour, all mail included (mailbox limit is 500)",
      },
      previewLocale: {
        label: "Preview locale",
        description: "Render the mail in this locale",
      },
      testRecipient: {
        label: "Test recipient",
        description:
          "Send the real mail to this address only. Ignores the live check and marks nobody as mailed.",
      },
    },
    response: {
      providerLive: "New provider live",
      targetProvider: "New provider",
      totalRecipients: "Card subscribers",
      alreadyNotified: "Already mailed",
      pending: "Still to mail",
      planNotSupported: "Plan not sold by new provider (skipped)",
      hourlyBudget: "Hourly budget left",
      sent: "Sent",
      failed: "Failed",
      byLocale: "By locale",
      locale: "Locale",
      count: "Count",
      recipients: "Recipients this run",
      userId: "User",
      email: "Email",
      status: "Status",
      deadline: "Deadline",
      testSentTo: "Test sent to",
      previewSubject: "Preview subject",
      previewHtml: "Preview HTML",
    },
    widget: {
      dryRunBadge: "Dry run",
      liveBadge: "Live run",
      notLive: "New provider not live yet. A real run is refused.",
      run: "Run",
      noRecipients: "Nobody left to mail.",
    },
    errors: {
      reminderDisabled:
        "Enable SUBSCRIPTION_SWITCH_REMINDER_EMAIL_ENABLED after reviewing the test email.",
      notLive: {
        title: "New provider not live",
        description:
          "Set SUBSCRIPTION_SWITCH_PROVIDER and SUBSCRIPTION_SWITCH_ENABLED=true and make sure the provider takes payments before sending.",
      },
      validation: {
        title: "Invalid request",
        description: "Check the fields and try again.",
      },
      unauthorized: {
        title: "Sign in required",
        description: "Admins only.",
      },
      forbidden: {
        title: "Not allowed",
        description: "Admins only.",
      },
      server: {
        title: "Run failed",
        description: "The notice run failed. Check the logs.",
      },
      unknown: {
        title: "Unexpected error",
        description: "Something unexpected happened.",
      },
    },
    success: {
      title: "Notice run done",
      description: "See the counts below.",
    },
  },

  emailTemplate: {
    name: "Plan move notice",
    description:
      "One-time mail asking card subscribers to move their plan to the new payment provider",
    category: "Subscriptions",
    preview: {
      privateName: {
        label: "Name",
        description: "First name of the subscriber",
      },
      planName: {
        label: "Plan",
        description: "Plan name",
      },
      deadline: {
        label: "Deadline",
        description: "Last day of the paid period",
      },
    },
  },

  email: {
    subject: "Action needed: move your {{appName}} plan by {{deadline}}",
    subjectPastDue:
      "Action needed: your {{appName}} renewal failed. Move your plan now",
    subjectNoDate: "Action needed: move your {{appName}} plan to keep it",
    previewText:
      "Card payments stopped. One click moves your {{planName}} plan. Your credits stay.",
    headline: "Card payments stopped. Move your plan to keep it.",
    greeting: "Hi {{privateName}},",
    intro:
      "Our card processor stopped taking payments for us, so move your {{planName}} plan with one click before {{deadline}}. If you don't, the plan ends on {{deadline}} and your credits stay on your account.",
    introPastDue:
      "Our card processor stopped taking payments for us, so your last renewal failed. Move your {{planName}} plan with one click now, or it ends and only your credits stay on your account.",
    introNoDate:
      "Our card processor stopped taking payments for us, so move your {{planName}} plan with one click to keep it. If you don't, the plan ends with the time you paid for and your credits stay on your account.",
    carry:
      "Moving charges one full month now, even if you just paid. Nothing is lost: that month is added after your current one ends, so your plan runs until {{newEnd}}.",
    carryYear:
      "Moving charges one full year now, even if you just paid. Nothing is lost: that year is added after your current one ends, so your plan runs until {{newEnd}}.",
    carryNoDate:
      "Moving charges one full month now, even if you just paid. Nothing is lost: that month is added after your current one ends.",
    carryNoDateYear:
      "Moving charges one full year now, even if you just paid. Nothing is lost: that year is added after your current one ends.",
    carryPastDue:
      "Moving charges one month now, and your plan runs a full month from that day.",
    carryPastDueYear:
      "Moving charges one year now, and your plan runs a full year from that day.",
    cta: "Move my plan",
    methods: "Card or crypto: you pick at the next step.",
    reassurance:
      "Same plan, same price. The days you already paid for carry over. You are never charged twice, and every credit on your account is safe.",
    stance: "They don't like an AI that answers freely. We do. So do you.",
    help: "Questions? Reply to this mail. A human reads every one.",
    signoff: "Thanks for standing with us,\nThe {{appName}} team",
  },
};
