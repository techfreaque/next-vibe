import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/en";

export const translations = {
  ...analyticsTranslations,
  providerOpsMail: {
    outage: "{{model}} is failing through {{provider}}",
    outageEvidence:
      "{{count}} failed requests recorded in {{hours}} hours with no confirmed completion on this route.",
    outageConcurrency: "Upstream HTTP 429. Concurrent request limit reached.",
    outageContext:
      "HTTP 400. The request exceeded the provider’s context window.",
    outageWorker: "HTTP 546. The provider reached its worker limit.",
    outageStream: "The upstream response ended with a stream error.",
    outageHttp: "The provider returned HTTP {{status}}.",
    action: "What to do",
    dailySpend: "Daily spend",
    dailyCap: "Daily cap",
    remaining: "Remaining",
    impact: "Impact",
    zone: "Time zone",
    creditAmount: "{{amount}} credits",
    capHit: "{{provider}} key hit its daily cap",
    lowBalance: "{{provider}} balance could not cover a request",
    reached: "{{provider}} key at {{percent}} of its {{cap}} daily cap",
    statusCap:
      "At {{date}}, a request hit the provider’s 429 spend cap (api_key_usd_limit).",
    statusPayment:
      "At {{date}}, the provider refused one request’s credit authorization (402 insufficient_balance).",
    spent: "Ledger spend through {{provider}} today: {{amount}}.",
    recorded: "Recorded Gab quota use today: {{credits}}.",
    gab: "Gab /v1/credits at alert time: {{total}} total ({{plan}} monthly + {{purchased}} purchased).",
    gabUnknown: "Gab /v1/credits at alert time: unavailable.",
    reported:
      "Reported {{provider}} balance: {{available}} available{{required}}.",
    required: " (request required up to {{amount}})",
    unavailable: "unavailable",
    consequence:
      "At the cap, the provider returns 429 until 00:00 UTC. /v1 requests return 503 model_overloaded, and chat turns on affected models fail.",
    unexpected:
      "No daily cap is configured for this key in PROVIDER_DAILY_CAPS. Remove the cap in the provider dashboard.",
    raiseCap:
      "Raise the cap in the provider dashboard, then update PROVIDER_DAILY_CAPS (currently {{cap}} per day) in {{file}}.",
    compare:
      "Compare the request authorization with the account balance to investigate credit eligibility or in-flight reservations.",
    retry:
      "New requests skip {{provider}} briefly and then retry it. Models with another route switch routes, and requests to other affected models fail without a charge.",
    topup:
      "Raise the automatic top-up threshold and amount above the largest reservation, or add funds now.",
    checked: "Checked at {{date}}.",
    usage:
      "Ledger spend through {{provider}} today: {{spent}} of {{cap}} ({{percent}}).",
    ledger:
      "The ledger uses recorded provider cost where available and otherwise uses the listed price before markup. The provider’s counter can run ahead.",
  },
  category: "API",
  tags: {
    api: "API",
    reliability: "Reliability",
  },

  get: {
    title: "API reliability",
    titleShort: "API reliability",
    description:
      "Success rate, latency and failure classes of /v1 requests, per model and per API key.",
    hours: "Window (hours)",
    since: "Since",
    empty: "No /v1 requests in this window.",
    successRateHint:
      "Success rate leaves out client errors (bad request, missing key, no credits).",
    totals: {
      requests: "Requests",
      ok: "Succeeded",
      successRate: "Success rate",
      p50Ms: "p50 total",
      p95Ms: "p95 total",
      ttftP50Ms: "p50 first token",
      ttftP95Ms: "p95 first token",
      latency: "p50 / p95 total",
      firstToken: "p50 / p95 first token",
      credits: "Credits billed",
    },
    sections: {
      models: "Per model",
      keys: "Per API key",
      errors: "Failures by class",
    },
    columns: {
      model: "Model",
      provider: "Provider",
      key: "API key",
      user: "Account",
      requests: "Requests",
      successRate: "Success",
      p50Ms: "p50",
      p95Ms: "p95",
      ttftP50Ms: "p50 first token",
      ttftP95Ms: "p95 first token",
      retries: "Retries",
      topErrorClass: "Top failure",
      status: "Status",
      errorClass: "Class",
      errorCode: "Code",
      count: "Count",
      credits: "Credits",
    },
    success: {
      title: "Report loaded",
      description: "/v1 outcomes for the selected window.",
    },
  },

  cleanup: {
    title: "Delete old /v1 outcome rows",
    titleShort: "Outcome cleanup",
    description:
      "Deletes /v1 request outcome rows older than the retention period.",
    taskName: "/v1 outcome cleanup",
    taskDescription:
      "Daily: deletes /v1 request outcome rows past the retention period.",
    deleted: "Rows deleted",
    retentionDays: "Retention (days)",
    success: {
      title: "Cleanup done",
      description: "Old outcome rows were deleted.",
    },
  },

  capAlert: {
    title: "Provider daily cap alert",
    titleShort: "Cap alert",
    description:
      "Mails ops when a provider key reaches 80% or 100% of its daily spend cap. One mail per provider, threshold and UTC day.",
    taskName: "Provider daily cap alert",
    taskDescription:
      "Every 15 minutes: compares today's ledger spend per provider with its daily key cap.",
    alertsSent: "Alerts sent",
    providersChecked: "Providers checked",
    success: {
      title: "Caps checked",
      description: "Provider spend was compared with the daily caps.",
    },
  },

  errors: {
    validation: {
      title: "Invalid input",
      description: "Check the values and try again.",
    },
    network: {
      title: "Network error",
      description: "The request did not reach the server.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in as an admin to continue.",
    },
    forbidden: {
      title: "No access",
      description: "Admins only.",
    },
    notFound: {
      title: "Not found",
      description: "Nothing found.",
    },
    server: {
      title: "Server error",
      description: "The outcome data could not be loaded or changed.",
    },
    unknown: {
      title: "Unknown error",
      description: "Something unexpected happened.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes first.",
    },
    conflict: {
      title: "Conflict",
      description: "The data changed in the meantime.",
    },
  },
  figures: {
    title: "API reliability",
    description:
      "How many API requests came in, how many succeeded and how long they took.",
    requests: "API requests",
    successRate: "API requests that succeeded",
    slowRequests: "95% of API requests finish within",
    firstToken: "95% of API answers start within",
    overTime: "API requests over time",
    byModel: "API requests by model",
    succeeded: "Succeeded",
    failed: "Failed",
    callerError: "Caller's mistake",
  },
};
