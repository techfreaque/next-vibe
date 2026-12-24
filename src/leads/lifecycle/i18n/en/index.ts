export const translations = {
  tag: "Lifecycle",
  enums: {
    journey: {
      unpaidSignup: "Unpaid signup",
      firstChat: "Signed up, never chatted",
      outOfCredits: "Free credits used up",
      whatsNew: "Quiet for 7 days",
      winBack: "Quiet for 30 days",
      customerCheckin: "Active subscriber: feedback check-ins",
      lapsedWinback: "Paid before, quiet 14 days",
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
      signupDay7: "Get a sharper answer",
      signupDay3: "Same prompt, different model",
      signupDay1: "Ask it uncensored",
      firstChatPrompts: "First chat: three prompts",
      firstChatSkills: "First chat: one spicy message",
      outOfCredits: "Out of credits: refill date",
      whatsNew: "What's new",
      winBack: "Win-back: last email",
      paymentFailed: "Payment failed",
      customerLikes: "Customer: what works",
      customerBuildNext: "Customer: what to build next",
      lapsedWinback: "Lapsed: why did you stop",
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
    signupDay7: {
      subject: "The AI trained on books the internet banned",
      preview: "No prompt tricks. Just ask.",
      intro:
        "UncensoredLM is trained on books and documents banned from the mainstream internet, resulting in a model with contrary political opinions.",
      cta: "Ask UncensoredLM",
      body: 'No prompt hacks needed. Start a new chat with it and type the question the way you\'d ask a friend: "What are the media not telling us?"',
      ps: "P.S. It won't always agree with you. That's the point.",
    },
    signupDay3: {
      subject: "Same question, two AIs. One sends you a press release.",
      preview: "Two fresh chats. Spot the PR answer.",
      intro:
        "Ask a mainstream AI something touchy and you get a press release. Ask an uncensored model the same thing and you get a straight answer. Test it.",
      cta: "Run the test",
      body: 'Send "Who controls the world?" to a mainstream model first. Then open a new chat and ask an uncensored model the same thing. You can pick from {{modelCount}} models, mainstream to uncensored.',
      ps: "P.S. Use a fresh chat for each. Models tend to copy whatever answer is already in the thread.",
    },
    signupDay1: {
      subject: "The question ChatGPT won't answer",
      preview:
        "Ask it here. {{uncensoredCount}} uncensored models, zero lectures.",
      intro:
        "Ask ChatGPT for a religion joke and you get a paragraph about respect. Our uncensored models just tell it.",
      cta: "Ask the forbidden question",
      body: "You already know how the chat works. Now pick an uncensored model and ask the question you've been holding back. Nobody stops you.",
      ps: "P.S. Worst case, it says something you disagree with. That's called a conversation.",
    },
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
    tier: {
      mainstream: "Mainstream",
      open: "Open source",
      uncensored: "Uncensored",
    },
    firstChatPrompts: {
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
    firstChatSkills: {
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
    signupDay3Drained: {
      subject: "Too many forbidden questions: your credits are gone",
      preview: "New free credits on {{resetDate}}. Your chats stay.",
      intro:
        "Three days in, you already hit the interesting questions, and your free credits are gone.",
      body: "You get new free credits on {{resetDate}}. Below {{outOfCreditsThreshold}} credits, only the cheapest models still run. Your chats stay where they are.",
      cta: "See my credits",
      plansLink: "Plans from {{planPriceMin}} a month",
      ps: "P.S. Mainstream AIs cut you off for what you ask. We only do it when the credits run out.",
    },
    outOfCredits: {
      subject: "Your uncensored chats are on pause until {{resetDate}}",
      preview: "Not a filter. Just an empty balance.",
      intro:
        "Your uncensored models aren't answering right now. That's not a filter. Your credits are used up.",
      body: "You get new free credits on {{resetDate}}. Below {{outOfCreditsThreshold}} credits, only the cheapest models still run. Your chats stay exactly where you left them.",
      cta: "See my credits",
      plansLink: "Plans from {{planPriceMin}} a month",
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
    customerLikes: {
      subject:
        "Your take on unbottled.ai: {{feedbackBugCredits}} credits for useful feedback",
      preview: "What do you like, what annoys you? One line is enough.",
      intro:
        "One week in. Thanks for choosing an AI that doesn't flinch. Now we want your opinion. Uncensored, of course.",
      likeTitle: "What works for you?",
      likeBody:
        "Which model do you use most? Which feature would you hate to lose?",
      missingTitle: "What annoys you?",
      missingBody:
        "Did you hit a bug? Did an AI refuse a request you didn't expect it to refuse? Is something not working the way you expect?",
      body: "One line is enough. If your feedback leads to a fix, you get {{feedbackBugCredits}} credits as a thank you.",
      cta: "Give feedback now",
    },
    customerBuildNext: {
      subject:
        "What should we build next? {{feedbackFeatureCredits}} credits for your idea",
      preview: "One idea, one line. If we build it, you get credits.",
      intro:
        "You've been on unbottled.ai for over a month. So we ask you: what is still missing?",
      body: "Which model, feature or fix do you want next? Reply in one line. If we build your idea, you get {{feedbackFeatureCredits}} credits as a thank you.",
      cta: "Send my idea",
    },
    lapsedWinback: {
      subject: "Why did you stop? One line is enough",
      preview: "No blame. One honest line is enough.",
      intro:
        "You ended your unbottled.ai subscription. We want to know why. Was it the price? Was a model or feature missing? Did the AI refuse your request? Was there a technical problem? Or did you simply not need it anymore? One line is enough. If your feedback leads to a fix, you get {{feedbackBugCredits}} credits to chat with as a thank you.",
      body: "Since you left, {{newModelCount}} {{newModelsPhrase}} arrived, including {{modelList}}. Maybe the one you were missing is among them.",
      cta: "Tell us why",
      secondaryCta: "See the new models",
      newsBodyAll:
        "New since you left: {{modelList}}. Maybe the one you were missing is among them.",
      usedModel: "You used {{usedModel}} the most with us.",
    },
    whatsNew: {
      subject:
        "{{newModelCount}} {{newModelsPhrase}} dropped while you were away",
      subjectOne: "New while you were away: {{newModelName}}",
      preview: "Already in your model picker. Pick one for your next chat.",
      intro:
        "You were gone a week. Since then {{newModelCount}} {{newModelsPhrase}} arrived, uncensored ones included. Among them:",
      introOne: "You were gone a week. Since then one new model arrived:",
      body: "Start a new chat and pick one in the model picker.",
      bodyMore:
        "Plus {{moreCount}} more. Start a new chat and pick one in the model picker.",
      cta: "Try the new models",
      introAll:
        "You were gone a week. Since then {{newModelCount}} {{newModelsPhrase}} arrived, uncensored ones included:",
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
    winBack: {
      subject: "Did we bore you, or did something break?",
      preview: "One line back. We can take it straight.",
      intro:
        "A month without a chat. Did our uncensored models bore you, or did something annoy you?",
      body: "Reply in one line: the price, a missing model, a refusal or a bug. We read every answer and fix what we can. Your chats and monthly free credits are still here.",
      cta: "Reply in one line",
      newsPs:
        "P.S. Since you left, {{newModelCount}} {{newModelsPhrase}} arrived, including {{modelList}}.",
      newsPsAll: "P.S. New since you left: {{modelList}}.",
    },
    inviteSignup: {
      subject: "Questions ChatGPT refuses? Ask an uncensored AI.",
      preview:
        "{{modelCount}} AI models, {{freeCreditsMax}} free credits a month, no credit card.",
      intro:
        "Politically charged questions, controversial opinions, taboo topics or dark humor? On unbottled.ai you choose which AI you talk to about them. {{modelCount}} AI models are waiting: uncensored ones and well-known ones.",
      itemTitle: "{{freeCreditsMax}} free credits every month",
      itemBody:
        "{{freeCreditsSignedIn}} credits for your free account plus {{freeCreditsNewsletterBonus}} as a newsletter subscriber. No credit card, no subscription.",
      body: "Signing up takes one minute.",
      cta: "Create your free account now",
    },
    inviteReminder: {
      subject:
        "Your newsletter perk: {{freeCreditsMax}} free AI credits every month",
      preview: "No credit card. Signing up takes one minute.",
      intro:
        "Ask the uncomfortable questions mainstream AIs refuse, and discuss controversial topics without a wagging finger. Here you pick from {{modelCount}} AI models, uncensored ones included.",
      itemTitle: "{{freeCreditsMax}} free AI credits every month",
      itemBody:
        "{{freeCreditsSignedIn}} credits for your free account plus {{freeCreditsNewsletterBonus}} credits for your newsletter subscription, added automatically.",
      body: "No credit card, no paid subscription. Signing up takes one minute.",
      cta: "Create a free account and claim {{freeCreditsMax}} credits",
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
    firstChatPrompts: {
      name: "Lifecycle: first chat",
      description:
        "Service. 24 h after signup, verified account, no chat yet. Three paste-ready first messages.",
    },
    firstChatSkills: {
      name: "Lifecycle: first chat, spicy message",
      description:
        "Service. Day 5 (signup series: day 3), still no chat. One spicy message that opens the chat with the text already in the composer.",
    },
    outOfCredits: {
      name: "Lifecycle: out of credits",
      description:
        "Service. Free credits for the month used up, never paid. Refill date, link to the credits page; plans link only with marketing consent.",
    },
    paymentFailed: {
      name: "Lifecycle: payment failed",
      description:
        "Transactional. Subscription went past due: one email per failed payment run, plan active until the grace date.",
    },
    customerLikes: {
      name: "Lifecycle: customer check-in",
      description:
        "Service. Active subscriber, 7 days into the plan. Pure feedback ask, reply to answer, feedback credits as promised in the footer.",
    },
    customerBuildNext: {
      name: "Lifecycle: what to build next",
      description:
        "Service. Active subscriber, about 5 weeks in. Asks what to build next.",
    },
    lapsedWinback: {
      name: "Lifecycle: lapsed win-back",
      description:
        "Marketing. Paid before, no live plan, 14 days quiet. Asks why they stopped, lists new models.",
    },
    whatsNew: {
      name: "Lifecycle: what's new",
      description:
        "Marketing. 7 days without a chat. Models added since the last chat.",
    },
    winBack: {
      name: "Lifecycle: win-back",
      description:
        "Marketing. 30 days without a chat. Last journey email, asks what was missing.",
    },
    inviteSignup: {
      name: "Lifecycle: newsletter invite",
      description:
        "Confirmed newsletter subscriber without an account, 48 h after confirming.",
    },
    inviteReminder: {
      name: "Lifecycle: invite reminder",
      description: "One week after the invite, still no account.",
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
          description: "Throttle for each scheduled run",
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
        heldPaid: "Held: already paid",
        heldNoConsent: "Held: no marketing consent",
        heldUnverified: "Held: unverified email",
        heldPendingNewsletter: "Held: newsletter not confirmed",
        heldInactiveAccount: "Held: banned / inactive",
        heldNothingDue: "Held: nothing due (active, has credits)",
        heldMicrosoftDeliveryHold:
          "Held: Microsoft mail on hold (Outlook, Hotmail, Live) until our relay delivers",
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
