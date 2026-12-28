export const translations = {
  post: {
    title: "Use a memory file as a rule in every chat",
    titleShort: "Pin",
    dynamicTitle: "Use {{path}} as a rule in every chat",
    unpinTitle: "Stop using {{path}} as a rule in every chat",
    description:
      "Load a memory file in every chat as a rule, or stop loading it. The text of the file does not need a header line.",
    tags: { cortex: "Cortex" },
    status: { loading: "Saving...", done: "Saved" },
    fields: {
      path: {
        label: "File",
        description: "File under /memories",
        placeholder: "/memories/context/preferences.md",
      },
      pinned: {
        label: "Load in every chat",
        description:
          "On: the file is a rule in every chat. Off: it stays saved, but is no longer a rule.",
      },
    },
    response: {
      path: { content: "File" },
      pinned: { text: "Pinned" },
      pinFits: { text: "Fits the prompt" },
      note: { content: "Pin note" },
    },
    submitButton: {
      label: "Save",
      loadingText: "Saving...",
    },
    errors: {
      invalidPath: "Only files under /memories can be pinned.",
      validation: {
        title: "Invalid file",
        description: "This path cannot be pinned",
      },
      network: {
        title: "No connection",
        description: "The change was not saved. Check your connection.",
      },
      unauthorized: {
        title: "Sign in first",
        description: "Sign in to change your rules",
      },
      forbidden: {
        title: "Not allowed",
        description: "You cannot change this file",
      },
      notFound: {
        title: "File not found",
        description: "There is no file at this path",
      },
      server: {
        title: "Not saved",
        description: "The server could not save the change",
      },
      unknown: {
        title: "Not saved",
        description: "Something unexpected went wrong",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "Save or discard your changes first",
      },
      conflict: {
        title: "Conflict",
        description: "The file changed at the same time. Try again.",
      },
    },
    success: {
      title: "Saved",
      description: "New messages use the change right away",
    },
  },
};
