export const translations = {
  upload: {
    title: "Upload File",
    description: "Put a file from your device into a folder.",
    folder: "Folder",
    file: "File",
    tooLarge: "Larger than allowed",
  },
  post: {
    title: "Write File",
    titleShort: "Write File",
    description:
      "Save a file under /documents/ or /memories/. Give it a path and content.",
    dynamicTitle: "Saved: {{path}}",
    plannedTitle: "Save {{path}}",
    status: {
      loading: "Writing...",
      done: "Saved",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Path",
        description:
          "Where to save. Use your locale's root (e.g. /dokumente/ for DE, /dokumenty/ for PL). Example: /documents/notes/ideas.md. Use hyphens in place of % or _.",
      },
      content: {
        label: "Content",
        description: "What to write (markdown)",
      },
      createParents: {
        label: "Create Folders",
        description: "Make missing folders along the way",
      },
    },
    submitButton: {
      label: "Save",
      loadingText: "Saving...",
    },
    response: {
      path: { content: "Path" },
      size: { text: "Size" },
      created: { text: "New File" },
      updated: { text: "Updated" },
      updatedAt: { content: "Updated" },
      revisionId: { content: "Revision" },
      diff: { content: "What changed" },
      pinned: { text: "Pinned" },
      pinFits: { text: "Fits the prompt" },
      note: { content: "Pin note" },
      downloadUrl: { content: "Download link" },
      content: { content: "Content" },
    },
    errors: {
      invalidFilePath:
        "Use a short file path with named folders. Leave out repeated dots and control characters.",
      pathWildcards: "Replace any % characters in the file path with hyphens.",
      pathNeedsFileName:
        "Add a file name to the folder path, such as notes.md.",
      skillNotFound:
        "No skill has this file name. Create the skill with skill-create first, then write its file.",
      outsideWritableRoots:
        "This path is outside writable Cortex folders. Write under {{documentsRoot}} or {{memoriesRoot}}.",
      readOnlyMount:
        "This Cortex folder is read-only. Write under {{documentsRoot}} or {{memoriesRoot}} instead.",
      validation: { title: "Bad Input", description: "Check path and content" },
      network: { title: "Offline", description: "Can't reach server" },
      unauthorized: { title: "Not Logged In", description: "Log in first" },
      forbidden: {
        title: "Read-Only",
        description: "This path is read-only",
      },
      notFound: {
        title: "Missing Folder",
        description: "Parent folder doesn't exist",
      },
      server: { title: "Server Error", description: "Something broke" },
      unknown: { title: "Error", description: "Something went wrong" },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "Save or discard first",
      },
      conflict: {
        title: "Already Exists",
        description: "Something's already there",
      },
    },
    success: {
      title: "Saved",
      description: "File saved",
    },
  },
};
