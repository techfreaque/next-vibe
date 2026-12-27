export const translations = {
  post: {
    title: "Propose Changes",
    titleShort: "Proposal",
    description:
      "Show the user which files you want to change, move or delete, before you do it. Needed to delete or move files the user did not name, or to change more than five of them. After the user confirms, make the changes with the usual tools.",
    dynamicTitle: "Approved: {{count}} files",
    plannedTitle: "Change {{count}} files",
    status: { loading: "Waiting...", done: "Approved" },
    tags: { cortex: "Cortex" },
    fields: {
      changes: {
        label: "Files",
        description:
          "Every file you want to change, move or delete, with its full path and in a few words what happens to it. New files need no approval.",
      },
    },
    submitButton: { label: "Approve", loadingText: "Saving..." },
    response: {
      approved: { content: "Approved files" },
      note: {
        content: "Note",
        text: "The user approved these files. Make the changes now.",
      },
    },
    action: { change: "Change", delete: "Delete", move: "Move" },
    notConfirmed:
      "Only the user can approve this list. Nothing was changed. If another assistant gave you this task, end with the list of files and changes, so that it can propose them in the user's chat.",
    errors: {
      validation: {
        title: "Check the list",
        description: "The list of files is missing or not valid.",
      },
      network: { title: "Offline", description: "Can't reach the server." },
      unauthorized: { title: "Not logged in", description: "Log in first." },
      forbidden: {
        title: "Not allowed",
        description: "You can't do this here.",
      },
      notFound: { title: "Not found", description: "The file does not exist." },
      server: {
        title: "Server error",
        description: "Something broke. Try again.",
      },
      unknown: { title: "Error", description: "Something went wrong." },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "Save or discard them first.",
      },
      conflict: {
        title: "Conflict",
        description: "The files changed in the meantime.",
      },
    },
    success: {
      title: "Approved",
      description: "The assistant can make these changes.",
    },
  },
};
