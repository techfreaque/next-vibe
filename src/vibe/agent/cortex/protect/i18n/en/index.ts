export const translations = {
  post: {
    title: "Protect Cortex Path",
    titleShort: "Protect",
    dynamicTitle: "Protect: {{path}}",
    description:
      "Set AI write protection for a Cortex file or folder: block AI changes or ask in chat first. When the user says a file must never change, block it. Only the user in person can loosen protection.",
    tags: {
      cortex: "Cortex",
    },
    status: {
      loading: "Updating protection...",
      done: "Protection updated",
    },
    fields: {
      path: {
        label: "Path",
        description:
          "Cortex file or folder path (under /memories or /documents)",
        placeholder: "/documents/rules",
      },
      protectionMode: {
        label: "Protection Mode",
        description:
          "Choose “Unprotected” to allow AI edits, “Confirm” to require approval in chat, or “Locked” to prevent AI edits.",
      },
    },
    response: {
      path: {
        content: "Path",
      },
      protectionMode: {
        text: "Protection",
      },
    },
    modes: {
      none: "Unprotected",
      confirm: "Confirm",
      block: "Locked",
    },
    submitButton: {
      label: "Save Protection",
      loadingText: "Saving...",
    },
    errors: {
      invalidPath:
        "Only files and folders under /memories or /documents can be protected.",
      validation: {
        title: "Validation Error",
        description: "Invalid path or protection mode",
      },
      network: {
        title: "Network Error",
        description: "Network error while updating protection",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "Sign in to change Cortex protection",
      },
      forbidden: {
        title: "Forbidden",
        description: "You cannot change protection on this path",
      },
      notFound: {
        title: "Not Found",
        description: "Path not found",
      },
      server: {
        title: "Server Error",
        description: "Failed to update protection",
      },
      unknown: {
        title: "Unknown Error",
        description: "An unexpected error occurred",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "You have unsaved changes",
      },
      conflict: {
        title: "Conflict",
        description: "Conflict while updating protection",
      },
    },
    success: {
      title: "Protection Updated",
      description: "AI write protection has been updated for this path",
    },
  },
};
