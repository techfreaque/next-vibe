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
    metaTitle: "System status",
    metaDescription:
      "Live state of the website, the database and the AI chat, 90 days of uptime and every incident with its timeline.",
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
