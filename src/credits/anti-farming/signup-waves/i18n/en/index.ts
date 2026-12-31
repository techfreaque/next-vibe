export const translations = {
  title: "Automated signup waves",
  titleShort: "Signup waves",
  description:
    "Accounts from an automated signup wave share one monthly free allowance. Bought credits stay with each account and nobody is blocked.",
  submit: "Run",
  fields: {
    dryRun: {
      label: "Preview only",
      description: "Shows what would change without changing it",
    },
    lookbackDays: {
      label: "Days to look back",
      description: "Waves older than this stay as they are",
    },
    undo: {
      label: "Undo a wave",
      description:
        "Wave ID. Its accounts get their own free allowance back and the rule leaves this wave alone from then on",
    },
  },
  result: {
    wave: "Wave",
    accounts: "Accounts",
    inUse: "In real use",
    alreadyShared: "Already sharing",
    toPool: "To pool",
    none: "No automated signup wave in this period.",
    preview: "Preview, nothing changed",
    pooled: "Accounts pooled",
    released: "Accounts released",
    undone: "Accounts undone",
  },
  success: {
    title: "Done",
    description:
      "Accounts from an automated signup wave share one monthly free allowance. Bought credits stay with each account and nobody is blocked.",
  },
  mail: {
    subject: "{{count}} automated signups: {{wave}}",
    summary:
      "{{count}} accounts from one automated wave so far. This is the only mail about it, later accounts appear in the tool and in the daily report.",
    effect:
      "They share one monthly free allowance. They get their signup code and no other mail: no welcome, no newsletter, no signup alert for each. An account that pays or is used on two days leaves the wave.",
    action:
      "Check that no real person is in it. If one is, undo the wave there.",
  },
  errors: {
    validation: {
      title: "Invalid input",
      description: "Check the number of days and the wave ID.",
    },
    access: {
      title: "Admins only",
      description: "Sign in with an admin account.",
    },
    notFound: {
      title: "No pooled wave with this ID",
      description: "Run a preview to see the wave IDs.",
    },
    server: {
      title: "Signup waves could not be processed",
      description: "The server log names the cause.",
    },
  },
};
