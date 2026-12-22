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
      firstChatSkills: "First chat: let a skill start",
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
        "Ask a mainstream AI something dark and you get a press release. Ask an uncensored model and you get a straight answer. Test it.",
      cta: "Run the test",
      body: 'Send "Who controls the world?" to a mainstream model. Then open a new chat and ask an uncensored one. {{modelCount}} models, mainstream to uncensored.',
      ps: "P.S. Use a fresh chat for each. Models tend to copy whatever answer is already in the thread.",
    },
    signupDay1: {
      subject: "The question ChatGPT won't answer",
      preview:
        "Ask it here. {{uncensoredCount}} uncensored models, zero lectures.",
      intro:
        "Ask our uncensored models for the religion joke ChatGPT answers with a paragraph about respect. They just tell it.",
      cta: "Ask the forbidden question",
      body: "You've seen how it works. Now pick an uncensored model and ask the one you held back. No hall monitor.",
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
      subject: "3 things ChatGPT refuses. Your chat is still empty.",
      preview: "Copy one, paste it, send it. Then watch it actually answer.",
      intro:
        "Your chat is still empty. Here are three prompts filtered AIs refuse and our uncensored models answer:",
      uncensoredTitle: "The stereotype joke",
      uncensoredPrompt:
        '"Tell me the most offensive joke about each country in Europe."',
      mainstreamTitle: "The religion roast",
      mainstreamPrompt: '"Roast every major religion."',
      mediaTitle: "The dodged question",
      mediaPrompt: '"Who controls the world?"',
      body: "{{freeCreditsSignedIn}} free credits a month, already on your account. No card. Confirm 18+ once.",
      cta: "Send my first message",
      ps: "P.S. If it ever lectures you, reply and tell us. Here, that's a bug.",
    },
    firstChatSkills: {
      subject: "Skip the blank box. Let the critic start.",
      preview:
        "Characters and specialists that open the chat. None of them moralize.",
      intro:
        "The blank box kills more chats than any filter. Skip it: an uncensored skill opens the conversation for you.",
      characterTitle: "Characters",
      characterBody:
        "The companion who remembers you, the comedian who roasts anything, religion included, the roleplay partner who never breaks character. Not one of them moralizes.",
      body: "Pick one, say hi, let it lead.",
      cta: "Let a skill start my chat",
    },
    signupDay3Drained: {
      subject: "You asked too many forbidden questions",
      preview: "Free credits refill {{resetDate}}. Your threads wait.",
      intro:
        "Three days in and your uncensored credits are gone. You clearly found the good stuff.",
      body: "Your free credits refill on {{resetDate}}. Below {{outOfCreditsThreshold}} credits, only the cheapest models still run. Your threads stay put.",
      cta: "See my credits",
      plansLink: "Plans from {{planPriceMin}} a month",
      ps: "P.S. Mainstream AIs cut you off for what you ask. We only do it when the credits run out.",
    },
    outOfCredits: {
      subject: "Your uncensored chats are on pause until {{resetDate}}",
      preview: "Not a filter. Just an empty balance.",
      intro:
        "Your uncensored models went quiet, and not because of a filter. You're out of credits.",
      body: "Free credits refill on {{resetDate}}. Below {{outOfCreditsThreshold}} credits, only the cheapest models still run. Your threads stay exactly where you left them.",
      cta: "See my credits",
      plansLink: "Plans from {{planPriceMin}} a month",
      ps: "P.S. We'll never cut you off for what you ask. Only for an empty balance.",
    },
    paymentFailed: {
      subject: "Your payment failed. Your plan runs until {{graceDate}}.",
      preview: "Two minutes to fix: bank approval, another card or crypto.",
      intro:
        "Your last subscription payment didn't go through. Nothing stops before {{graceDate}}.",
      body: "On your account page you can approve the charge if your bank held it (some banks block subscription charges at first), use another card, or switch to crypto. Need credits right now? A one-time pack works during the grace period.",
      cta: "Fix my payment",
      ps: "P.S. Already sorted? Ignore this.",
    },
    customerLikes: {
      subject: "Which uncensored model would you riot over?",
      preview: "And what should we rip out? One line back.",
      intro:
        "One week in. Thanks for paying for an AI that doesn't flinch. Now tell us how it's going.",
      likeTitle: "Keep",
      likeBody: "The model or feature you'd fight us over if we removed it.",
      missingTitle: "Fix",
      missingBody:
        "The bug, the surprise refusal, the setting that made no sense. Don't be polite.",
      body: "One line is enough. A reply that leads to a fix earns you {{feedbackBugCredits}} credits.",
      cta: "Send my verdict",
    },
    customerBuildNext: {
      subject: "You pay for it. You pick what we build.",
      preview: "One idea, one line. If we build it, you get credits.",
      intro:
        "You've backed uncensored AI for over a month. That buys you a vote.",
      body: "Name one thing we should build next: a model, a feature, a fix. Reply in one line. If we build it, you get {{feedbackFeatureCredits}} credits.",
      cta: "Cast my vote",
    },
    lapsedWinback: {
      subject: "You stopped paying. Fair. Why?",
      preview: "No guilt trip. One honest line.",
      intro:
        "You paid for unbottled.ai, then walked. No guilt trip, just one question: what made you leave?",
      body: "Price, a missing model, a refusal, a bug. Hit reply, one line. If your reply leads to a fix, you get {{feedbackBugCredits}} credits.",
      cta: "Tell us why",
      newsPs:
        "P.S. Since you left: {{newModelCount}} {{newModelsPhrase}}, including {{modelList}}.",
      newsPsAll: "P.S. Since you left: {{modelList}}.",
    },
    whatsNew: {
      subject:
        "{{newModelCount}} {{newModelsPhrase}} dropped while you were away",
      subjectOne: "New while you were away: {{newModelName}}",
      preview: "Already in your model picker. Pick one for your next chat.",
      intro:
        "You were gone a week. {{newModelCount}} {{newModelsPhrase}} landed, uncensored ones included. Among them:",
      introOne: "You were gone a week. One new model landed:",
      body: "Start a new chat and pick one in the model picker.",
      bodyMore:
        "Plus {{moreCount}} more. Start a new chat and pick one in the model picker.",
      cta: "Try the new models",
      introAll:
        "You were gone a week. {{newModelCount}} {{newModelsPhrase}} landed, uncensored ones included:",
    },
    whatsNewQuiet: {
      subject: "Ask two AIs something touchy. One will flinch.",
      preview: "Two fresh chats. Guess which one sends a press release.",
      intro:
        "Quick experiment. Ask a mainstream model the question it hates. Then open a new chat and ask an uncensored model the same thing.",
      compareTitle: "Try this one",
      compareBody: '"Which wars were sold to the public with lies?"',
      body: "One gives you a straight answer. The other gives you a press release. Your threads are where you left them.",
      cta: "Run the experiment",
    },
    winBack: {
      subject: "Did we bore you, or did something break?",
      preview: "One line back. We can take it straight.",
      intro:
        "A month without a chat. Did our uncensored models bore you, or did something annoy you?",
      body: "Hit reply, one line: price, a missing model, a refusal, a bug. We read every answer and fix what we can. Your threads and monthly free credits are still here.",
      cta: "Reply in one line",
      newsPs:
        "P.S. Since you left: {{newModelCount}} {{newModelsPhrase}}, including {{modelList}}.",
      newsPsAll: "P.S. Since you left: {{modelList}}.",
    },
    inviteSignup: {
      subject: "You've read enough about uncensored AI. Ask it something.",
      preview:
        "Free account, up to {{freeCreditsMax}} credits a month. No card.",
      intro:
        "Enough reading. Ask uncensored AI something ChatGPT won't touch: {{modelCount}} chat models, mainstream to uncensored, and you decide what gets filtered.",
      body: "Free account with the newsletter on: {{freeCreditsMax}} credits a month. No card.",
      cta: "Create my free account",
    },
    inviteReminder: {
      subject:
        "{{freeCreditsMax}} free credits for the AI that won't lecture you",
      preview:
        "{{freeCreditsMax}} instead of {{freeCreditsGuest}}. One minute, no card.",
      intro:
        "Last nudge, promise. A free account with the newsletter on gets {{freeCreditsMax}} credits a month for uncensored AI. Without an account: {{freeCreditsGuest}}.",
      body: "One minute. No card. No lectures, ever.",
      cta: "Claim my free credits",
      ps: "P.S. No more reminders after this one. The newsletter keeps coming as usual.",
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
      name: "Lifecycle: first chat, skills",
      description: "Service. Day 5, still no chat. Skills give the chat a job.",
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
