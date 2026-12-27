export const translations = {
  post: {
    title: "Check all files",
    titleShort: "Check files",
    description:
      "Check every file of a folder, or all of Cortex. The server hands over the text of the files in batches, keeps one finding per file and counts them. Send your findings back to get the next batch, until nothing is open.",
    tags: { cortex: "Cortex" },
    status: { loading: "Checking...", done: "Checked" },
    fields: {
      path: {
        label: "Folder",
        description:
          "Folder to check. / covers memories, documents, skills, favorites and tasks. Leave it out to go on with the open check.",
      },
      findings: {
        label: "Findings",
        description:
          'One entry per file you have checked. status: "finding" with what you found, or "clean" when there is nothing to report.',
      },
      findingsFrom: {
        label: "Findings from number",
        description: "Read the stored findings from this position on.",
      },
      restart: {
        label: "Start over",
        description: "Drop earlier findings and check every file again.",
      },
    },
    state: {
      complete: "All {{total}} files are checked.",
      open: "{{done}} of {{total}} files are checked. Still open: {{open}}.",
    },
    view: {
      complete: "All {{total}} files are checked",
      open: "{{done}} of {{total}} files are checked",
      findings: "Findings",
      findingsOfStep: "Found in this step",
      noFindings: "Nothing found.",
      notChecked: "Not checked",
      more: "and {{count}} more",
    },
    rejected: {
      empty:
        'A finding needs a text. If there is nothing to report, send status "clean".',
      partly: "Only partly read. Read the rest first.",
      changed: "The file changed after you read it. Read it again.",
      unread: "Not read in this chat yet.",
      missing: "There is no such file in this folder.",
      unreadable: "The file could not be read.",
    },
    next: {
      check:
        'Check the files below, then call {{call}}: one entry for every file, status "finding" with your text, or status "clean" when there is nothing to report. The answer hands you the next files. A file with page.next goes on in the next call; send its finding once you have all of it.',
      owed: 'You already have the text of these files. Send what is missing: {{call}}, one entry for every file, status "finding" with your text, or status "clean" when there is nothing to report. If a text is no longer in front of you, read it again with {{read}}.',
      complete:
        "Every file is checked. Now answer the user: the findings and what follows from them. The user can open the check in the chat and see every finding.",
      unreadable:
        "The files that are still open cannot be read. Tell the user which ones and answer with what you have.",
    },
    response: {
      filesDone: { content: "Checked" },
      filesTotal: { content: "Files" },
      complete: { text: "All checked" },
      note: { content: "State" },
      next: { content: "Next step" },
      content: { content: "Text" },
      file: { content: "File" },
      read: { text: "Read" },
      reason: { content: "Reason" },
      finding: { content: "Finding" },
    },
    errors: {
      onlyInChat: "Files can only be checked in a chat.",
      notCounted:
        "This folder is not counted. Choose /, /memories, /documents, /skills, /favorites or /tasks.",
      validation: {
        title: "Invalid request",
        description: "Check the folder and the findings",
      },
      network: {
        title: "No connection",
        description: "The findings were not saved. Check your connection.",
      },
      unauthorized: {
        title: "Sign in first",
        description: "Sign in to check your files",
      },
      forbidden: {
        title: "Not allowed",
        description: "You cannot check these files",
      },
      notFound: { title: "Not found", description: "There is no such folder" },
      server: {
        title: "Not saved",
        description: "The server could not save the findings",
      },
      unknown: {
        title: "Not saved",
        description: "Something unexpected went wrong",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "Save or discard your changes first",
      },
      conflict: { title: "Conflict", description: "Try again" },
    },
    success: {
      title: "Saved",
      description: "The findings are kept with this chat",
    },
  },
};
