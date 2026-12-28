export const translations = {
  post: {
    title: "Clean Up Search Rows",
    titleShort: "Clean Up",
    description:
      "Count or remove Cortex search rows whose chat, file, skill or task no longer exists.",
    status: { loading: "Working...", done: "Done" },
    tags: { cortex: "Cortex" },
    fields: {
      dryRun: {
        label: "Only count",
        description:
          "Shows what would go and changes nothing. Switch off to remove the rows.",
      },
    },
    submitButton: { label: "Start", loadingText: "Working..." },
    response: {
      done: "Removed",
      counted: "Counted, nothing removed",
      chats: "Chats deleted",
      uploads: "Files deleted",
      results: "Search and generation messages deleted",
      skills: "Skills deleted",
      tasks: "Tasks deleted",
      renamed: "Given today's chat name",
      earlierNames: "Second rows under an earlier name",
      unsure: "Kept, not certain or still needed",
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
        description: "Another clean-up is running",
      },
    },
    success: {
      title: "Done",
      description:
        "Count or remove Cortex search rows whose chat, file, skill or task no longer exists.",
    },
  },
};
