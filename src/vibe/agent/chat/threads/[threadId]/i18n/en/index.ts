export const translations = {
  category: "Chat",
  enums: {
    threadStatus: {
      active: "Active",
      archived: "Archived",
      deleted: "Deleted",
    },
  },
  config: {
    folders: {
      private: "Private Chats",
      shared: "Shared Chats",
      public: "Public Chats",
      incognito: "Incognito Chats",
      background: "Background Threads",
      remote: "Remote Chats",
    },
  },
  tags: {
    threads: "Threads",
  },
  errors: {
    not_implemented_on_native:
      "{{method}} is not implemented on native platform. Please use the web version for this operation.",
  },
  get: {
    title: "Get Chat Thread",
    titleShort: "Thread",
    description: "Retrieve a specific chat thread by ID",
    container: {
      title: "Thread Details",
      description: "View detailed thread information",
    },
    id: {
      label: "Thread ID",
      description: "Unique identifier for the thread",
      placeholder: "Enter thread ID...",
    },
    rootFolderId: {
      label: "Root Folder",
      description: "Root folder of the thread (used for client routing)",
    },
    response: {
      thread: {
        title: "Thread Details",
        description: "Complete thread information",
        id: {
          content: "Thread ID",
        },
        userId: {
          content: "User ID",
        },
        leadId: {
          content: "Lead ID",
        },
        threadTitle: {
          content: "Title",
        },
        rootFolderId: {
          content: "Root Folder ID",
        },
        folderId: {
          content: "Folder ID",
        },
        status: {
          content: "Status",
        },
        defaultModel: {
          content: "Default Model",
        },
        defaultTone: {
          content: "Default Skill",
        },
        defaultFavorite: {
          content: "Saved skill",
        },
        systemPrompt: {
          content: "System Prompt",
        },
        pinned: {
          content: "Pinned",
        },
        archived: {
          content: "Archived",
        },
        tags: {
          content: "Tags",
        },
        published: {
          content: "Published",
        },
        streamingState: {
          content: "Streaming State",
        },
        searchVector: {
          content: "Search Vector",
        },
        preview: {
          content: "Preview",
        },
        metadata: {
          content: "Metadata",
        },
        createdAt: {
          content: "Created At",
        },
        updatedAt: {
          content: "Updated At",
        },
      },
    },
    errors: {
      validation: {
        title: "Validation Error",
        description: "Invalid thread ID provided",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "You must be logged in to view threads",
      },
      forbidden: {
        title: "Forbidden",
        description: "You don't have permission to view this thread",
        accessRecovery:
          "Your account has no access to this chat, so no tool can open it. Switch to an account with access, or ask its owner for the text.",
      },
      notFound: {
        title: "Thread Not Found",
        description: "The requested thread could not be found",
      },
      server: {
        title: "Server Error",
        description: "An internal server error occurred",
        detail: "Server Error: {{error}}",
      },
      network: {
        title: "Network Error",
        description: "Unable to connect to the server",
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
        title: "Conflict",
        description: "A conflict occurred",
      },
    },
    success: {
      title: "Success",
      description: "Thread retrieved successfully",
    },
  },
  patch: {
    title: "Update Chat Thread",
    titleShort: "Update Thread",
    description: "Update an existing chat thread",
    container: {
      title: "Update Thread",
      description: "Modify thread settings",
    },
    id: {
      label: "Thread ID",
      description:
        "Exact thread ID from a thread list or a thread link. Never type one from memory. To name the current chat, use rename-thread",
      placeholder: "Enter thread ID...",
    },
    sections: {
      updates: {
        title: "Thread Updates",
        description: "Fields to update",
      },
    },
    threadTitle: {
      label: "Title",
      description: "Thread title",
      placeholder: "Enter thread title...",
    },
    rootFolderId: {
      label: "Root Folder",
      description: "Root folder of the thread (used for client routing)",
    },
    folderId: {
      label: "Folder",
      description: "Folder to place thread in",
    },
    status: {
      label: "Status",
      description: "Thread status",
    },
    defaultModel: {
      label: "Default Model",
      description: "Default AI model for this thread",
    },
    defaultTone: {
      label: "Default Skill",
      description: "Default skill for this thread",
    },
    defaultFavorite: {
      label: "Saved skill",
      description: "Saved skill whose settings this chat uses",
    },
    systemPrompt: {
      label: "System Prompt",
      description: "Custom system prompt for this thread",
    },
    pinned: {
      label: "Pinned",
      description: "Pin this thread to the top",
    },
    titleSetByUser: {
      label: "Title chosen by user",
      description:
        "On: the AI keeps this title and does not rename the thread. A new title sets it on. Turn it off to let the AI name the thread again.",
    },
    archived: {
      label: "Archived",
      description: "Archive this thread",
    },
    tags: {
      label: "Tags",
      description: "Tags for organization",
    },
    published: {
      label: "Published",
      description:
        "Make this thread publicly accessible via link (SHARED folders only)",
    },
    response: {
      thread: {
        title: "Updated Thread",
        description: "Thread details after update",
        id: {
          content: "Thread ID",
        },
        userId: {
          content: "User ID",
        },
        leadId: {
          content: "Lead ID",
        },
        threadTitle: {
          content: "Title",
        },
        rootFolderId: {
          content: "Root Folder ID",
        },
        folderId: {
          content: "Folder ID",
        },
        status: {
          content: "Status",
        },
        defaultModel: {
          content: "Default Model",
        },
        defaultTone: {
          content: "Default Skill",
        },
        systemPrompt: {
          content: "System Prompt",
        },
        pinned: {
          content: "Pinned",
        },
        archived: {
          content: "Archived",
        },
        tags: {
          content: "Tags",
        },
        published: {
          content: "Published",
        },
        searchVector: {
          content: "Search Vector",
        },
        preview: {
          content: "Preview",
        },
        metadata: {
          content: "Metadata",
        },
        createdAt: {
          content: "Created At",
        },
        updatedAt: {
          content: "Updated At",
        },
      },
    },
    errors: {
      validation: {
        title: "Validation Error",
        description: "Invalid thread data provided",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "You must be logged in to update threads",
      },
      forbidden: {
        title: "Forbidden",
        description: "You don't have permission to update this thread",
      },
      notFound: {
        title: "Thread Not Found",
        description: "The thread to update could not be found",
        detail: "Thread not found: {{threadId}}",
      },
      server: {
        title: "Server Error",
        description: "An internal server error occurred",
        detail: "Server Error: {{error}}",
      },
      network: {
        title: "Network Error",
        description: "Unable to connect to the server",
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
        title: "Conflict",
        description: "A conflict occurred while updating",
        titleSetByUser:
          "The user chose this title. Keep it. Change it only when the user asks for a new title.",
      },
    },
    success: {
      title: "Success",
      description: "Thread updated successfully",
    },
  },
  delete: {
    title: "Delete Chat Thread",
    titleShort: "Delete Thread",
    description: "Delete a chat thread",
    container: {
      title: "Delete Thread",
      description: "Permanently remove thread",
    },
    id: {
      label: "Thread ID",
      description: "Unique identifier for the thread to delete",
      placeholder: "Enter thread ID...",
      helpText: "WARNING: This action cannot be undone",
    },
    rootFolderId: {
      label: "Root Folder",
      description: "Root folder of the thread (used for client routing)",
    },
    response: {
      userId: {
        content: "Owner",
      },
      title: {
        content: "Title",
      },
      folderId: {
        content: "Folder",
      },
      status: {
        content: "Status",
      },
      preview: {
        content: "Preview",
      },
      createdAt: {
        content: "Created",
      },
      updatedAt: {
        content: "Updated",
      },
    },
    errors: {
      validation: {
        title: "Validation Error",
        description: "Invalid thread ID provided",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "You must be logged in to delete threads",
      },
      forbidden: {
        title: "Forbidden",
        description: "You don't have permission to delete this thread",
      },
      notFound: {
        title: "Thread Not Found",
        description: "The thread to delete could not be found",
        detail: "Thread not found: {{threadId}}",
      },
      server: {
        title: "Server Error",
        description: "An internal server error occurred",
        detail: "Server Error: {{error}}",
      },
      network: {
        title: "Network Error",
        description: "Unable to connect to the server",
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
        title: "Conflict",
        description: "Cannot delete thread due to existing dependencies",
      },
    },
    success: {
      title: "Success",
      description: "Thread deleted successfully",
    },
  },
  widget: {
    screenshot: {
      capture: "Capture screenshot",
      capturing: "Capturing...",
    },
  },
};
