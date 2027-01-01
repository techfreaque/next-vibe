export const translations = {
  title: "Alerts",
  description:
    "What is wrong right now, why, and what to do about it. Solved cases stay here with their history.",
  empty: "No alerts",
  fields: {
    state: "State",
    kind: "Topic",
    id: "Case ID",
    limit: "How many",
  },
  enums: {
    kind: {
      freePool: "Free credits",
      payment: "Payments and fraud",
      provider: "AI providers",
      finance: "Sales and margin",
      system: "App and servers",
      signups: "Sign-ups and abuse",
      model: "AI models",
      apiAccess: "Locked API accounts",
    },
    state: {
      open: "Open",
      solved: "Solved",
    },
    event: {
      opened: "Started",
      worse: "Got worse",
      newCause: "New cause",
      solved: "Solved",
    },
  },
  mail: {
    note: "Note",
    normal: "normal: {{value}}",
    cause: "Most likely cause",
    causeCounted: "Cause",
    steps: "What to do",
    done: "Already done: {{step}}",
    undo: "To undo: {{how}}",
    ifNothing: "If nobody does anything",
    next: "Next mail",
    nextOpen: "Only when it gets worse, has a new cause or is solved.",
    nextSolved: "None. This case is closed.",
  },
  close: {
    title: "Close an alert",
    description:
      "Ends an open alert when you decided and nothing is left to do. The note stays in its history and goes out with the last mail.",
    note: "What did you decide?",
    notePlaceholder: "Checked: one real person, keep the payments.",
    submit: "Close alert",
    done: "Alert closed",
    gone: "This alert is closed already or does not exist.",
  },
  check: {
    title: "Check open alerts",
    description:
      "Closes alerts that are over and sends the mails that could not leave.",
    closed: "Closed",
    waiting: "Mails that waited",
  },
  widget: {
    history: "History",
    details: "Details",
  },
  errors: {
    validation: {
      title: "Check your input",
      description: "One of the filters has a value that does not exist.",
    },
    network: {
      title: "No connection",
      description: "The alerts could not be loaded. Try again.",
    },
    access: {
      title: "No access",
      description: "Only administrators can see the alerts.",
    },
    server: {
      title: "Alerts could not be loaded",
      description: "Try again in a moment.",
    },
  },
};
