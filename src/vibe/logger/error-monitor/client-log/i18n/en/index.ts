export const translations = {
  category: "System",

  enums: {
    level: {
      error: "Error",
      warn: "Warning",
    },
  },

  post: {
    title: "Report client error",
    titleShort: "Log error",
    description: "Save a browser error or warning in the error log.",
    tags: {
      monitoring: "Monitoring",
    },
    fields: {
      level: {
        label: "Level",
        description: "Log level: error or warn",
      },
      message: {
        label: "Message",
        description: "Error message",
        placeholder: "Something went wrong",
      },
      metadata: {
        label: "Metadata",
        description: "Additional structured context",
      },
    },
    response: {
      ok: {
        title: "Accepted",
      },
      notice: {
        title: "Notice for the person",
      },
      noticeClose: {
        title: "Label of the close button",
      },
    },
    changedFile: {
      text: "Something on your network changed a file of this page, so part of it does not work. A content filter, antivirus program, VPN or ad blocker can do this. Turn it off for this site or use another network, then reload the page.",
      close: "Close",
    },
    success: {
      title: "Logged",
      description: "Client error persisted",
    },
    errors: {
      validation: {
        title: "Validation Error",
        description: "Invalid request",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required",
      },
      forbidden: {
        title: "Forbidden",
        description: "Access denied",
      },
      notFound: {
        title: "Not Found",
        description: "Resource not found",
      },
      network: {
        title: "Network Error",
        description: "Network error occurred",
      },
      server: {
        title: "Server Error",
        description: "Failed to persist error log",
      },
      unknown: {
        title: "Unknown Error",
        description: "An unknown error occurred",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        titleChanges: "Unsaved Changes",
        description: "You have unsaved changes",
      },
      conflict: {
        title: "Conflict",
        description: "Data conflict occurred",
      },
    },
  },
};
