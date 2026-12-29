export const translations = {
  enums: {
    action: { status: "Look", count: "Count", fill: "Add", stop: "Stop" },
  },
  post: {
    title: "Fill In Missing Search Rows",
    titleShort: "Fill In Search",
    description:
      "Finds chats, files, searches and skills that Cortex search does not know yet, says what adding them costs, and adds them.",
    status: { loading: "Working...", done: "Done" },
    tags: { cortex: "Cortex" },
    widget: {
      hint: "Count first. A run adds about 100 entries per minute in the background; look again here for its progress. A stopped run goes on where it was.",
    },
    fields: {
      action: {
        label: "What to do",
        description:
          "Look at the last run, count what is missing, add it, or stop the run.",
      },
      maxCostUsd: {
        label: "Cost limit in USD",
        description:
          "The run stops before it spends more. Money already spent by the same run counts.",
      },
      force: {
        label: "Rebuild everything",
        description:
          "Drops all search vectors first and computes them again. Only after a change of the embedding model.",
      },
    },
    submitButton: { label: "Start", loadingText: "Working..." },
    state: {
      none: "No run yet",
      running: "Running",
      done: "Finished",
      stopped: "Stopped. Start again to go on.",
      costLimit: "Stopped at the cost limit. Raise it to go on.",
    },
    response: {
      state: "Done",
      filled: "Added to the search",
      counted: "Counted, nothing changed",
      accounts: "Accounts read",
      accountsTotal: "Accounts read",
      chats: "Chats",
      uploads: "Uploaded files",
      searches: "Web searches",
      gens: "Generated media",
      skills: "Skills",
      tasks: "Tasks",
      vectors: "Rows without a vector",
      copiedText: "Rows with copied text",
      failed: "Failed",
      costUsd: "Spent",
      estimatedUsd: "Estimated cost",
      limitUsd: "Limit",
    },
    errors: {
      validation: {
        title: "Bad Input",
        description: "Invalid request",
      },
      network: {
        title: "Offline",
        description: "Can't reach server",
      },
      unauthorized: {
        title: "Not Logged In",
        description: "Log in first",
      },
      forbidden: {
        title: "Admin Only",
        description: "Requires admin access",
      },
      notFound: {
        title: "Not Found",
        description: "Resource not found",
      },
      server: {
        title: "Server Error",
        description: "Embedding service failed",
      },
      unknown: {
        title: "Error",
        description: "Something went wrong",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "Save or discard first",
      },
      conflict: {
        title: "Already Running",
        description: "A backfill is already in progress",
      },
    },
    success: { title: "Done", description: "Finished" },
  },
};
