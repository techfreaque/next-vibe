export const translations = {
  category: "Newsletter",
  tags: {
    newsletter: "Newsletter",
  },
  emailPlaceholder: "Enter your email",
  subscription: {
    unsubscribe: {
      title: "Unsubscribe",
      confirmButton: "Confirm Unsubscribe",
      success: "You have been unsubscribed",
      error: "Failed to unsubscribe",
    },
  },
  unsubscribe: {
    page: {
      title: "Unsubscribe",
      description: "Type your address, hit the button, done. No guilt trip.",
      subtitle: "Manage your newsletter subscription",
      emailProvided: {
        title: "Confirm Unsubscribe",
        description:
          "This address will stop getting our newsletter. One click.",
      },
      unsubscribeButton: "Unsubscribe",
      unsubscribing: "Unsubscribing...",
      status: {
        subscribed: "This address gets our newsletter.",
        notSubscribed: "This address is not on our list.",
      },
      subscribeText: "Changed your mind?",
      subscribeLink: "Subscribe again",
      info: {
        title: "What Happens Next",
        description: "Here's what you need to know about unsubscribing:",
        immediate: {
          title: "Instant.",
          description:
            "You'll stop receiving our newsletter emails immediately.",
        },
        resubscribe: {
          title: "Reversible.",
          description:
            "You can always subscribe again if you change your mind.",
        },
      },
      alternatives: {
        title: "Before You Go",
        description: "Consider these alternatives:",
        subscribe: "Adjust email frequency instead",
        contact: "Tell us what to fix",
      },
    },
  },
  email: {
    label: "Email Address",
    description: "The email address to unsubscribe from newsletter",
    placeholder: "user@example.com",
    unsubscribe: {
      title: "Your newsletter unsubscribe is confirmed",
      preview: "You have successfully unsubscribed from our newsletter",
      greeting: "Hello",
      confirmation:
        "Your email address {{email}} has been unsubscribed from our newsletter. You will not receive any more newsletters from us.",
      resubscribe_info:
        "Want news from unbottled.ai again later? You can subscribe to the newsletter again at any time.",
      resubscribe_button: "Subscribe to the newsletter again",
      support_message:
        "If you have any questions, please contact our support team",
      subject: "Your unsubscribe from the unbottled.ai newsletter is confirmed",
      admin_unsubscribe_notification: {
        title: "Newsletter Unsubscribe Notification",
        preview: "A user has unsubscribed from the newsletter",
        message: "A user has unsubscribed from the newsletter",
        email: "Email",
        date: "Date",
        view_dashboard: "View Dashboard",
        subject: "Newsletter Unsubscribe - Admin Notification",
      },
    },
  },
  response: {
    success: "Successfully unsubscribed from newsletter",
    message: "Success Message",
  },
  errors: {
    email_generation_failed: "Failed to generate email",
    internal: {
      title: "Internal Error",
      description:
        "An error occurred while processing your unsubscribe request",
      detail: "Unsubscribe failed: {{error}}",
    },
  },
  post: {
    title: "Newsletter Unsubscribe",
    titleShort: "Unsubscribe",
    description: "Unsubscribe from newsletter updates",
    form: {
      title: "Unsubscribe from Newsletter",
      description:
        "Enter your email address to unsubscribe from our newsletter",
    },
    response: {
      title: "Unsubscribe Response",
      description: "Newsletter unsubscribe confirmation",
    },
    errors: {
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required",
      },
      validation: {
        title: "Validation Error",
        description: "Invalid email address provided",
      },
      internal: {
        title: "Internal Error",
        description:
          "An error occurred while processing your unsubscribe request",
      },
      forbidden: {
        title: "Forbidden",
        description: "Access forbidden",
      },
    },
    success: {
      title: "Successfully Unsubscribed",
      description: "You have been unsubscribed from our newsletter",
    },
  },
  oneClick: {
    tag: "One-Click Unsubscribe",
    post: {
      title: "One-Click Unsubscribe",
      titleShort: "Unsubscribe",
      description:
        "Unsubscribe via the signed one-click link in an email header (RFC 8058)",
      container: {
        title: "One-Click Unsubscribe",
        description:
          "Called by mailbox providers. The signed token authorizes the unsubscribe.",
      },
      token: {
        label: "Token",
        description: "Signed unsubscribe token from the email",
      },
      errors: {
        invalidToken: {
          title: "Invalid link",
          description: "This unsubscribe link is invalid.",
        },
        server: {
          title: "Server Error",
          description: "Unsubscribe failed. Try again.",
        },
        validation: {
          title: "Validation Error",
          description: "Invalid token format",
        },
      },
      success: {
        title: "Unsubscribed",
        description: "You are off the list.",
      },
    },
  },
  sync: {
    failed: "Newsletter unsubscribe sync failed",
    error: "Newsletter unsubscribe sync error",
    tag: "Newsletter Sync",
    post: {
      title: "Newsletter Unsubscribe Sync",
      description: "Sync lead statuses for newsletter unsubscribes",
      container: {
        title: "Unsubscribe Sync Configuration",
        description: "Configure unsubscribe sync parameters",
      },
      fields: {
        batchSize: {
          label: "Batch Size",
          description: "Number of records to process per batch",
        },
        dryRun: {
          label: "Dry Run",
          description: "Run without making changes",
        },
      },
      response: {
        leadsProcessed: "Leads Processed",
        leadsUpdated: "Leads Updated",
        executionTimeMs: "Execution Time (ms)",
      },
      errors: {
        unauthorized: {
          title: "Unauthorized",
          description: "Authentication required",
        },
        forbidden: {
          title: "Forbidden",
          description: "Access forbidden",
        },
        server: {
          title: "Server Error",
          description: "An error occurred while syncing unsubscribes",
        },
        unknown: {
          title: "Unknown Error",
          description: "An unknown error occurred",
        },
        validation: {
          title: "Validation Error",
          description: "Invalid request parameters",
        },
      },
      success: {
        title: "Sync Complete",
        description: "Newsletter unsubscribe sync completed successfully",
      },
    },
  },
  emailTemplates: {
    unsubscribe: {
      name: "Newsletter Unsubscribe Email",
      description:
        "Confirmation email sent to users who unsubscribe from newsletter",
      category: "newsletter",
      preview: {
        email: {
          label: "Email Address",
          description: "The email address being unsubscribed",
        },
      },
    },
  },
  sms: {
    confirmation: {
      message:
        "You have successfully unsubscribed from {{appName}} newsletter. If this was a mistake, please visit our website to resubscribe.",
    },
    admin_notification: {
      message:
        "Newsletter Unsubscribe: {{email}} has unsubscribed from the newsletter.",
    },
    errors: {
      confirmation_failed: {
        title: "SMS Confirmation Failed",
        description: "Failed to send unsubscribe confirmation SMS",
      },
      admin_notification_failed: {
        title: "Admin SMS Notification Failed",
        description: "Failed to send admin notification SMS",
      },
    },
  },
};
