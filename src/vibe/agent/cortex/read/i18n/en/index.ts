export const translations = {
  get: {
    title: "Read File",
    titleShort: "Read File",
    description:
      "Open any of your files: notes, chats, memories, skills or tasks.",
    aiDescription:
      "Open any file - your notes, threads, memories, skills, or tasks. Download links: always show each one as a markdown link [filename](url), never in backticks or a code block. A link opens in the user's own signed-in browser (cookie login) and works there when clicked or opened in a new tab; it is not meant for fetch tools or other sessions.",
    dynamicTitle: "Read {{path}}",
    status: {
      loading: "Reading...",
      done: "Loaded",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Path",
        description:
          "Which file. Use your locale's root (e.g. /erinnerungen/ for DE, /wspomnienia/ for PL). Example: /documents/notes/ideas.md. Always the full path to a file from the root, never a folder (use cortex-list for folders) or a bare filename.",
      },
      startLine: {
        label: "Start line",
        description: "Start reading here. The first line is 1.",
      },
      startByte: {
        label: "Starting byte",
        description:
          "Use the starting byte from the previous page to continue within a line.",
      },
      maxLines: {
        label: "Max Lines",
        description:
          "Maximum lines to read. Leave blank for a full preview of a short file.",
      },
      endLine: {
        label: "End line",
        description:
          "Stop after this line, inclusive. Use it instead of maxLines.",
      },
      query: {
        label: "Search in file",
        description: "Show only the sections that match this text or regex.",
      },
      download: {
        label: "Download",
        description: "Return the file itself instead of showing it",
      },
    },
    submitButton: {
      label: "Read",
      loadingText: "Reading...",
    },
    download: {
      label: "Download the file",
    },
    missingDownload: {
      title: "File not found",
      description: "There is no file at {{path}}.",
      filesHeading: "These files are in {{folder}}:",
      noFiles: "There are no files in {{folder}}.",
      openCortex: "Open Cortex",
    },
    emptyFile: "This file is empty.",
    query: {
      matched:
        'Only the sections that match "{{query}}", best first. Leave query out to read the file.',
      noMatch:
        'Nothing matches "{{query}}". This is the file without the search.',
    },
    resolvedByName:
      "There is no file at {{requested}}. The only file with that name is {{path}}, shown here. Use this full path from now on.",
    partial: {
      tooLarge:
        "The file is larger than what is shown: this is only its beginning. Read other parts with a command, for example sed -n or tail.",
      notText:
        "This file is not UTF-8 text: some characters are shown wrong. It cannot be edited here.",
    },
    response: {
      coverage: { content: "Read in this chat" },
      path: { content: "Path" },
      content: { content: "Content" },
      size: { text: "Size" },
      truncated: { text: "Cut Short" },
      page: { content: "Page bounds", next: "Continue reading" },
      totalLines: { text: "Lines" },
      readonly: { text: "Read-Only" },
      pinned: { text: "Pinned" },
      pinFits: { text: "Fits the prompt" },
      nodeType: { text: "Type" },
      updatedAt: { content: "Updated" },
      lastChange: { content: "Last changed by" },
      link: { content: "Link for notes" },
      links: { content: "Linked files" },
      usedIn: { content: "Used in" },
      downloadUrl: { content: "Download link" },
      note: { content: "Note" },
    },
    archive: {
      missingFile: "NOT-INCLUDED.txt",
      missing: "These files could not be read and are not in this zip:",
    },
    errors: {
      endBeforeStart:
        "endLine {{endLine}} comes before startLine {{startLine}}. Send an endLine at or after startLine, or use maxLines.",
      isDirectory:
        "{{path}} is a folder. List its files with cortex-list, then read one of them.",
      pathEncoding:
        "Copy the file path from cortex-list. Use spaces as written and leave out URL escapes such as %20.",
      isDirectoryNoList:
        "{{path}} is a folder. Read one of its files by its full path.",
      pathEncodingNoList:
        "Use the file path exactly as written: keep spaces and leave out URL escapes such as %20.",
      validation: { title: "Bad Input", description: "Check the path" },
      network: { title: "Offline", description: "Can't reach server" },
      unauthorized: { title: "Not Logged In", description: "Log in first" },
      forbidden: { title: "No Access", description: "You can't read this" },
      notFound: {
        title: "Not Found",
        description: "Nothing at this path",
        noMatch:
          "There is no file at {{path}} and no file named {{name}}. Call cortex-list with path {{folder}} to see what is there, then read the exact path.",
        noMatchNoList:
          "There is no file at {{path}} and no file named {{name}}. Ask for the exact path or a copy of the file.",
        nearbyFiles:
          "No file at {{path}}. Existing files nearby. Read the exact path if one is the file you mean:\n{{files}}",
        candidates:
          "There is no file at {{path}}. Files named {{name}}: {{candidates}}. Read again with the full path you mean.",
      },
      server: { title: "Server Error", description: "Something broke" },
      unknown: { title: "Error", description: "Something went wrong" },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "Save or discard first",
      },
      conflict: { title: "Conflict", description: "Version mismatch" },
    },
    success: {
      title: "Got It",
      description: "File loaded",
    },
  },
};
