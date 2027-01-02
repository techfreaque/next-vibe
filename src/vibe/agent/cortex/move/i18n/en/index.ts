export const translations = {
  post: {
    title: "Move",
    titleShort: "Move File",
    description: "Move or rename a file or folder.",
    dynamicTitle: "{{from}} → {{to}}",
    plannedTitle: "Move {{from}} → {{to}}",
    status: {
      loading: "Moving...",
      done: "Moved",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      from: {
        label: "From",
        description: "Current path",
      },
      to: {
        label: "To",
        description: "New path",
      },
    },
    submitButton: {
      label: "Move",
      loadingText: "Moving...",
    },
    response: {
      from: { content: "From" },
      to: { content: "To" },
      nodesAffected: { text: "Moved" },
    },
    errors: {
      destinationExists:
        "{{to}} already exists, so nothing was moved. Choose another name, or delete that file first if it should be replaced.",
      sourceNotFound:
        "Nothing exists at {{from}}. Copy the exact path from cortex-list.",
      samePath: "Source and target are the same path: {{from}}.",
      invalidPath:
        "{{from}} or {{to}} is not a valid path. Send two full paths without repeated dots or control characters.",
      notAllowed:
        "{{from}} cannot move to {{to}}. Only files in writable folders move, and only within the same area.",
      validation: { title: "Bad Input", description: "Check both paths" },
      network: { title: "Offline", description: "Can't reach server" },
      unauthorized: { title: "Not Logged In", description: "Log in first" },
      forbidden: { title: "No Access", description: "Can't move this" },
      notFound: {
        title: "Not Found",
        description: "Nothing at the source path",
      },
      server: { title: "Server Error", description: "Something broke" },
      unknown: { title: "Error", description: "Something went wrong" },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "Save or discard first",
      },
      conflict: {
        title: "Blocked",
        description: "Something's already at the destination",
      },
    },
    success: {
      title: "Moved",
      description: "Done",
    },
  },
};
