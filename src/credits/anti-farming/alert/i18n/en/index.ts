export const translations = {
  cases: {
    wave: {
      subject: "{{count}} automated sign-ups on {{day}}",
      summary:
        "A script made {{count}} accounts on {{day}}. There were {{all}} sign-ups that day, {{normal}} is normal.",
      ifNothing:
        "Nothing more happens. The accounts share one allowance, and buying still works.",
    },
    limits: {
      subject: "Free credit limits hit {{count}} times in an hour",
      summary:
        "In one hour, {{count}} attempts from {{networks}} networks ran into our free credit limits. The limits held.",
      ifNothing: "Nothing breaks. Everyone can still sign up and buy.",
    },
  },
  cause: {
    unopened:
      "Sign-up codes were asked for without our app ever running in a browser. Only a script does that.",
    pattern:
      "The accounts were made the same way within a short time: {{label}}",
    limits: "Most often: {{limit}} ({{network}}).",
  },
  limit: {
    accounts: "too many accounts on one network",
    signups: "too many sign-ups on one network",
    hosting: "too many accounts at one hosting company",
    visitors: "too many visitors on one address",
    related: "visitors who belong together share one allowance",
  },
  steps: {
    shared: {
      title: "The accounts share one free allowance",
      effect:
        "They cannot multiply the free credits. Bought credits stay with each account, and nobody is blocked.",
    },
    look: {
      title: "Check that no real people are in it",
      effect:
        "Lists the wave and how many of its accounts are in real use. Changes nothing.",
      link: "Open the waves",
    },
    undo: {
      title: "Release the wave if these are real people",
      effect:
        "Every account gets its own free allowance back, and the rule leaves this wave alone for good.",
      link: "Open the release",
    },
    report: {
      title: "Look at the networks",
      effect:
        "See whether a school or a company is among them. Changes nothing.",
      link: "Open the report",
    },
  },
  figures: {
    accounts: "Accounts",
    credits: "Free credits used",
    cost: "Cost to us",
    signups: "Sign-ups that day",
    signals: "Attempts",
    networks: "Networks",
    wave: "Wave",
  },
  tables: {
    networks: "Networks",
    limit: "Limit",
    count: "Attempts",
  },
  over: {
    subject: "Solved: {{subject}}",
    wave: "No further accounts joined. In the end, {{count}} accounts used {{credits}} free credits, which cost us {{cost}}.",
    limits: "The attempts have stopped. Nothing is left to do.",
  },
};
