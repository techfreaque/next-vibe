export const translations = {
  tags: {
    status: "System status",
  },
  enums: {
    component: {
      platform: "Website and API",
      database: "Database",
      aiChat: "AI chat",
    },
    state: {
      operational: "Operational",
      degraded: "Degraded",
      down: "Outage",
      maintenance: "Maintenance",
      noData: "No data",
    },
    impact: {
      minor: "Minor",
      major: "Major",
      maintenance: "Maintenance",
    },
    incidentState: {
      scheduled: "Scheduled",
      investigating: "Investigating",
      identified: "Cause found",
      monitoring: "Monitoring",
      resolved: "Resolved",
    },
  },
  get: {
    title: "System status",
    titleShort: "Status",
    description:
      "Is everything up? Live state of the website, the database and the AI chat, 90 days of uptime and every incident with its timeline.",
    success: "Status loaded",
  },
  page: {
    metaTitle: "AI status: is ChatGPT, Claude, Gemini or Grok down?",
    metaDescription:
      "What OpenAI, Anthropic, Google and xAI report about their AIs right now, updated every minute. Plus the live status of {{appName}} with 90 days of uptime.",
    aiMetaTitle: "Is {{name}} down? Live status right now",
    aiMetaDescription:
      "What {{maker}} reports about {{name}} right now, every problem of the last {{days}} days, how to tell if it is only you, and a model that answers meanwhile.",
    aiHeading: "Is {{name}} down?",
    keywords: "ai status",
    aiKeywords: "is {{name}} down, {{name}} status",
    otherAis: "Looking for another AI?",
  },
  ai: {
    title: "Is your AI down?",
    titleShort: "AI status",
    description:
      "What the makers of ChatGPT, Claude, Gemini, Grok, DeepSeek and Perplexity report about their own services right now, the last days, and a model that answers here meanwhile.",
    service: "AI",
    serviceHint: "Which AI to show. Leave it empty for all.",
    names: {
      chatgpt: "ChatGPT",
      claude: "Claude",
      gemini: "Gemini",
      grok: "Grok",
      deepseek: "DeepSeek",
      perplexity: "Perplexity",
    },
    state: {
      ok: "No problem reported",
      problem: "Problem reported",
      outage: "Outage reported",
      unknown: "Not readable now",
      noData: "No data",
    },
    verdict: {
      ok: "{{maker}} says no.",
      problem: "Yes, partly.",
      outage: "Yes.",
      unknown: "We don't know.",
    },
    answer: {
      ok: "The official status page shows no problem with {{name}}.",
      problem: "{{maker}} reports a problem with {{name}}.",
      outage: "{{maker}} reports an outage of {{name}}.",
      unknown:
        "The status page of {{maker}} cannot be read right now, so there is no history here either.",
    },
    since: "Since {{time}}",
    readAt: "Source: {{maker}} status page, {{time}}",
    openSource: "Open the official status page",
    lastProblem: "Last reported problem: {{time}}",
    lag: "Still not working for you? Official pages can lag behind.",
    steps: "Try these four steps",
    affected: "Affected: {{parts}}",
    answeredHour: "{{maker}} models answered here within the last hour.",
    answeredDay: "{{maker}} models answered here within the last 24 hours.",
    answeredNote: "That says nothing about the {{name}} app.",
    alternative: {
      title: "Keep working meanwhile",
      titleIdle: "Need an answer now?",
      sameMaker:
        "{{model}} on {{app}} is a {{maker}} model too. It has answered since the problem began.",
      other: "{{model}} on {{app}} reads text and pictures and writes code.",
      answeredHour: "The model answered within the last hour.",
      free: "Free to try, no account needed.",
      button: "Ask {{model}} now",
    },
    daysTitle: "The last {{days}} days",
    daysSummary: "Days with a reported problem: {{count}} of {{days}}",
    pickDay: "Choose a day to see what was reported.",
    incidentsTitle: "What {{maker}} reported",
    noIncidents: "Nothing in the last {{days}} days.",
    ongoing: "Still open",
    took: "Closed {{duration}} after the report",
    solved: "Solved",
    tips: {
      title: "Is it only you?",
      privateWindow:
        "Open {{name}} in a private window. If it works there, sign out and in again or delete the cookies of the site.",
      network:
        "Switch from Wi-Fi to mobile data and turn off your VPN. If that helps, your network is the cause.",
      device:
        "Try the app instead of the website, or the other way round. Often only one of them is affected.",
      newChat:
        "Start a new chat. A very long chat can fail while a new one works.",
    },
    source: {
      title: "Where this comes from",
      body: "Our server reads the public status feed of {{maker}} at most once a minute. The state above is what {{maker}} says, not our guess.",
      gemini:
        "Google reports Gemini on its Workspace dashboard. A fault of the private Gemini app can be missing there.",
    },
    listTitle: "Are other AIs down?",
    listIntro:
      "What each maker says about its own service. The bars show the last {{days}} days.",
  },
  fields: {
    overall: "Overall",
    checkedAt: "Last check",
    components: "Components",
    incidents: "Incidents",
  },
  probe: {
    title: "Run the status probe",
    titleShort: "Status probe",
    description:
      "Checks the website, the database and the AI chat once and saves the result for the status page. Runs every 5 minutes on its own.",
    dryRun: "Dry run",
    dryRunHint: "Check only. Save nothing.",
    checks: "Checks",
    aiTurns: "AI answers (30 min)",
    aiFailures: "Failed AI answers (30 min)",
    pruned: "Old checks deleted",
    saved: "Saved",
    submit: "Run probe",
    success: "Probe finished",
    taskDescription:
      "Every 5 minutes: check the website, the database and the AI chat for the status page.",
  },
  incidentCreate: {
    title: "Post an incident",
    titleShort: "New incident",
    description:
      "Tell users about an outage, a slowdown or planned maintenance. It shows on the status page right away, with your message as the first update.",
    submit: "Post incident",
    success: "Incident posted",
  },
  incidentUpdate: {
    title: "Update an incident",
    titleShort: "Incident update",
    description:
      "Add a step to the incident timeline. 'Resolved' closes it; any other state opens it again.",
    submit: "Post update",
    success: "Update posted",
  },
  incident: {
    id: "Incident",
    title: "Headline",
    titleHint: "What users notice, in a few words.",
    impact: "Impact",
    impactHint:
      "Minor: slower or partly broken. Major: not usable. Maintenance: planned work.",
    components: "Affected",
    componentsHint: "Which parts of the service are hit.",
    componentsKeepHint: "Leave empty to keep the current list.",
    state: "State",
    stateHint: "Where the work stands.",
    message: "Message",
    messageHint: "What happened and what users can do. Shown publicly.",
    startsAt: "Start",
    startsAtHint:
      "Empty means now. A maintenance window in the future is saved as scheduled.",
  },
  widget: {
    loading: "Loading status…",
    latency: "{{ms}} ms",
    yes: "Yes",
    no: "No",
    overall: {
      operational: "All systems operational",
      degraded: "Some systems are slow or partly down",
      down: "Outage in progress",
      maintenance: "Maintenance in progress",
    },
    checkedAt: "Last check {{time}}",
    noProbeYet: "No automatic check has run yet.",
    openIncidents: "Current incidents",
    components: "Components",
    postIncident: "Post incident",
    addUpdate: "Add update",
    uptime: "{{percent}}% uptime",
    noUptime: "No uptime data yet",
    historyLabel: "Daily state over the last {{days}} days",
    daysAgo: "{{days}} days ago",
    today: "Today",
    pastIncidents: "Past incidents (30 days)",
    noIncidents: "No incidents in the last 30 days.",
    since: "since {{from}}",
    lasted: "{{from}} to {{to}}",
  },
  errors: {
    validation: {
      title: "Check your input",
      description: "Some fields are missing or invalid.",
    },
    network: {
      title: "Connection problem",
      description: "The request did not reach the server. Try again.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to change the status page.",
    },
    forbidden: {
      title: "Not allowed",
      description: "Only admins can post incidents or run the probe.",
    },
    notFound: {
      title: "Incident not found",
      description: "This incident does not exist.",
    },
    server: {
      title: "Status not available",
      description: "The status could not be loaded or saved. Try again.",
    },
    unknown: {
      title: "Something went wrong",
      description: "An unexpected error happened. Try again.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes first.",
    },
    conflict: {
      title: "Changed meanwhile",
      description: "Someone else changed this incident. Reload and try again.",
    },
  },
};
