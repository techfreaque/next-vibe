export const translations = {
  category: "Notifications",
  tags: {
    notifications: "notifications",
    list: "list",
    unread: "unread",
    read: "read",
  },
  enums: {
    type: {
      paymentRunApproval: "Payment run to approve",
      taskComplete: "Task finished",
      taskFailed: "Task failed",
      earning: "Earning",
      dreamerResult: "Dreamer result",
      creditLow: "Credits low",
      system: "System",
      contractNotice: "Contract notice due",
      contractEnding: "Contract ending",
      waitsForApproval: "Waiting for approval",
      paymentRunReturned: "Payment run sent back",
    },
  },
  // Copy per type. Rendered in the recipient's own locale when the
  // notification is created. {{params}} come from the event source.
  templates: {
    paymentRunApproval: {
      body: "Check amounts and accounts, then approve it or send it back.",
      title: "Payment run {{name}} waits for you",
    },
    taskComplete: {
      title: "{{name}} finished",
      body: "Your background task is done. Open the result.",
    },
    taskFailed: {
      title: "{{name}} failed",
      body: "Your background task hit an error. Open it to see why.",
    },
    earning: {
      title: "You earned {{amount}} credits",
      body: "Commission from your referral's payment on {{date}}. Now spendable.",
    },
    dreamerResult: {
      title: "{{name}} has a result",
      body: "Your Dreamer run finished.",
    },
    creditLow: {
      title: "Credits running low",
      body: "{{amount}} credits left. Top up before your next run stalls.",
    },
    system: {
      title: "{{name}}",
      body: "",
    },
    contractNotice: {
      title: "{{name}}: notice deadline ahead",
      body: "You have {{amount}} days left to give notice, renegotiate or let it renew.",
    },
    contractEnding: {
      title: "{{name}} ends soon",
      body: "The notice deadline has passed. The contract ends in {{amount}} days.",
    },
    waitsForApproval: {
      title: "{{name}} waits for your OK",
      body: "A run in the background wants to use a tool. Open the chat, then allow or reject it.",
    },
    fallbackTaskName: "Background task",
    paymentRunReturned: {
      title: "Payment run {{name}} came back",
      body: "Change what is needed and send it again. {{note}}",
    },
  },
  list: {
    get: {
      title: "Notifications",
      titleShort: "Notifications",
      description: "Work and account updates, with the newest unread first.",
      emptyTitle: "No notifications",
      emptyHint: "New updates will appear here.",
      markAllRead: "Mark all read",
      unread: "Unread",
      search: "Search notifications",
      status: "Read status",
      inboxUnread: "All unread in your inbox",
      group: "Notification group",
      teamUnread: "New from the team",
      team: "Team work",
      technical: "Technical updates",
      markAllConfirm:
        "Mark every notification in your inbox as read, including ones outside this view?",
      cancel: "Cancel",
      markedAll: "All notifications marked as read",
      response: {
        notifications: {
          id: "ID",
          type: "Type",
          title: "Title",
          body: "Message",
          link: "Link",
          read: "Read status",
          readState: "Read",
          createdAt: "Received",
        },
        unreadCount: "Unread",
      },
    },
  },
  record: {
    title: "Notification",
    description: "Read the notification and open the linked work.",
    openResult: "Open linked work",
    openContract: "Open contract",
  },
  unreadCount: {
    get: {
      title: "Unread notification count",
      titleShort: "Unread count",
      description: "How many notifications you have not opened yet.",
      response: {
        unreadCount: "Unread notifications",
      },
    },
  },
  read: {
    post: {
      title: "Mark notifications read",
      titleShort: "Mark read",
      description:
        "Mark one notification, or all of them, as read. Send an id or all=true.",
      id: {
        label: "Notification ID",
        description: "The notification to mark read",
      },
      all: {
        label: "Mark everything read",
        description: "Clear the whole unread list",
      },
      response: {
        updatedCount: "Marked read",
      },
      submit: {
        label: "Mark read",
        loading: "Updating...",
      },
    },
  },
  bell: {
    label: "Notifications",
    empty: "You are all caught up.",
    markAllRead: "Mark all read",
    viewAll: "View all",
    loading: "Loading...",
    unreadBadge: "{{count}} unread notifications",
  },
  errors: {
    validation: {
      title: "Validation Error",
      description: "Send a notification id, or all=true",
    },
    network: {
      title: "Network Error",
      description: "Network connection error",
    },
    unauthorized: {
      title: "Unauthorized",
      description: "Sign in to see your notifications",
    },
    forbidden: {
      title: "Forbidden",
      description: "Access forbidden",
    },
    notFound: {
      title: "Not Found",
      description: "Notification not found",
    },
    serverError: {
      title: "Server Error",
      description: "Internal server error occurred",
      detail: "Something broke on our end: {{error}}",
    },
    unknown: {
      title: "Unknown Error",
      description: "An unknown error occurred",
    },
    unsavedChanges: {
      title: "Unsaved Changes",
      description: "You have unsaved changes",
    },
    conflict: {
      title: "Conflict",
      description: "Notification state conflict",
    },
    idOrAllRequired: "Send a notification id, or all=true.",
  },
  success: {
    title: "Success",
    description: "Operation completed successfully",
  },
};
