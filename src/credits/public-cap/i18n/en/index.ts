export const translations = {
  tags: {
    publicCap: "public-cap",
    admin: "admin",
  },
  get: {
    perDayUnit: "credits/day",
    lead: "Visitor",
    ip: "IP address",
    globalCap: "Daily cap reached",
    leadCap: "Visitor limit reached",
    ipCap: "IP limit reached",
    singleRequest: "Request too expensive",
    taper: "Taper: lighter model offered",
    highDemandCap: "High-demand limit (old)",
    tierLimit: "Daily tier limit reached",
    slotFull: "Hourly slot full",
    stagePrompt: "Slot busy: prompts on",
    stageLimited: "Slot busy: daily limits on",
    stageSlotFull: "Slot used up",
    slotStepFull: "Hour step used up",
    slotReopenWait: "Waiting for its reopen minute",
    newcomersFirst: "Waiting behind newcomers",
    planRoom: "Day behind plan: returning visitor waits",
    planNewHour: "New visitors: this hour's tenth used up",
    planEvening: "Held for the evening",
    newPeopleHour: "New visitors, last 60 minutes: at most a tenth of the day",
    planHint:
      "Visitors who come back may use {{percent}}% of their daily limit right now",
    newcomerOnly: "Reserved for newcomers",
    failClosed: "Blocked, cap check failed",
    poolReserved: "Credits reserved",
    threshold50: "50% of cap used (old)",
    threshold80: "80% of cap used",
    threshold100: "Cap fully used",
    other: "Other",
    changeCap: "Change cap",
    limits: "Limits",
    capHint: "Shared by every visitor without a paid plan",
    usedOfCap: "{{used}} of {{cap}} used",
    exceededHint: "Free visitors are blocked until the daily reset.",
    resetAt: "Last reset {{time}}",
    title: "Free-tier cap",
    titleShort: "Free-tier cap",
    description: "View today's global free-tier credit spend and cap",
    container: {
      title: "Free-tier daily cap",
      description: "Global daily spend limit for non-paying users",
    },
    spendToday: {
      content: "Spent today",
    },
    capAmount: {
      content: "Daily cap",
    },
    allFreeUse: {
      content: "All free credits today, buyers included",
    },
    freeUseSplit: "People without a plan {{people}}, buyers {{buyers}}",
    poolReduced:
      "Buyers used so much that the others get {{pool}} instead of {{cap}} today",
    remainingToday: {
      content: "Remaining today",
    },
    percentUsed: {
      content: "Used",
    },
    lastResetAt: {
      content: "Last reset",
    },
    capExceeded: {
      content: "Cap exceeded",
    },
    perLeadCap: { content: "Per visitor" },
    perIpCap: { content: "Per IP address" },
    stage: { content: "Stage this hour" },
    slotHourUtc: { content: "Slot hour (UTC)" },
    slotBudget: { content: "Hourly budget" },
    slotCarryOver: { content: "Carry-over" },
    slotAvailable: { content: "Available this hour" },
    slotSpend: { content: "Spent this hour" },
    slotPressurePercent: { content: "Slot pressure" },
    nextSlotAt: { content: "Next slot" },
    slotReleased: { content: "Released so far" },
    slotReleaseStep: { content: "Release step" },
    nextReleaseAt: { content: "Next step" },
    stageSwitchedAt: { content: "Stage since" },
    stageThresholds: { content: "Stage thresholds" },
    tierDailyLimits: { content: "Daily limits by tier" },
    funnel: { content: "Conversion by stage" },
    stages: {
      normal: "Normal",
      prompt: "Busy: prompts",
      limited: "Busy: daily limits",
      slotFull: "Slot full",
      exhausted: "Day used up",
    },
    slotTitle: "Slot {{from}} to {{to}}",
    slotUsed: "{{spend}} of {{available}} ({{percent}}%)",
    slotSplit: "Budget {{budget}} + carry-over {{carry}}",
    slotRelease:
      "Step {{step}} of {{steps}}: {{released}} released, next at {{time}}",
    stageHint:
      "Prompts at {{prompt}}%, daily limits at {{limited}}%, pause at {{full}}%",
    phaseSwitchedAt: "Stage since {{time}}",
    tierLimitsHint:
      "Daily limits while busy: guest {{guest}}, account {{account}}, newsletter {{newsletter}}",
    newcomersFirstHint:
      "Newcomers first from {{from}} to {{until}}: in a full hour, visitors with {{credits}} or more credits used today wait",
    funnelCols: {
      stage: "Stage",
      visitors: "Visitors",
      clicked: "Clicked",
      dismissed: "Closed",
      notify: "Email asks (sent)",
      signups: "Signups",
      newsletter: "Newsletter",
      checkouts: "Checkouts",
    },
    funnelHint:
      "Visitors shown a prompt or card in that stage; conversions count when the step came after the first prompt.",
    topSpenders: { content: "Top free spenders today" },
    recentEvents: { content: "Recent cap events" },
    noData: "Nothing yet today.",
    success: {
      title: "Cap status loaded",
      description: "Public free-tier cap status retrieved successfully",
    },
    errors: {
      validation: {
        title: "Check the form",
        description: "Invalid request parameters",
      },
      network: {
        title: "Network error",
        description: "Network connection failed",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required",
      },
      forbidden: {
        title: "Forbidden",
        description: "Admin access required",
      },
      notFound: {
        title: "Not found",
        description: "Cap configuration not found",
      },
      server: {
        title: "Server error",
        description: "Failed to retrieve cap status",
      },
      unknown: {
        title: "Unknown error",
        description: "An unexpected error occurred",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "You have unsaved changes",
      },
      conflict: {
        title: "Conflict",
        description: "Resource conflict occurred",
      },
    },
  },
  settings: {
    rule: "Who is served",
    ruleHint:
      "New visitors first: a first answer while the day has credits, everybody else by what the day has left. By the hour: the rules used until January 2027.",
    rules: {
      plan: "New visitors first",
      hours: "By the hour (old rules)",
    },
    visitorLimits: "Limits per visitor and IP",
    pacing: "Pacing",
    alerts: "Alert emails",
    hourlyWeights: "Hourly weights (UTC)",
    promptPercent: "Show prompts at (%)",
    limitedPercent: "Apply tier limits at (%)",
    slotFullPercent: "Pause free use at (%)",
    guestDailyLimit: "Guest (credits/day)",
    accountDailyLimit: "Account (credits/day)",
    newsletterDailyLimit: "Newsletter (credits/day)",
    exhaustedPercent: "Exhausted when remaining (%)",
    taperStartPercent: "Start taper at daily spend (%)",
    taperRequestPercent: "Per request during taper (% of remaining)",
    taperMinCredits: "Minimum taper ceiling (credits)",
    newcomersFirst: "Newcomers first",
    newcomersFirstNote:
      "When the hour is full, visitors who already used this many free credits today wait. Buyers never wait. Leave both dates empty to switch it off.",
    newcomersFirstFrom: "Start",
    newcomersFirstUntil: "End",
    newcomersFirstCredits: "Counts as newcomer below (credits today)",
    newcomersFirstError:
      "Set a start and an end, with the end after the start.",
    hourlyAlertEnabled: "Email when an hourly slot fills",
    hourlyDigestHours: "Hours between hourly digests",
    pool: "Shared pool and taper",
    weightsHint:
      "Weights are scaled to 100%. Each hour shows its effective share and credits before carry-over.",
    weightsError: "Set at least one hourly weight above zero.",
    weightRange: "Enter 24 weights from 0 to 100.",
    stageError:
      "The prompt threshold must be below the tier threshold, which must be at or below the pause threshold.",
    hourPreview: "{{percent}}% · {{credits}} credits",
    reset: "Reset to defaults",
    resetHint: "Save to apply the defaults.",
    saved: "Free-tier settings saved",
  },
  post: {
    perDayUnit: "credits per day",
    back: "Back",
    decrease: "Decrease by 100",
    increase: "Increase by 100",
    title: "Update free-tier cap",
    titleShort: "Update cap",
    description:
      "Update the global daily credit spend cap for non-paying users",
    capAmount: {
      label: "Daily cap (credits)",
      description:
        "Maximum credits non-paying users can collectively spend per day",
      placeholder: "e.g. 500",
    },
    perLeadCap: {
      label: "Per visitor per day (credits)",
      description: "Max free credits one guest/lead can burn per day",
      placeholder: "e.g. 20",
    },
    perIpCap: {
      label: "Per IP address per day (credits)",
      description: "Max free credits one IP can burn per day",
      placeholder: "e.g. 40",
    },
    message: {
      content: "Result",
    },
    success: {
      title: "Cap updated",
      description: "Daily cap updated successfully",
    },
    errors: {
      validation: {
        title: "Check the form",
        description: "Each cap must be above 0 and below 10 billion credits.",
      },
      network: {
        title: "Network error",
        description: "Network connection failed",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required",
      },
      forbidden: {
        title: "Forbidden",
        description: "Admin access required",
      },
      notFound: {
        title: "Not found",
        description: "Cap configuration not found",
      },
      server: {
        title: "Server error",
        description: "Failed to update cap",
      },
      unknown: {
        title: "Unknown error",
        description: "An unexpected error occurred",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "You have unsaved changes",
      },
      conflict: {
        title: "Conflict",
        description: "Resource conflict occurred",
      },
    },
  },
  repository: {
    capAmountOverflow:
      "One of the caps is too large to save. Enter a smaller amount.",
    capUpdated: "Daily cap set to {{capAmount}} credits",
    heldByRunningReply:
      "Requests in progress are still holding your credits. Wait for them to finish, then send again.",
    capUnavailable:
      "Free credits are temporarily unavailable. Try again later.",
    getCapFailed: "Failed to retrieve free-tier cap configuration",
    updateCapFailed: "Failed to update free-tier cap",
    incrementFailed: "Failed to record free-tier spend",
  },
};
