export const translations = {
  post: {
    title: "Protect Cortex Path",
    titleShort: "Protect",
    dynamicTitle: "Protect: {{path}}",
    description:
      "Set AI write protection for a Cortex file or folder. Protected paths block AI edits or require explicit confirmation in chat.",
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
          "None allows AI edits. Confirm requires approval in chat. Block denies all AI edits.",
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
      confirm: "Confirm in chat",
      block: "Blocked for AI",
    },
    submitButton: {
      label: "Save Protection",
      loadingText: "Saving...",
    },
    errors: {
      aiForbidden:
        "AI tools cannot change Cortex protection settings. Only the user can change protection.",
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
