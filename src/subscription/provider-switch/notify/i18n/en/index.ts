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
    subject: "Important about your {{planName}} plan: switch payment provider",
    subjectPastDue:
      "Important about your {{planName}} plan: renewal failed, switch payment provider",
    subjectNoDate:
      "Important about your {{planName}} plan: switch payment provider",
    previewText:
      "Your {{planName}} plan stays if you switch payment provider. Your credits stay on your account.",
    previewTextPastDue:
      "Pay once with the new provider and your {{planName}} plan is back right away.",
    headline: "Switch payment provider and keep your plan",
    greeting: "Hi {{privateName}},",
    intro:
      "Our card payment provider no longer processes payments for {{appName}}. To keep your {{planName}} plan, switch to the new payment provider by {{deadline}}. Your paid time runs as normal until then. Without the switch, your plan ends on {{deadline}}. Your credits stay on your account.",
    introPastDue:
      "Our card payment provider no longer processes payments for {{appName}}, so your last renewal failed. Switch payment provider now to keep your {{planName}} plan. Otherwise it ends.",
    introNoDate:
      "Our card payment provider no longer processes payments for {{appName}}. Switch to the new payment provider to keep your {{planName}} plan. Without the switch, it ends with the time you paid for. Your credits stay on your account.",
    carry:
      "Switching adds one more month of your plan for {{amount}}, charged when you confirm the payment. It is added after the time you already paid for, so your plan runs until {{newEnd}}. You never pay twice for the same period.",
    carryYear:
      "Switching adds one more year of your plan for {{amount}}, charged when you confirm the payment. It is added after the time you already paid for, so your plan runs until {{newEnd}}. You never pay twice for the same period.",
    carryNoDate:
      "Switching adds one more month of your plan for {{amount}}, charged when you confirm the payment. It is added after the time you already paid for. You never pay twice for the same period.",
    carryNoDateYear:
      "Switching adds one more year of your plan for {{amount}}, charged when you confirm the payment. It is added after the time you already paid for. You never pay twice for the same period.",
    carryPastDue:
      "Switching charges {{amount}} for one month, and your plan runs a full month from that day.",
    carryPastDueYear:
      "Switching charges {{amount}} for one year, and your plan runs a full year from that day.",
    cta: "Switch payment provider and keep my plan",
    methods: "You can choose between card and crypto.",
    reassurance:
      "Same plan, same price. The days you already paid for carry over in full. Your credits stay on your account.",
    reassurancePastDue:
      "Same plan, same price. This month's credits are added as soon as the payment is confirmed.",
    help: "Questions? Just reply to this email. Our support team will help you personally.",
    signoff:
      "We are sorry for the extra effort and thank you for your understanding.\nThe {{appName}} team",
  },
};
