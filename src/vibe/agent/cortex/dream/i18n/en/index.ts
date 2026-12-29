export const translations = {
  get: {
    title: "What the Last Memory Run Did",
    titleShort: "Last memory run",
    description:
      "What the AI read and changed in your memories last time, with undo.",
    tags: { cortex: "Cortex" },
    status: { loading: "Loading...", done: "Loaded" },
    response: { last: { content: "Last run" } },
    none: "No memory run has read anything yet.",
    errors: {
      validation: {
        title: "Validation Error",
        description: "The last memory run could not be loaded.",
      },
      network: {
        title: "Network Error",
        description: "The last memory run could not be loaded.",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "The last memory run could not be loaded.",
      },
      forbidden: {
        title: "Forbidden",
        description: "The last memory run could not be loaded.",
      },
      notFound: {
        title: "Not Found",
        description: "The last memory run could not be loaded.",
      },
      server: {
        title: "Server Error",
        description: "The last memory run could not be loaded.",
      },
      unknown: {
        title: "Unknown Error",
        description: "The last memory run could not be loaded.",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "The last memory run could not be loaded.",
      },
      conflict: {
        title: "Conflict",
        description: "The last memory run could not be loaded.",
      },
    },
    success: {
      title: "Loaded",
      description:
        "What the AI read and changed in your memories last time, with undo.",
    },
  },
};
