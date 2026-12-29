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
      path: {
        label: "Path",
        description:
          "For deletion, enter a Cortex path, a Cortex link, or the media URL of a saved copy.",
      },
      to: { label: "New path" },
      find: { label: "Text to replace" },
      replace: { label: "New text" },
      replaceAll: { label: "Change all places" },
      content: { label: "New file text" },
      recursive: { label: "Include folder contents" },
      instanceId: { label: "Instance" },
      threadId: { label: "Chat" },
    },
    response: {
      eligibility: { content: "Deletion eligibility" },
      path: { content: "Path" },
      files: { content: "Files" },
      fileCount: { content: "Number of files" },
      isNew: { content: "New file" },
      diff: { content: "Changes" },
      instance: { content: "Instance" },
      problem: { content: "Why nothing would change" },
    },
    modes: { edit: "Edit", write: "Write", delete: "Delete", move: "Move" },
    submit: "Show preview",
    widget: {
      onInstance: "On {{instance}}",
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
    eligibility: {
      eligible: "Ready to move to the trash.",
      confirmationRequired: "Deletion requires your confirmation.",
      confirmationUnavailable:
        "Confirmation is required. This caller cannot ask for it.",
      blocked: "Protection blocks deletion for this caller.",
      needsProposal: "The assistant must propose this deletion first.",
    },
    protection: {
      confirm: "Assistants need confirmation for {{path}}.",
      block: "Assistants cannot delete {{path}}.",
    },
    problems: {
      invalidPath: "Enter a valid Cortex path or a reference to a saved copy.",
      root: "This top-level folder stays. You can delete items inside it.",
      readOnly: "This location is read-only.",
      alreadyDeleted: "This item is already in the trash or has been erased.",
      ambiguousMedia:
        "Several Cortex files point to this media. Use the exact Cortex path of the copy you want.",
      mount:
        "Check this item in its own location. This preview covers Cortex documents and memories.",
      unreachable:
        "The file is on {{instance}}, and that instance did not show its content. The change is not visible here. If you approve, it is made there anyway.",
      missing: "This file does not exist. Approving changes nothing.",
      noMatch:
        "The text to replace is not in the file. Approving changes nothing.",
      notUnique:
        "The text to replace is in the file more than once. Approving changes nothing.",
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
