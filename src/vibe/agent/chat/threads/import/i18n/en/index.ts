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
      "Choose a ZIP export or conversations.json from ChatGPT or Claude. Your chats go into a private folder with their original timestamps. You can import the same file again without creating duplicates.",
    intro: "Bring your ChatGPT and Claude history. Keep talking, uncensored.",
    supported: "ZIP exports and conversations.json are supported.",
    howTo: {
      title: "Get your export",
      chatgpt:
        "ChatGPT: In Settings, open Data Controls and request a data export. Download the file from the email.",
      claude:
        "Claude: In Settings, open Privacy and request a data export. Download the file from the email.",
      privacy:
        "Your chats go into a private folder. Images and attachments appear as text notes. We delete the uploaded file after processing it.",
    },
    conversations: {
      label: "Chat export file",
      description:
        "The file and the conversation data inside a ZIP can each be up to {{limit}} MiB.",
      validation: {
        required: "Choose a ZIP export or conversations.json.",
        tooLarge: "The file or its conversation data exceeds {{limit}} MiB.",
      },
    },
    picker: {
      prompt: "Drop an export here or choose a file",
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
    uploading: "Uploading file… {{percent}}%",
    result: {
      skippedNames: "Skipped conversations",
      unnamed: "Untitled conversation {{position}}",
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
      invalidZip:
        "This ZIP could not be opened. Download the export again or choose conversations.json.",
      missingConversations:
        "This ZIP contains no conversations.json file. Choose the export from ChatGPT or Claude.",
      validation: {
        title: "Invalid file",
        description: "Check the file and try again",
      },
      tooLarge: "The file or its conversation data exceeds {{limit}} MiB.",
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
