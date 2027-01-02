export const translations = {
  patch: {
    title: "Edit File",
    titleShort: "Edit File",
    description:
      "Change part of an existing file: find names the text that is there now, replace the text that takes its place. Use cortex-write to create a file or replace the whole file.",
    dynamicTitle: "Edited {{path}}",
    plannedTitle: "Edit {{path}}",
    status: {
      loading: "Editing...",
      done: "Edited",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Path",
        description: "Which file to edit",
      },
      find: {
        label: "Find",
        description:
          "Exact text copied from this file as cortex-read shows it, long enough to fit only one place. File previews in your instructions are shortened and joined with ·, so they never match",
      },
      replace: {
        label: "Replace",
        description:
          "What stands there afterwards. Empty deletes the text. To insert something, repeat the text from find and add the new text to it",
      },
      replaceAll: {
        label: "Change all places",
        description:
          "Only when every place with this text shall change, for example a name. Otherwise a text that is there more than once is refused with the places",
      },
    },
    submitButton: {
      label: "Apply",
      loadingText: "Applying...",
    },
    response: {
      path: { content: "Path" },
      size: { text: "Size" },
      replacements: { text: "Changes" },
      updatedAt: { content: "Updated" },
      revisionId: { content: "Revision" },
      diff: { content: "What changed" },
      pinned: { text: "Pinned" },
      pinFits: { text: "Fits the prompt" },
      note: { content: "Pin note" },
    },
    errors: {
      validation: {
        title: "Bad Input",
        description: "Check path and find/replace",
      },
      network: { title: "Offline", description: "Can't reach server" },
      unauthorized: { title: "Not Logged In", description: "Log in first" },
      forbidden: { title: "No Access", description: "Can't edit this" },
      notFound: {
        title: "Not Found",
        description: "File doesn't exist",
        noSuchName:
          "Nothing was changed: {{path}} does not exist, and no file in {{roots}} is named {{name}}.\n\nTo create it, call {{writeTool}} with this path and the whole content. To find an existing file, call {{listTool}}.",
        existingFiles:
          "Existing files nearby. To edit an existing file, copy its exact path.\n{{files}}",
        findPath:
          "Nothing was changed: the file does not exist.\n\nUse {{listTool}} to locate it, then retry with the full path.",
        candidates:
          "Nothing was changed: {{path}} does not exist.\n\nFiles of the same name elsewhere: {{candidates}}. If you mean one of them, edit it with its full path. To create {{path}}, call {{writeTool}} with the whole content.",
      },
      findNotFoundFile:
        'Text not found: "{{snippet}}" in {{path}}. Nothing was changed. The whole file now:\n{{text}}\nCopy the text you want to change from here into find.',
      findNotFoundClosest:
        'Text not found: "{{snippet}}" in {{path}}. Nothing was changed. The closest place in the file now:\n{{closest}}\nCopy the text you want to change from here into find.',
      findMany:
        "This text is in {{path}} {{count}} times. Nothing was changed. Copy more of the text around the right place into find so that it fits only there, or send replaceAll true to change every place. The places:\n{{places}}",
      tooLarge:
        "{{path}} is too large to edit here. Nothing was changed. Change it with a command, for example sed.",
      notText:
        "{{path}} is not UTF-8 text, an edit would damage it. Nothing was changed. Change it with a command.",
      findNotFound:
        'Text not found: "{{snippet}}" in {{path}}. Nothing was changed. Read the file with cortex-read, then retry with the exact text.',
      server: { title: "Server Error", description: "Something broke" },
      unknown: { title: "Error", description: "Something went wrong" },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "Save or discard first",
      },
      conflict: {
        title: "Conflict",
        description: "File changed while editing",
      },
    },
    success: {
      title: "Edited",
      description: "Changes saved",
    },
  },
};
