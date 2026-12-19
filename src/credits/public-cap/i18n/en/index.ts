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
    funnel: { content: "Conversion by stage (last 7 days)" },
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
    dailyThresholds: "Daily alert thresholds (%)",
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
    dailyThresholdHint:
      "Separate whole percentages with commas. Leave blank to disable daily alerts.",
    dailyThresholdError: "Enter whole percentages from 1 to 100.",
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
    poolExhausted:
      "Today's free quota for the whole platform is used up because of high traffic. This is not about your own balance. It resets at 00:00 UTC. Paid plans are not affected.",
    capExceeded:
      "Today's free quota for the whole platform is almost used up because of high traffic, and this request needs more than what is left. This is not about your own balance. A lighter model may still fit. It resets at 00:00 UTC. Paid plans are not affected.",
    leadCapExceeded:
      "Daily free limit reached on this device or network. Your free credits stay in your account and work again tomorrow. Paid credits work right away.",
    tierLimit:
      "You have used your {{limit}} free credits for today. During busy hours free use is capped at {{limit}} credits a day. It resets at 00:00 UTC. Paid plans work right away.",
    slotFull:
      "This hour's free credits for everyone are used up. Not your balance: the next hour opens at the top of the hour. Paid plans work right away.",
    slotStepFull:
      "Free credits for everyone are handed out in steps across the hour, and this step is used up. Not your balance: the next step opens in a few minutes. Paid plans work right away.",
    reservedByRunningReply:
      "Your free credits are still covering a reply in progress. Let it finish, then send again.",
    heldByRunningReply:
      "Requests in progress are still holding your credits. Wait for them to finish, then send again.",
    capUnavailable:
      "Free credits are temporarily unavailable. Try again later.",
    getCapFailed: "Failed to retrieve free-tier cap configuration",
    updateCapFailed: "Failed to update free-tier cap",
    incrementFailed: "Failed to record free-tier spend",
  },
};
