export const translations = {
  category: "Chat",
  tags: {
    threads: "Threads",
  },
  patch: {
    title: "Rename Thread",
    titleShort: "Rename Thread",
    description: "Update the title and preview of a chat thread",
    container: {
      title: "Rename Thread",
      description: "Set a new title or preview for the thread",
    },
    threadId: {
      label: "Thread ID",
      description: "ID of the thread to rename",
    },
    threadTitle: {
      label: "Title",
      description: "New title for the thread",
      placeholder: "Enter thread title...",
    },
    preview: {
      label: "Preview",
      description: "Short description or preview text for the thread",
      placeholder: "Enter preview text...",
    },
    userRequested: {
      label: "User asked for this title",
      description:
        "Set true only when the user explicitly asked for this title or named the thread in this chat. The title then stays until the user asks again. Leave it out for titles you choose yourself.",
    },
    response: {
      threadId: {
        content: "Thread ID",
      },
      title: {
        content: "Title",
      },
      preview: {
        content: "Preview",
      },
      updatedAt: {
        content: "Updated At",
      },
      note: {
        content: "Note",
      },
    },
    errors: {
      validation: {
        title: "Invalid input",
        description:
          "Check that threadId is a valid UUID and at least one field is provided",
        noActiveThread: "No active thread in the stream context",
        folderUnresolved: "Could not resolve the thread's folder",
        titleRequired: "This conversation has no title yet. Send a title.",
      },
      unauthorized: {
        title: "Not signed in",
        description: "Sign in to rename threads",
      },
      forbidden: {
        title: "Access denied",
        description: "You don't have permission to rename this thread",
      },
      notFound: {
        title: "Thread not found",
        description: "No thread exists with this ID",
        detail: "Thread not found: {{threadId}}",
      },
      server: {
        title: "Server error",
        description: "Failed to rename the thread",
        detail: "Server Error: {{error}}",
      },
      network: {
        title: "Network error",
        description: "Could not reach the server",
      },
      unknown: {
        title: "Unknown error",
        description: "Something went wrong",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "There are unsaved changes",
      },
      conflict: {
        title: "Conflict",
        description: "The thread was modified by someone else",
        titleSetByUser:
          "The user chose this title. Keep it. Rename only when the user asks for a new title, then set userRequested to true.",
      },
    },
    unchanged: {
      kept: 'Nothing changed: no new title or preview text was sent. The title stays "{{title}}".',
      untitled:
        "Nothing changed: no title was sent, and this conversation has no title yet.",
    },
    success: {
      title: "Thread renamed",
      description: "The thread title and preview have been updated",
    },
    backButton: {
      label: "Cancel",
    },
    submitButton: {
      label: "Save",
      loadingText: "Saving...",
    },
    dynamicTitle: "Rename Thread: {{title}}",
  },
};
