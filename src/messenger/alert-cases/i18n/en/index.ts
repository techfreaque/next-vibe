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
    normal: "normal: {{value}}",
    cause: "Most likely cause",
    steps: "What to do",
    done: "Already done: {{step}}",
    undo: "To undo: {{how}}",
    ifNothing: "If nobody does anything",
    next: "Next mail",
    nextOpen: "Only when it gets worse, has a new cause or is solved.",
    nextSolved: "None. This case is closed.",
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
