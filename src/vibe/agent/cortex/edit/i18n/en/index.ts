export const translations = {
  patch: {
    title: "Edit File",
    titleShort: "Edit File",
    description:
      "Edit part of a file. Always provide path. To replace matching text, use find and replace together. To replace a range of lines, use startLine, endLine, and newContent together. The file must already exist; to create a file, call cortex-write.",
    dynamicTitle: "Edited {{path}}",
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
        description: "Start at this line number",
      },
      endLine: {
        label: "To Line",
        description: "End at this line number",
      },
      newContent: {
        label: "New Content",
        description: "Put this instead of those lines",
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
