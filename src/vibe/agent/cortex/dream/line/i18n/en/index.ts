export const translations = {
  post: {
    title: "Decide About a Line From Others",
    titleShort: "Line from others",
    description:
      "Take over what a mail, a page or an answer said into your own notes, or remove it.",
    tags: { cortex: "Cortex" },
    status: { loading: "Saving...", done: "Saved" },
    fields: {
      id: { label: "Line" },
      choice: { label: "What to do" },
    },
    choices: { fact: "That's right", deleted: "Remove", open: "Undo" },
    buttons: {
      keep: "Still true",
      outdated: "No longer true, remove",
      adopt: "Add to my notes",
      discard: "Discard",
    },
    response: { state: { content: "Decision" } },
    states: { fact: "In your notes", deleted: "Removed" },
    gone: "This line is no longer there.",
    errors: {
      validation: {
        title: "Validation Error",
        description: "Your choice could not be saved.",
      },
      network: {
        title: "Network Error",
        description: "Your choice could not be saved.",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "Your choice could not be saved.",
      },
      forbidden: {
        title: "Forbidden",
        description: "Your choice could not be saved.",
      },
      notFound: {
        title: "Not Found",
        description: "Your choice could not be saved.",
      },
      server: {
        title: "Server Error",
        description: "Your choice could not be saved.",
      },
      unknown: {
        title: "Unknown Error",
        description: "Your choice could not be saved.",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "Your choice could not be saved.",
      },
      conflict: {
        title: "Conflict",
        description: "Your choice could not be saved.",
      },
    },
    success: {
      title: "Saved",
      description:
        "Take over what a mail, a page or an answer said into your own notes, or remove it.",
    },
  },
};
