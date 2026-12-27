export const translations = {
  mail: {
    subject: "Daily free-tier cap reached {{percent}}",
    hourly: "Free tier: {{trigger}}",
    full: "Hourly allowance exhausted",
    refused: "Requests refused by the hourly limit",
    step: "Current release step exhausted",
    reopen: "Requests waited for the next hour",
    usage: "{{used}} of {{cap}} shared daily credits used ({{percent}}).",
    checked: "Checked at {{time}} UTC.",
    reset: "Daily allowance resets at {{time}} UTC.",
    cost: "Estimated provider cost: {{used}} used, {{cap}} at the cap.",
    coverage:
      "Provider prices are recorded for {{priced}} of {{total}} credits. The rest are estimated at the standard rate before markup.",
    raise: "To raise the daily cap, run {{command}}.",
    top: "Largest consumers by credits",
    pools: "Pools",
    users: "Signed-in accounts",
    leads: "Visitors",
    consumers: "{{group}} with recorded spend: {{count}}",
    effect:
      "When the daily cap is full, guests and accounts without paid credits can use their remaining free balance again after the reset. Paid credits still work.",
    early:
      "A request can be refused sooner if its estimated cost exceeds the remaining allowance.",
    slots: "Hourly slots (UTC), released in {{steps}} steps",
    elapsed: "First recorded crossing or refusal after {{minutes}} min",
    refusals: "Refusals",
    stepWait: "Waits for the next step",
    reopenWait: "Waits for the next hour",
  },
  quotaAlertTitle: "Free-tier quota alert",
  action: "Check quota",
  description:
    "Thea emails the ops team when free-tier spend reaches 80% or 100% of the daily cap.",
  alertsSent: "Alerts sent",
  success: {
    title: "Quota check complete",
    description: "The check finished successfully.",
  },
  errors: {
    failed: {
      title: "Quota check failed",
      description: "Check the server logs for the cause.",
    },
  },
};
