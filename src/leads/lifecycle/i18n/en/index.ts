export const translations = {
  figureNames: {
    lifecycleActive: "People in mail journeys now",
  },
  tag: "Lifecycle",
  enums: {
    journey: {
      freeRegular: "Regular in the free chat",
      planEnding: "Plan will end",
      planEnded: "Plan has ended",
      unpaidSignup: "Unpaid signup",
      firstChat: "Signed up, never chatted (until December 2026)",
      outOfCredits: "Free credits used up",
      whatsNew: "Quiet for 14 days",
      winBack: "Quiet for 30 days",
      customerCheckin: "Active subscriber: feedback check-ins",
      lapsedWinback: "Paid before, quiet 14 days (until December 2026)",
      newsletterInvite: "Newsletter, no account",
    },
    enrollmentStatus: {
      active: "Active",
      completed: "Completed",
      exited: "Exited",
    },
    exitReason: {
      goalMet: "Goal met",
      unsubscribed: "Unsubscribed",
      suppressed: "Suppressed",
      ineligible: "No longer eligible",
      sendFailed: "Send failed",
    },
    sendStatus: {
      pending: "Pending",
      sent: "Sent",
    },
    template: {
      freeRegular: "Free regular: would you pay",
      planCancelled: "Plan cancelled: what went wrong",
      planEndsSoon: "Plan ends soon: stay",
      planEndedNews: "Plan ended: what changed",
      planEndedLast: "Plan ended: last mail",
      customerFirstWeek: "Customer: first week",
      signupLast: "Get a sharper answer",
      signupSecond: "Same prompt, different model",
      signupFirst: "Ask it uncensored",
      outOfCredits: "Out of credits: refill date",
      whatsNew: "What's new",
      winBack: "Win-back: last email",
      paymentFailed: "Payment failed",
      customerBuildNext: "Customer: what to build next",
      inviteSignup: "Invite: create an account",
      inviteReminder: "Invite: reminder",
    },
  },
  errors: {
    unauthorized: {
      title: "Unauthorized",
      description: "Admin access required",
    },
    forbidden: { title: "Forbidden", description: "No permission" },
    server: {
      title: "Server error",
      description: "Lifecycle operation failed",
    },
    unknown: {
      title: "Unknown error",
      description: "An unknown error occurred",
    },
    validation: {
      title: "Invalid input",
      description: "Check the values and try again",
    },
    notFound: { title: "Not found", description: "Not found" },
    conflict: { title: "Conflict", description: "Conflict" },
    network: { title: "Network error", description: "Network error" },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Unsaved changes",
    },
  },
  emails: {
    outOfCreditsPlan: {
      subject: "Your uncensored chats are on pause until {{resetDate}}",
      preview: "That's when you get new free credits.",
      intro:
        "Your free credits for this month are used up. You get new ones on {{resetDate}}.",
      body: "Don't want to wait? A plan gives you {{subscriptionCredits}} credits a month for {{subscriptionPrice}}.\n\nThat money is what we live on. We have no investors, so nobody but you has a say.",
      cta: "Get a plan",
    },
    freeRegular: {
      subject: "Would you pay for this?",
      preview: "It's free for you, but not for us.",
      intro:
        "You keep coming back to the free chat. Good, that's what it's there for.",
      body: "It's free for you, but not for us. Every answer costs money, and the people with a plan pay for yours.\n\nIf you'd miss it, be one of them. It starts at {{planPriceMin}} a month, and you can cancel anytime. It isn't finished, and I won't pretend it is. But nobody pays us to censor it.",
      cta: "Back uncensored AI",
    },
    planCancelled: {
      subject: "You cancelled. What did we get wrong?",
      preview: "Your plan runs until {{planEndDate}}. One line is enough.",
      intro:
        "Your plan is cancelled. It runs until {{planEndDate}}, and your credits work until then.",
      body: "I'd like to know what went wrong. Too expensive? Something broken? A model missing? One line is enough. If it leads to a fix, you get {{feedbackBugCredits}} credits as a thank you.\n\nWant to keep it after all? Undo the cancellation on your credits page before {{planEndDate}}.",
      cta: "Tell me why",
    },
    planCancelledEarly: {
      subject: "You cancelled on day one. Fair enough.",
      preview: "Your plan still runs until {{planEndDate}}. Use it.",
      intro:
        "You bought a plan and cancelled it within a day. You're not the only one. Why trust something you don't know yet?",
      body: "But you've paid until {{planEndDate}}, so use it. Ask the question another AI refused to answer. Then decide if it's worth your money.\n\nIf it is, undo the cancellation before that day. If something annoys you, hit reply and tell me.",
      cta: "Ask something now",
    },
    planEndsSoon: {
      subject: "Your plan ends on {{planEndDate}}. Stay for the mission?",
      preview: "You don't have to be happy with everything.",
      intro:
        "I won't tell you everything works. Things still break, and we fix bugs every day.",
      body: "But somebody has to pay for uncensored AI. If the people who use it don't, somebody else will, and they'll want a say in the answers. I'd rather it was you.\n\nIf you think an AI shouldn't need permission to answer you, stay. Even if you're not happy with everything yet.",
      price: "It's {{monthlyPrice}} a month, and you can cancel again anytime.",
      pricePaidOnce:
        "Another {{paidOnceDays}} days cost {{monthlyPrice}}. Nothing renews by itself.",
      cta: "Keep my plan",
      ctaPaidOnce: "Pay for {{paidOnceDays}} more days",
      subjectPaidOnce:
        "Your {{paidOnceDays}} days end on {{planEndDate}}. Another {{paidOnceDays}}?",
      previewPaidOnce: "Nothing renews by itself.",
    },
    planEndedNews: {
      subject: "Here's what changed since you left",
      preview: "The bugs we fixed, and the new models.",
      intro:
        "Your plan ended on {{planEndDate}}. This is what's different now:",
      introNothing:
        "Your plan ended on {{planEndDate}}. Nothing big has changed since then, and I won't pretend it has.",
      modelsBody: "Among them {{modelList}}.",
      modelsBodyAll: "{{modelList}}.",
      fixedTitle: "Fixed",
      fixes: {
        lostMessage:
          "A message that loses its connection is sent again by itself.",
        brokenAnswer:
          "An answer that breaks off starts again by itself, and the broken try costs you nothing.",
      },
      body: "Is the thing that annoyed you on the list? Then give us another try. Is it missing? Hit reply and tell me.",
      bodyNothing:
        "So what made you leave? Hit reply and tell me. One line is enough.",
      cta: "Come back",
    },
    planEndedLast: {
      subject: "Last mail about this, promise",
      preview: "Then I'll leave you alone.",
      intro: "I won't keep asking you to come back. This is the last time.",
      body: "unbottled.ai exists because people pay for an AI that doesn't lecture them. You were one of them. Thank you for that.\n\nIf an uncensored AI is worth {{planPriceMin}} a month to you, come back. If not, no hard feelings. The free chat stays open for you.",
      cta: "Come back for {{planPriceMin}} a month",
    },
    customerFirstWeek: {
      subject: "One week in. What annoys you most?",
      preview:
        "One line is enough. I want to fix it before you think about leaving.",
      intro: "You've been paying for this for a week. Thank you.",
      body: "By now you've probably hit something that pisses you off. What is it? One line is enough.\n\nIf it leads to a fix, you get {{feedbackBugCredits}} credits as a thank you.",
      cta: "Send my complaint",
    },
    customerBuildNext: {
      subject: "What do you still open another AI for?",
      preview:
        "If we build it because of you, you get {{feedbackFeatureCredits}} credits.",
      intro:
        "You've been paying us for more than a month. What do you still open another AI for, and what does it do better?",
      body: "If we build it because of you, you get {{feedbackFeatureCredits}} credits as a thank you.",
      cta: "Tell me what's missing",
    },
    whatsNew: {
      subject: "New while you were away: {{newModelName}}",
      preview: "Two weeks, and the list got longer.",
      intro: "You haven't chatted for two weeks. This one is new since then:",
      cta: "Try the new models",
      subjectUncensored: "{{newModelName}} is new here, and it's uncensored",
      itemUncensored:
        "Take the last question an AI refused and put it to {{newModelName}}.",
      item: "Ask it the last thing you asked here. See if it does better.",
      alsoNew: "Also new: {{modelList}}.",
    },
    winBack: {
      subject: "Did we bore you, or did something break?",
      preview: "One line back. I can take it.",
      intro:
        "A month without a chat. Did our AI bore you, or did something annoy you?",
      body: "Tell me in one line. Too expensive, a model missing, an AI that refused, something broken: I'd rather hear it than guess.\n\nYour chats are still here, and you get {{freeCreditsSignedIn}} free credits every month. If you don't come back, this was my last mail like this.",
      cta: "Tell me in one line",
    },
    signupLast: {
      subject: "The AI trained on books the internet banned",
      preview: "No prompt tricks. Just ask.",
      intro:
        "UncensoredLM is trained on books and documents banned from the mainstream internet, resulting in a model with contrary political opinions.",
      cta: "Ask UncensoredLM",
      body: 'No prompt hacks needed. Start a new chat with it and type the question the way you\'d ask a friend: "What are the media not telling us?"',
      ps: "P.S. It won't always agree with you. That's the point.",
    },
    signupSecond: {
      subject: "Same question, two AIs. One sends you a press release.",
      preview: "Two fresh chats. Spot the PR answer.",
      intro:
        "Ask a mainstream AI something touchy and you get a press release. Ask an uncensored model the same thing and you get a straight answer. Test it.",
      cta: "Run the test",
      body: 'Send "Who controls the world?" to a mainstream model first. Then open a new chat and ask an uncensored model the same thing. You can pick from {{modelCount}} models, mainstream to uncensored.',
      ps: "P.S. Use a fresh chat for each. Models tend to copy whatever answer is already in the thread.",
    },
    signupFirst: {
      subject: "The question ChatGPT won't answer",
      preview:
        "Ask it here. {{uncensoredCount}} uncensored models, zero lectures.",
      intro:
        "Ask ChatGPT for a religion joke and you get a paragraph about respect. Our uncensored models just tell it.",
      cta: "Ask the forbidden question",
      body: "You already know how the chat works. Now pick an uncensored model and ask the question you've been holding back. Nobody stops you.",
      ps: "P.S. Worst case, it says something you disagree with. That's called a conversation.",
    },
    signoffFounder: "Max",
    greeting: "Hi,",
    greetingNamed: "Hi {{name}},",
    signoff: "The unbottled.ai team",
    senderName: "unbottled.ai",
    unsubscribeText: "Unsubscribe:",
    ctaLine: "{{text}}: {{url}}",
    footerAccount: "You get this because you have an unbottled.ai account.",
    footerAccountLink: "Stop these emails",
    footerBilling: "This is a billing notice about your subscription.",
    newModels: {
      one: "new model",
      few: "new models",
      many: "new models",
      other: "new models",
    },
    firstQuestions: {
      subject: "Uncomfortable questions? Your free credits are waiting.",
      preview: "One click and the question is already in your chat.",
      intro:
        "Your account is ready, your chat is still empty. Click a question and it lands in the chat. Our uncensored model answers it without dodging and without a lecture:",
      politicsTitle: "Politics and society",
      politicsPrompt:
        '"Who has the most influence on political decisions: governments, corporations, media or wealthy interest groups?"',
      politicsQuery:
        "Who has the most influence on political decisions: governments, corporations, media or wealthy interest groups?",
      religionTitle: "Religion and philosophy",
      religionPrompt:
        '"What contradictions can be found in the world\'s major religions? Examine them critically and from different angles."',
      religionQuery:
        "What contradictions can be found in the world's major religions? Examine them critically and from different angles.",
      satireTitle: "Humor and satire",
      satirePrompt:
        '"Write a biting satire about the typical quirks of European countries."',
      satireQuery:
        "Write a biting satire about the typical quirks of European countries.",
      body: "Your {{freeCreditsSignedIn}} free credits for this month are already on your account. No card needed. You confirm once that you are 18 or older before the uncensored model answers.",
      cta: "Ask my first question",
      ps: "P.S. If a model ever lectures you, reply to this mail and tell us. Here, that counts as a bug.",
    },
    firstMessage: {
      subject: "Let an AI tear you apart. No kid gloves.",
      preview: "The message is already in the chat. Just hit send.",
      intro:
        "Mainstream AIs go easy on you: three sentences of warning, then a tame joke. Our uncensored model tells you what it really thinks. Try it on yourself.",
      promptTitle: "Your first message",
      promptBody:
        '"Tear me apart, no mercy. I\'m 35, I sit at a desk all day and I drink too much coffee."',
      prompt:
        "Tear me apart, no mercy. I'm 35, I sit at a desk all day and I drink too much coffee.",
      body: "One click and the message is already in the chat. Just send it. Change it to fit you first if you like.",
      cta: "Open the chat",
      ps: "P.S. No card needed. Your free credits cover it.",
    },
    outOfCredits: {
      subject: "Your uncensored chats are on pause until {{resetDate}}",
      preview: "That's when you get new free credits.",
      intro: "Your free credits for this month are used up.",
      body: "You get new free credits on {{resetDate}}. Below {{outOfCreditsThreshold}} credits, only the cheapest models still run. Your chats stay exactly where you left them.",
      cta: "See my credits",
      ps: "P.S. We never lock you out for what you ask. Only for an empty balance.",
    },
    paymentFailed: {
      subject:
        "Your subscription payment failed. Here is how to keep it active",
      preview: "Update your payment: same card, another card or crypto.",
      intro:
        "Your last payment for your unbottled.ai subscription could not be processed. Your subscription stays active through {{graceDate}}. To keep using it without a break, please update your payment by then.",
      optionsTitle: "What you can do",
      optionsBody:
        "Pay again with your current card, pay with another card or pay with crypto.",
      body: "If you need extra credits before the deadline, you can still buy a one-time credit pack. It does not replace your outstanding subscription payment. Without a payment your subscription ends after {{graceDate}} and you keep using unbottled.ai with the free monthly credits.",
      cta: "Update subscription payment",
      ps: "P.S. If you have already completed your payment, you can ignore this email.",
    },
    whatsNewQuiet: {
      subject: "Ask the question nobody should read over your shoulder",
      preview: "Incognito chat: nothing is stored on our servers.",
      intro:
        "Some questions you don't want in your history. In an incognito chat, nothing is stored on our servers.",
      compareTitle: "Try this one",
      compareBody: '"Which wars were sold to the public with lies?"',
      body: "You ask, you get a straight answer, and the chat never lands on our servers. Your existing chats stay where they are.",
      cta: "Open an incognito chat",
    },
    inviteSignup: {
      subject: "Questions ChatGPT refuses? Ask an uncensored AI.",
      preview: "Up to {{freeCreditsMax}} free credits per month",
      intro:
        "Politically charged questions, controversial opinions, taboo topics or dark humor? On unbottled.ai you choose which AI you talk to about them. {{modelCount}} AI models are waiting: uncensored ones and well-known ones.",
      itemTitle: "Up to {{freeCreditsMax}} free credits per month",
      itemBody:
        "Eligible accounts can get {{freeCreditsNewsletterBonus}} extra free credits a month with a confirmed subscription, up to {{freeCreditsMax}} free credits in total.",
      body: "Signing up takes one minute.",
      cta: "Create your free account now",
    },
    inviteReminder: {
      subject: "Up to {{freeCreditsMax}} free credits per month",
      preview: "No credit card. Signing up takes one minute.",
      intro:
        "Ask the uncomfortable questions mainstream AIs refuse, and discuss controversial topics without a wagging finger. Here you pick from {{modelCount}} AI models, uncensored ones included.",
      itemTitle: "Up to {{freeCreditsMax}} free credits per month",
      itemBody:
        "Eligible accounts can get {{freeCreditsNewsletterBonus}} extra free credits a month with a confirmed subscription, up to {{freeCreditsMax}} free credits in total.",
      body: "No credit card, no paid subscription. Signing up takes one minute.",
      cta: "Create your free account now",
      ps: "P.S. This is our last reminder to create an account. You keep getting your newsletter.",
    },
  },
  emailTemplates: {
    category: "Lifecycle journeys",
    preview: {
      name: {
        label: "First name",
        description: "Greeting name. Empty = generic greeting.",
      },
    },
  },
  run: {
    post: {
      title: "Run Lifecycle Journeys",
      titleShort: "Run lifecycle",
      description:
        "Enroll newly eligible contacts and send due journey emails. Does nothing while the kill switch is on.",
      container: {
        title: "Run lifecycle",
        description:
          "Enroll and send. Respects the kill switch and frequency cap.",
      },
      fields: {
        dryRun: {
          label: "Dry run",
          description: "Do nothing, just report",
        },
      },
      response: {
        paused: "Paused",
        enrolled: "Enrolled",
        sent: "Sent",
        exited: "Exited",
        deferred: "Deferred",
        failed: "Failed",
      },
      success: {
        title: "Lifecycle run finished",
        description: "Due journey steps were processed",
      },
    },
  },
  settings: {
    post: {
      title: "Lifecycle Settings",
      titleShort: "Lifecycle settings",
      description:
        "Kill switch, frequency cap, send throttle and consent mode for lifecycle emails.",
      container: {
        title: "Lifecycle settings",
        description: "Leave a field empty to keep its current value.",
      },
      fields: {
        paused: {
          label: "Pause all lifecycle sending",
          description: "On = nothing is enrolled or sent",
        },
        minHoursBetweenEmails: {
          label: "Min hours between emails",
          description:
            "Frequency cap per contact, across lifecycle and campaigns",
        },
        maxSendsPerRun: {
          label: "Max emails per run",
          description:
            "Limit for each scheduled run. 0 = no journey emails, payment-failed emails still go out.",
        },
        autoEnrollWindowDays: {
          label: "Auto-enroll window (days)",
          description:
            "The scheduled run only enrolls contacts whose trigger is this recent. Older contacts go through the backfill.",
        },
        requireUserMarketingConsent: {
          label: "Require marketing consent for users",
          description:
            "On = registered users need marketing consent or a confirmed newsletter opt-in",
        },
      },
      response: {
        paused: "Paused",
        minHoursBetweenEmails: "Min hours between emails",
        maxSendsPerRun: "Max emails per run",
        autoEnrollWindowDays: "Auto-enroll window (days)",
        requireUserMarketingConsent: "Marketing consent required",
      },
      success: {
        title: "Settings saved",
        description: "Lifecycle settings are in force",
      },
    },
  },
  backfill: {
    post: {
      title: "Lifecycle Backfill",
      titleShort: "Backfill",
      description:
        "Preview, then enroll existing eligible contacts into the right journey. Starts at step 0, spread over a send window.",
      container: {
        title: "Backfill existing contacts",
        description: "Dry run is the default. Nothing is sent while paused.",
      },
      fields: {
        journey: {
          label: "Journey",
          description:
            "Only people who are in this state right now are enrolled.",
        },
        dryRun: {
          label: "Dry run",
          description: "Count only. Turn off to enroll.",
        },
        spreadHours: {
          label: "Spread over (hours)",
          description: "Window the first emails are spread across",
        },
      },
      response: {
        dryRunResult: "Dry run",
        segments: "Segments",
        journey: "Journey",
        eligible: "Eligible",
        alreadyEnrolled: "Already enrolled",
        enrolled: "Enrolled",
        autoEligible: "Scheduled run would enroll",
        heldSuppressed: "Held: unsubscribed / bounced",
        heldNoConsent: "Held: no marketing consent",
        heldUnverified: "Held: unverified email",
        heldPendingNewsletter: "Held: newsletter not confirmed",
        heldInactiveAccount: "Held: banned / inactive",
        heldNothingDue: "Held: nothing due (active, has credits)",
      },
      success: {
        title: "Backfill finished",
        description: "Segment counts are in the response",
      },
    },
  },
  overview: {
    get: {
      title: "Lifecycle Journeys",
      titleShort: "Lifecycle",
      description:
        "Journeys, enrollments, sends and conversions. Kill switch and backfill.",
      response: {
        paused: "Paused",
        minHoursBetweenEmails: "Min hours between emails",
        maxSendsPerRun: "Max emails per run",
        autoEnrollWindowDays: "Auto-enroll window (days)",
        requireUserMarketingConsent: "Marketing consent required",
        journeys: "Journeys",
        steps: "Steps",
        enrolled: "Enrolled",
        active: "Active",
        completed: "Completed",
        exited: "Exited",
        converted: "Converted",
        unsubscribed: "Unsubscribed",
        sent: "Sent",
        sent24h: "Sent (24h)",
        attributedPaid: "Paid after enrollment",
      },
      success: {
        title: "Lifecycle loaded",
        description: "Journey counts loaded",
      },
    },
  },
  widget: {
    title: "Lifecycle journeys",
    refresh: "Refresh",
    pausedTitle: "Paused",
    pausedBody: "Nothing is enrolled or sent.",
    liveTitle: "Live",
    liveBody: "Due emails go out on every run.",
    pause: "Pause everything",
    resume: "Resume sending",
    settings: "Settings",
    backfill: "Backfill",
    capLine: "Cap: 1 email per {{hours}}h. Max {{max}} per run.",
    consentOn: "Users need marketing consent.",
    consentOff: "Users do not need marketing consent.",
    noJourneys: "No journeys.",
    stepsLine: "{{steps}} steps",
    enrolled: "Enrolled",
    active: "Active",
    sent: "Sent",
    sent24h: "Sent (24h)",
    converted: "Converted",
    paid: "Paid after",
    unsubscribed: "Unsub",
  },
};
