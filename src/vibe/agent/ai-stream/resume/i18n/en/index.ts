export const translations = {
  category: "AI",
  tags: {
    streaming: "Streaming",
  },
  get: {
    title: "Resume Incognito Turn",
    titleShort: "Resume Turn",
    description:
      "Retrieve pending incognito turn messages that finished while disconnected",
    container: {
      title: "Pending Delivery",
      description: "Check for an undelivered incognito turn on this thread",
    },
    threadId: {
      label: "Thread ID",
      description: "ID of the incognito thread to resume",
    },
    onlySettled: {
      label: "Only a finished answer",
      description:
        "While the answer is still running, return its state without the messages",
    },
    response: {
      deliveryId: "Delivery ID",
      streamingState: "Streaming State",
      messages: "Delivered Messages",
    },
    errors: {
      validation: {
        title: "Validation Error",
        description: "Invalid resume request data",
      },
      network: {
        title: "Network Error",
        description: "Unable to connect to the server",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required to resume an incognito turn",
      },
      forbidden: {
        title: "Forbidden",
        description: "You can only resume your own incognito threads",
      },
      notFound: {
        title: "Not Found",
        description: "No pending delivery found",
      },
      server: {
        title: "Server Error",
        description: "Failed to retrieve pending delivery",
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
        description: "Resume conflict occurred",
      },
    },
    success: {
      title: "Delivery Retrieved",
      description: "Pending incognito turn state retrieved",
    },
  },
  post: {
    title: "Acknowledge Incognito Turn",
    titleShort: "Acknowledge Turn",
    description:
      "Confirm receipt of a delivered incognito turn and clear it from the server",
    container: {
      title: "Acknowledge Delivery",
      description: "Clear a delivered incognito turn after local persistence",
    },
    threadId: {
      label: "Thread ID",
      description: "ID of the incognito thread",
    },
    deliveryId: {
      label: "Delivery ID",
      description: "Optional delivery ID to acknowledge",
    },
    response: {
      acknowledged: "Whether a pending delivery was cleared",
    },
    errors: {
      validation: {
        title: "Validation Error",
        description: "Invalid acknowledgement data",
      },
      network: {
        title: "Network Error",
        description: "Unable to connect to the server",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required to acknowledge delivery",
      },
      forbidden: {
        title: "Forbidden",
        description: "You can only acknowledge your own incognito deliveries",
      },
      notFound: {
        title: "Not Found",
        description: "No pending delivery found",
      },
      server: {
        title: "Server Error",
        description: "Failed to acknowledge delivery",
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
        description: "Acknowledgement conflict occurred",
      },
    },
    success: {
      title: "Delivery Acknowledged",
      description: "Incognito turn delivery confirmed",
    },
  },
};
