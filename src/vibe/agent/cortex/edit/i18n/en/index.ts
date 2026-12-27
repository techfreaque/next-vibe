export const translations = {
  patch: {
    title: "Edit File",
    titleShort: "Edit File",
    description:
      "Edit part of an existing file. Always give its path. Send find and replace together for a text change, or startLine, endLine, and newContent together for a line range. Use cortex-write to create a file or replace the whole file.",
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
          "Exact text copied from the file as cortex-read shows it, in this file. File previews in your instructions are shortened and joined with ·, so they never match. Every match is replaced (no replace_all flag needed)",
      },
      replace: {
        label: "Replace",
        description: "Replace it with this",
      },
      startLine: {
        label: "From Line",
        description:
          "First line to replace. Always send endLine with it; use the same number to replace one line.",
      },
      endLine: {
        label: "To Line",
        description:
          "Last line to replace, inclusive. Required with startLine; use the same number as startLine for one line.",
      },
      newContent: {
        label: "New Content",
        description:
          "Replacement text for a line range. Provide startLine and endLine with newContent. For a whole file, use cortex-write.",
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
          "There is no file named {{name}} in {{roots}}. To create it, call {{writeTool}} with path {{path}}. To find an existing file, call {{listTool}}.",
        existingFiles:
          "Files already in this folder include the paths below. To edit an existing file, copy its exact path.\n{{files}}",
        findPath:
          "File not found. Use {{listTool}} to locate it, then retry with the full path.",
        candidates:
          "There is no file at {{path}}. Files named {{name}}: {{candidates}}. Edit again with the full path you mean.",
      },
      findNotFoundClosest:
        'Text not found: "{{snippet}}" in {{path}}. Closest lines in the file now:\n{{closest}}\nRetry with the exact text from these lines, or replace them with startLine {{startLine}} and endLine {{endLine}}.',
      findNotFound:
        'Text not found: "{{snippet}}" in {{path}}. Read the file with cortex-read, then retry with the exact text.',
      lineRangeOutOfBounds:
        "Line range {{startLine}}-{{endLine}} is out of bounds. The file has {{lineCount}} lines.",
      missingEditStrategy:
        "Provide either find + replace, or startLine + endLine + newContent. Received: {{provided}}. For a whole-file replacement, use {{writeTool}}.",
      noParamsProvided: "nothing",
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
