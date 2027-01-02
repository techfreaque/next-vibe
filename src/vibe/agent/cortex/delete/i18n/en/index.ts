export const translations = {
  delete: {
    title: "Delete",
    titleShort: "Delete File",
    description:
      "Move a file or folder to the trash. The user can get it back from there. Skills and files on a connected machine are gone for good.",
    dynamicTitle: "Deleted {{path}}",
    plannedTitle: "Delete {{path}}",
    status: {
      loading: "Deleting...",
      done: "Deleted",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Path",
        description:
          "Exact Cortex path. Use cortex-preview with change=delete to check a path, Cortex link, or media URL first.",
      },
      recursive: {
        label: "Include Contents",
        description: "Also delete everything inside",
      },
    },
    submitButton: {
      preview: "Preview deletion",
      label: "Delete",
      loadingText: "Deleting...",
    },
    response: {
      path: { content: "Path" },
      usedIn: { content: "Still linked in" },
      nodesDeleted: { text: "Deleted" },
    },
    errors: {
      invalidPath:
        "This path is invalid. Use {{listTool}} to find the exact path to the item you want to delete.",
      recursiveRequired:
        "Deleting a folder requires also deleting its contents. Set recursive to true only if you intend to delete everything inside.",
      validation: { title: "Bad Input", description: "Check the path" },
      network: { title: "Offline", description: "Can't reach server" },
      unauthorized: { title: "Not Logged In", description: "Log in first" },
      rootFolder:
        "{{path}} is a top-level folder and stays. Delete the files and folders inside it: {{listTool}} shows them.",
      readOnly:
        "{{path}} is read-only and cannot be deleted. Only files and folders in your memories and documents can be deleted.",
      forbidden: { title: "No Access", description: "Can't delete this" },
      notFoundAt:
        "Nothing is at that path. List its folder with cortex-list and use a path it returns.",
      notFoundSimilar: "Nothing is at {{path}}. These look like it: {{paths}}",
      notFound: { title: "Not Found", description: "Nothing at this path" },
      server: { title: "Server Error", description: "Something broke" },
      unknown: { title: "Error", description: "Something went wrong" },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "Save or discard first",
      },
      conflict: {
        title: "Not Empty",
        description: "Folder has stuff in it - use Include Contents",
      },
    },
    success: {
      title: "Deleted",
      description: "In the trash",
    },
  },
};
