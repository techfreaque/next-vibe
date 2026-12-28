export const translations = {
  get: {
    title: "Active rules",
    titleShort: "Active rules",
    description:
      "Which of your pinned files a chat really loaded, from the record of its last message. Without a chat: what the next message will load.",
    tags: { cortex: "Cortex" },
    status: { loading: "Checking rules...", done: "Rules checked" },
    fields: {
      threadId: {
        label: "Chat",
        description:
          "ID of the chat. Leave empty to see what a new chat loads.",
      },
    },
    state: {
      sent: "These rules were included in the request.",
      next: "Nothing was recorded for this chat yet. This is what the next message will load.",
      upcoming: "This is what the next message will load.",
      changed:
        "Your pinned files have changed since. The next message uses the new state.",
      none: "No rules. Pin a file in Cortex to load it in every chat.",
      ruleChanged: "Changed since",
    },
    response: {
      recordedAt: { content: "Recorded" },
      fromRecord: { text: "From the record" },
      changed: { text: "Changed since" },
      note: { content: "Note" },
      path: { content: "File" },
      fits: { text: "Loaded whole" },
      chars: { content: "Characters" },
    },
    submitButton: { label: "Show", loadingText: "Checking rules..." },
    errors: {
      validation: {
        title: "Invalid chat",
        description: "This is not a chat ID",
      },
      network: {
        title: "No connection",
        description: "Check your connection and try again",
      },
      unauthorized: {
        title: "Sign in first",
        description: "Sign in to see your rules",
      },
      forbidden: {
        title: "Not allowed",
        description: "You cannot see these rules",
      },
      notFound: {
        title: "Not found",
        description: "This chat does not exist",
      },
      server: {
        title: "Not loaded",
        description: "The server could not load the rules",
      },
      unknown: {
        title: "Not loaded",
        description: "Something unexpected went wrong",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "Save or discard your changes first",
      },
      conflict: {
        title: "Conflict",
        description: "Try again",
      },
    },
    success: {
      title: "Rules loaded",
      description: "These are the rules of this chat",
    },
  },
};
