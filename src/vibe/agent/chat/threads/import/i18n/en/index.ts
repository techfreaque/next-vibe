export const translations = {
  category: "Chat",
  tags: {
    threads: "Threads",
    import: "Import",
  },
  enums: {
    source: {
      chatgpt: "ChatGPT",
      claude: "Claude",
    },
  },
  post: {
    title: "Import chat history",
    titleShort: "Import chats",
    description:
      "Import your ChatGPT or Claude history from their export file (conversations.json). Every conversation becomes a private thread in one folder, with original timestamps. Importing the same file again skips what is already here. Free, no AI calls.",
    intro: "Bring your ChatGPT and Claude history. Keep talking, uncensored.",
    supported:
      "Upload conversations.json from your export. Zip files are not read: unzip first.",
    howTo: {
      title: "Get your export",
      chatgpt:
        "ChatGPT: Settings, Data controls, Export data. Open the mail link, unzip, pick conversations.json.",
      claude:
        "Claude: Settings, Privacy, Export data. Open the mail link, unzip, pick conversations.json.",
      privacy:
        "Everything lands in your private folder. Images and files show as a short note, nothing gets fetched.",
    },
    conversations: {
      label: "Export file (conversations.json)",
      description:
        "ChatGPT or Claude conversations.json. Format is detected automatically. Up to 50 MB.",
      validation: {
        required: "Pick your conversations.json file",
        tooLarge: "File too large. The limit is 50 MB.",
      },
    },
    picker: {
      prompt: "Drop conversations.json here, or choose a file",
      choose: "Choose file",
      change: "Change file",
      clear: "Remove file",
    },
    response: {
      source: { content: "Source" },
      folderId: { content: "Folder ID" },
      folderUrl: { content: "Open folder" },
      imported: { content: "Conversations imported" },
      duplicates: { content: "Already imported" },
      messages: { content: "Messages imported" },
      failed: { content: "Skipped (empty or failed)" },
      remaining: { content: "Left for the next run" },
    },
    folderName: "Imported from {{source}}",
    untitled: "Imported chat",
    placeholders: {
      image: "[Image not imported]",
      attachment: "[Attachment not imported: {{name}}]",
      attachmentUnnamed: "[Attachment not imported]",
      truncated: "[Message shortened on import]",
    },
    result: {
      imported: "Imported from {{source}}: {{count}}. They are yours now.",
      nothingNew:
        "Nothing new. Everything from this {{source}} file is already here.",
      stats:
        "Messages imported: {{messages}}. Conversations already here: {{duplicates}}. Conversations skipped: {{failed}}.",
      remaining:
        "Conversations left: {{remaining}}. Upload the same file again to import the rest.",
      openFolder: "Open imported chats",
      importAnother: "Import another file",
    },
    backButton: { label: "Back" },
    submitButton: {
      label: "Import",
      loadingText: "Importing...",
    },
    success: {
      title: "Import done",
      description: "Your chat history is in your private folder",
    },
    errors: {
      validation: {
        title: "Invalid file",
        description: "Check the file and try again",
      },
      tooLarge: "File too large. The limit is 50 MB.",
      zip: "That is the zip archive. Unzip it and upload conversations.json.",
      invalidJson: "This file is not valid JSON. Upload conversations.json.",
      unknownFormat:
        "No ChatGPT or Claude conversations found. Upload conversations.json from the export.",
      network: {
        title: "Network Error",
        description: "Could not reach the server. Try again.",
      },
      unauthorized: {
        title: "Sign in required",
        description: "Sign in to import your chat history",
      },
      forbidden: {
        title: "Forbidden",
        description: "You cannot import chats here",
      },
      notFound: {
        title: "Not Found",
        description: "Import target not found",
      },
      server: {
        title: "Import failed",
        description: "We could not import your chats. Try again later.",
      },
      unknown: {
        title: "Unknown Error",
        description: "An unexpected error occurred",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "You have unsaved changes",
      },
      conflict: {
        title: "Import running",
        description:
          "An import is already running for your account. Wait for it to finish.",
      },
    },
  },
};
