export const translations = {
  tag: "Outreach",
  pacing: {
    title: "Outreach pacing",
    titleShort: "Send limits",
    description:
      "See UTC send counts, the bounce window and the remaining room for outreach.",
  },
  verify: {
    title: "Verify outreach address",
    titleShort: "Verify address",
    description:
      "Check opt-outs and previous bounces. Enable live checks to query the recipient’s mail server.",
  },
  cold: {
    title: "Send an outreach batch",
    titleShort: "Send batch",
    description:
      "Preview a queue of first emails, or send the reviewed queue with live checks.",
  },
  followup: {
    title: "Send outreach follow-ups",
    titleShort: "Send follow-ups",
    description:
      "Preview a follow-up queue, or send it after checking the original messages and replies.",
  },
  run: "Run",
  configMissing:
    "Configure the private outreach directory and mailbox on the runner host.",
  queueMissing: "Check the queue name and optional verification cache path.",
  fields: {
    address: "Email address",
    live: "Check the mail server live",
    source: "Queue file or folder name",
    execute: "Send the reviewed queue",
    skip: "Slugs to skip, separated by spaces or commas",
    scheduled: "Only run on the queue’s UTC date",
    stopFile: "Stop file path within the outreach directory",
    overdueFirstTouch: "Additional eligible first-touch date (UTC)",
    verificationCache: "Verification cache path within the outreach directory",
    coldSent: "First emails sent today",
    followupsSent: "Follow-ups sent today",
    coldReserved: "First emails awaiting delivery confirmation",
    followupsReserved: "Follow-ups awaiting delivery confirmation",
    bounced: "Bounces recorded today",
    verified: "Verified addresses in the window",
    verifiedBounced: "Verified addresses that bounced",
    allSent: "Addresses sent to in the window",
    allBounced: "Addresses that bounced in the window",
    coldMode: "First-email send status",
    coldCap: "Daily first-email cap",
    followupCap: "Daily follow-up cap",
    followupOpen: "Follow-up capacity available",
    status: "Verification status",
    reason: "Reason",
    result: "Wave result",
    queued: "Queue entries",
    ready: "Eligible in preview",
    skipped: "Skipped",
    sent: "Sent",
    held: "Held for mail provider",
    deferred: "Deferred",
    sentCopyFailures: "Sent copies not filed",
    crmFailures: "CRM touches not recorded",
  },
  status: {
    verified: "Verified",
    unverified: "Unverified",
    fail: "Rejected",
  },
  reason: {
    syntax: "Invalid email address",
    optOut: "Recipient opted out",
    junk: "Placeholder or automated address",
    bounced: "Prior address or domain bounce",
    cache: "From the verification cache",
    offline: "No current cached result",
    dnsUnavailable: "DNS lookup unavailable",
    noMx: "Domain has no mail exchanger",
    parked: "Parked or forwarding mail exchanger",
    confirmed: "Mail server confirmed the address",
    nonexistent: "Mail server rejected the mailbox",
    catchAll: "Catch-all domain",
    inconclusive: "Mail server gave no conclusive answer",
    domainHold: "Mail provider is on hold",
  },
  mode: {
    open: "Open",
    verifiedOnly: "Verified addresses only",
    trickle: "Limited wave for verified addresses",
    coldCap: "Daily first-email cap reached",
    hardStop: "First emails paused because of bounces",
    trickleCap: "Wave limit reached",
  },
  result: {
    complete: "Finished",
    stopped: "Stopped",
    sendLockBusy:
      "A sender holds the lock or an older Python wave is still running.",
    followupCap: "Daily follow-up cap reached",
    hourlyCap: "Hourly mailbox cap reached",
    mailboxUnavailable: "Mailbox or suppression checks unavailable",
    deliveryUncertain:
      "Delivery uncertain. Check the sent log before resuming.",
    ledgerUncertain: "Mail accepted, but the sent log needs reconciliation.",
  },
  errors: {
    validation: {
      title: "Invalid input",
      description: "Check the highlighted fields",
    },
    unauthorized: {
      title: "Not signed in",
      description: "Sign in as admin",
    },
    forbidden: {
      title: "Admins only",
      description: "Outreach tools need the admin role",
    },
    notFound: {
      title: "Not found",
      description: "That entry does not exist",
    },
    conflict: {
      title: "Conflict",
      description: "The entry changed meanwhile, reload and retry",
    },
    server: {
      title: "Server error",
      description: "Could not complete the request",
    },
    network: {
      title: "Network error",
      description: "Request did not reach the server",
    },
    unknown: {
      title: "Unknown error",
      description: "Something unexpected failed",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes first",
    },
  },
  success: {
    title: "Done",
    description: "Saved",
  },
};
