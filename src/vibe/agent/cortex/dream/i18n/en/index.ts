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
  post: {
    title: "Tidy Memories",
    titleShort: "Memory run",
    description:
      "Reads what is new in the chats and files of the person and updates their memories. Runs as their scheduled task.",
    favoriteId: "Favorite with the model",
    subFolderId: "Folder for the chats of the run",
    text: "What it told",
    creditCost: "Credits spent",
    memoryRun: "What it read and changed",
    failed: "The memory run did not finish.",
    taskOnly:
      "A memory run only starts from its task: on schedule, or when you run the task yourself.",
    done: "Memory run finished",
  },
};
