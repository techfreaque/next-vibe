export const translations = {
  post: {
    title: "Preview a File Change",
    titleShort: "Preview",
    description:
      "Show what an edit, a new text, a delete or a move would do to a Cortex file. Changes nothing.",
    tags: { cortex: "Cortex" },
    status: { loading: "Loading preview...", done: "Preview ready" },
    fields: {
      change: { label: "Change" },
      path: { label: "Path" },
      to: { label: "New path" },
      find: { label: "Text to replace" },
      replace: { label: "New text" },
      startLine: { label: "First line" },
      endLine: { label: "Last line" },
      newContent: { label: "New lines" },
      content: { label: "New file text" },
      recursive: { label: "Include folder contents" },
    },
    response: {
      path: { content: "Path" },
      files: { content: "Files" },
      fileCount: { content: "Number of files" },
      isNew: { content: "New file" },
      diff: { content: "Changes" },
      problem: { content: "Why nothing would change" },
    },
    modes: { edit: "Edit", write: "Write", delete: "Delete", move: "Move" },
    submit: "Show preview",
    widget: {
      newFile: "New file",
      unchanged: "The text stays as it is.",
      deleteCount: "Files that will be deleted: {{count}}",
      moveCount: "Files that will be moved: {{count}}",
      showAll: "Show all ({{count}})",
      showLess: "Show less",
      more: "{{count}} more are not listed here.",
      adjust: "Adjust",
      hide: "Hide fields",
      failed:
        "The preview could not be loaded. The fields below show what was requested.",
    },
    problems: {
      missing: "This file does not exist. Approving changes nothing.",
      noMatch:
        "The text to replace is not in the file. Approving changes nothing.",
      needsRecursive:
        "This is a folder, and its contents were not included. Approving deletes nothing.",
      targetTaken: "The new place is already taken. Approving moves nothing.",
    },
    errors: {
      validation: {
        title: "Validation Error",
        description: "The preview could not be loaded.",
      },
      network: {
        title: "Network Error",
        description: "The preview could not be loaded.",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "The preview could not be loaded.",
      },
      forbidden: {
        title: "Forbidden",
        description: "The preview could not be loaded.",
      },
      notFound: {
        title: "Not Found",
        description: "The preview could not be loaded.",
      },
      server: {
        title: "Server Error",
        description: "The preview could not be loaded.",
      },
      unknown: {
        title: "Unknown Error",
        description: "The preview could not be loaded.",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "The preview could not be loaded.",
      },
      conflict: {
        title: "Conflict",
        description: "The preview could not be loaded.",
      },
    },
    success: { title: "Preview ready", description: "Nothing was changed" },
  },
};
