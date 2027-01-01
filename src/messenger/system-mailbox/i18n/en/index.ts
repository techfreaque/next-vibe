export const translations = {
  attachments: {
    label: "Attachments",
    hint: "Choose or drop up to {{count}} documents or images, {{size}} total.",
    description:
      "In tools, enter file paths or stored file references (@path).",
    invalid: "Choose a supported document or image.",
    tooLarge: "Attachments may total up to {{size}}.",
    unreadable: "The attachment could not be read.",
    tooMany: "Choose up to {{count}} files.",
    remove: "Remove attachments",
  },
  dailyMail: {
    previous: "Compare with the preceding period",
    action: "Review new errors and finance alerts before acting on the totals.",
    subject: "Daily status",
    window: "Platform status, past {{hours}} h",
    generated: "Generated",
    skipped: "Skipped",
    failed: "failed",
    missing: "Missing table {{table}}",
    finance: "Finance",
    signups: "Signups",
    subscriptions: "Subscriptions",
    credits: "Credits",
    funnel: "Funnel",
    incidents: "Task incidents",
    tasks: "Cron runs",
    errors: "Production errors",
    newUsers: "New users",
    totalUsers: "Total users",
    automated: "Automated sign-ups: {{count}} (counted in new users)",
    wave: "Free credits now shared by a sign-up wave: {{count}} accounts, {{wave}}. Undo: {{command}}",
    activeSubs: "Active subscriptions",
    newSubs: "New",
    canceled: "Canceled",
    spent: "Credits spent: {{credits}} ({{events}} usage events)",
    purchased: "Credits purchased",
    visits: "Visits",
    chats: "Chats",
    signup: "Signups",
    paid: "Paid",
    retained: "Retained",
    opened: "Opened in window",
    open: "Open now",
    runs: "Runs",
    failedRuns: "Failed or timed out",
    distinct: "Distinct errors: {{count}} ({{total}} occurrences)",
    occurrences: "{{count}} occurrences",
  },
  category: "Platform Mailbox",
  tag: "Platform Mailbox",

  task: {
    description:
      "Compose the daily internal status report and mail it from the platform mailbox",
  },

  send: {
    title: "Send Platform Mail",
    titleShort: "Send Mail",
    description:
      "Send one transactional email from the platform mailbox and file it in Sent",
    container: {
      title: "Send Platform Mail",
      description:
        "One recipient, one message. Stored in the Sent folder after delivery.",
    },
    fields: {
      to: {
        label: "Recipient",
        description: "A single email address",
        placeholder: "name@example.com",
      },
      subject: {
        label: "Subject",
        description: "Subject line",
        placeholder: "What is this about?",
      },
      body: {
        label: "Message",
        description: "Plain-text body",
        placeholder: "Write the message...",
      },
      html: {
        label: "HTML body",
        description: "Optional simple HTML version",
        placeholder: "<p>Optional HTML</p>",
      },
    },
    response: {
      messageId: "Message ID",
      from: "From",
      to: "To",
      storedInSent: "Stored in Sent",
      sentFolder: "Sent folder",
      sentLastHour: "Sent in the last hour",
      rateLimitPerHour: "Hourly limit",
      waiting: "Waits to be sent",
    },
    widget: {
      submit: "Send mail",
      submitting: "Sending...",
      sent: "Mail sent",
      filed: "Filed in Sent",
      waiting:
        "Not sent yet: hourly limit reached. The mail goes out by itself.",
      notFiled: "Delivered, but not filed in Sent",
      yes: "Yes",
      no: "No",
    },
    success: {
      title: "Mail sent",
      description: "The message was delivered to the mail server",
    },
  },

  inbox: {
    folders: {
      inbox: "Inbox",
      sent: "Sent",
    },
    title: "Platform Inbox",
    titleShort: "Platform inbox",
    description: "List recent INBOX messages of the platform mailbox",
    container: {
      title: "Platform Inbox",
      description: "Newest first. Reading never marks a message as read.",
    },
    fields: {
      limit: {
        label: "Limit",
        description: "How many messages to return (1-200)",
        placeholder: "20",
      },
      beforeUid: {
        label: "Before UID",
        description:
          "Return messages older than this UID. Leave blank for the latest messages.",
      },
      unreadOnly: {
        label: "Unread only",
        description: "Only return unread messages",
      },
      folder: {
        label: "Folder",
        description: "Mail folder to list (Inbox or Sent)",
      },
    },
    response: {
      nextBeforeUid: "Before UID for the next page",
      address: "Mailbox",
      messages: {
        forwardedFrom: "Forwarded from {{sender}}",
        forwardedFromLabel: "Original sender",
        title: "Messages",
        uid: "UID",
        from: "From",
        subject: "Subject",
        date: "Date",
        snippet: "Snippet",
        unread: "Unread",
      },
    },
    widget: {
      clearFilters: "Clear filters",
      search: "Search mail",
      previousPage: "Newer messages",
      nextPage: "Older messages",
      submit: "Refresh inbox",
      submitting: "Loading...",
      empty: "No messages",
      emptyDescription: "Nothing matches these filters.",
      unread: "Unread",
      noSubject: "(no subject)",
      open: "Open",
    },
    success: {
      title: "Inbox loaded",
      description: "Messages fetched from the platform mailbox",
    },
  },

  message: {
    attachmentExport: {
      title: "Save mail attachment",
      description:
        "Run mail-read-attachment in the CLI with the message UID, inbox UID validity, and part ID from mail-read.",
      done: "Attachment saved",
    },
    title: "Read Platform Mail",
    titleShort: "Read Mail",
    description: "Fetch one INBOX message of the platform mailbox by UID",
    container: {
      title: "Read Platform Mail",
      description: "Full body of one message. Does not mark it as read.",
    },
    fields: {
      uid: {
        label: "UID",
        description: "Message UID from the inbox list",
        placeholder: "42",
      },
    },
    response: {
      uid: "UID",
      from: "From",
      to: "To",
      subject: "Subject",
      date: "Date",
      messageId: "Message ID",
      unread: "Unread",
      bodyText: "Body",
      attachments: {
        title: "Attachments",
        partId: "Part ID",
        filename: "Filename",
        mimeType: "MIME type",
        size: "Size",
      },
    },
    widget: {
      submit: "Read message",
      submitting: "Loading...",
      unread: "Unread",
      noSubject: "(no subject)",
      unnamedAttachment: "(unnamed attachment)",
    },
    success: {
      title: "Message loaded",
      description: "Message fetched from the platform mailbox",
    },
  },

  report: {
    title: "Daily Status Report",
    titleShort: "Daily Report",
    description:
      "Compose the last-24h platform report and mail it from the platform mailbox",
    container: {
      title: "Daily Status Report",
      description:
        "Signups, subscriptions, credit spend, funnel, task incidents and errors. Plain text.",
    },
    fields: {
      to: {
        label: "Recipient",
        description: "Leave empty to use the configured report address",
        placeholder: "name@example.com",
      },
      dryRun: {
        label: "Preview only",
        description: "Compose the report but do not send it",
      },
    },
    response: {
      subject: "Subject",
      body: "Report",
      recipient: "Recipient",
      sent: "Sent",
      sections: "Sections included",
      skippedSections: "Sections skipped",
    },
    widget: {
      submit: "Send report",
      submitting: "Composing...",
      sent: "Report sent",
      preview: "Preview",
    },
    success: {
      title: "Report ready",
      description: "The daily status report was composed",
    },
  },

  replyProtection: {
    allowSecondReply: "Allow a second reply",
    secondReplyReason: "Reason for the second reply",
    answered: "Answered",
    inReplyTo: "In-Reply-To Message-ID",
    references: "References",
    referencesDescription:
      "Enter space-separated Message-IDs, oldest first. If In-Reply-To is empty, the last ID is the direct parent.",
  },
  ops: {
    readEInvoice: "Read as e-invoice",
    replyDraft: {
      title: "Save reply draft",
      description: "Save a reply in the mailbox Drafts folder for review.",
      folder: "Drafts folder",
      done: "Draft saved",
      submit: "Save draft",
      submitting: "Saving draft…",
    },
    unreadCount: "Unread",
    matchingCount: "Matching messages",
    uidValidity: {
      label: "Inbox UID validity",
      description: "Copy the UID validity value from the inbox list.",
    },
    body: {
      label: "Markdown message",
      description:
        "Use headings, lists, and tables. The email also includes a plain-text copy.",
    },
    tagLinks: {
      label: "Tag outreach links",
      description:
        "Add UTM parameters to unbottled.ai links. Leave this off for backlinks and articles.",
    },
    utmCampaign: "UTM campaign (optional)",
    utmContent: "UTM content (optional)",
    markSeen: {
      title: "Mark Mail as Read",
      description:
        "Mark specific inbox messages as read using their IMAP UIDs.",
      uids: "Message UIDs",
      uidDescription: "Copy each UID from the inbox list.",
      marked: "Marked as read",
      missing: "UIDs missing from inbox",
      none: "None",
      submit: "Mark as read",
      submitting: "Updating…",
      done: "Mail flags updated",
      doneDescription: "Review which UIDs were marked and which are missing.",
    },
    suppression: {
      title: "Import Do-Not-Contact Rules",
      description:
        "Add address and domain rules to the shared do-not-contact list.",
      digests: "Rule fingerprints",
      digestDescription:
        "Enter lowercase SHA-256 fingerprints of normalized rules.",
      accepted: "Rules accepted",
      added: "New rules added",
      submit: "Import rules",
      importing: "Importing…",
      done: "Do-not-contact rules imported",
      doneDescription:
        "Accepted rules are active for mailbox replies and Markdown sends.",
    },
    ticketRef: {
      label: "Saved on ticket",
      description:
        "Ticket this mail was saved on as support's answer. Empty when the subject names no ticket.",
    },
    reply: {
      title: "Reply to Mail",
      description:
        "Send a Markdown reply in the conversation of the selected inbox message. If the subject carries a ticket number like [#T-42] and the reply goes to that ticket's customer, it is also saved on the ticket as support's answer.",
      submit: "Send reply",
    },
    send: {
      title: "Send Markdown Mail",
      description:
        "Send a message from the Thea mailbox to one recipient. Put a ticket number like [#T-42] in the subject to also save the mail on that ticket as support's answer.",
      recipient: "Enter the recipient’s email address.",
    },
    fileInvoice: {
      title: "File Mail Attachment as Supplier Invoice",
      titleShort: "File Invoice Attachment",
      description:
        "Fetch a PDF attachment from an inbox message and file it through the supplier invoice upload flow (parsing, SHA-256 deduplication, bank matching, draft bill).",
      fields: {
        partId: {
          label: "Attachment part ID",
          description: "Part ID of the PDF attachment from mail-read.",
          placeholder: "2",
        },
        companyId: {
          label: "Company",
          description: "The company that received the invoice.",
        },
        vendorId: {
          label: "Supplier",
          description: "The supplier who sent the invoice.",
        },
        filename: {
          label: "File name",
          description:
            "Optional override for the archived filename. Defaults to the attachment name.",
        },
        debitAccountId: {
          label: "Book to account",
          description:
            "Expense account for this bill, or the prepaid balance account for top-ups.",
        },
        reference: {
          label: "Invoice number",
          description: "Correct it if the reading was wrong.",
        },
        date: {
          label: "Invoice date",
          description: "Date printed on the invoice.",
        },
        currency: {
          label: "Currency",
          description: "Currency of the invoice.",
        },
        grossAmount: {
          label: "Total incl. tax",
          description:
            "What the supplier billed, tax included, with a dot for decimals, e.g. 119.00.",
        },
        taxAmount: {
          label: "Tax",
          description: "Tax shown on the invoice. 0 if it shows none.",
        },
        bankDraftBillId: {
          label: "Payment already booked",
          description:
            "A bill created from the bank payment that still waits for this invoice.",
        },
        dryRun: {
          label: "Only read, do not save",
          description:
            "Shows what was read and the matching payment without saving a bill.",
        },
      },
      response: {
        documentSha256: "Document SHA-256",
        outcome: "Result",
        extracted: "Read from the PDF",
        issue: "Reading problem",
        missing: "Still missing",
        billId: "Bill",
        archivedOriginalId: "Stored original",
        bankMatches: "Matching bank payments",
      },
      widget: {
        actionButton: "File as supplier invoice",
        attachmentSummary: "Attachment",
      },
      success: {
        title: "Invoice attachment processed",
        description:
          "The PDF attachment was processed through supplier invoice upload.",
      },
    },
  },

  errors: {
    replyAlreadySent:
      "A reply was already sent at {{time}} with subject “{{subject}}”.",
    replyReserved:
      "A reply with subject “{{subject}}” was reserved at {{time}}. Delivery is pending or could not be confirmed.",
    secondReplyReasonRequired: "Enter a reason for allowing a second reply.",
    invalidReplyHeaders: "Use valid Message-IDs in In-Reply-To and References.",
    replyCheckFailed:
      "Could not verify or reserve the reply. No mail was sent.",
    mailDeliveryFailed: "The mail server could not accept the message.",
    mailConnectionFailed: "Could not connect to the mailbox.",
    cannotReply: "This message needs exactly one reply address.",
    replyInvalidMessageId: "This message has an invalid Message-ID.",
    replySelfAddress: "The reply address points to this mailbox.",
    replyOriginalUnresolved:
      "Could not identify the original message in this forward.",
    staleInbox:
      "The inbox IDs have changed. Refresh the inbox and use its current IDs.",
    suppressionUnavailable: "The shared do-not-contact list is unavailable.",
    suppressedRecipient: "The recipient is on the do-not-contact list.",
    neverContactRecipient:
      "This address is on the never-contact list. Nothing was sent.",
    unauthorized: {
      title: "Unauthorized",
      description: "Authentication required",
    },
    forbidden: {
      title: "Forbidden",
      description: "Only admins can use the platform mailbox",
    },
    server: {
      title: "Server Error",
      description: "The platform mailbox request failed",
    },
    unknown: {
      title: "Unknown Error",
      description: "An unknown error occurred",
    },
    validation: {
      title: "Validation Error",
      description: "Invalid request parameters",
    },
    notConfigured:
      "The platform mailbox is not configured. Set THEA_MAIL_ADDRESS, THEA_MAIL_HOST and THEA_MAIL_PASSWORD.",
    invalidRecipient: "Recipient must be a single valid email address",
    noRecipient: "No recipient. Pass one or set THEA_MAIL_REPORT_TO.",
    smtpFailed: "The mail server rejected the message: {{error}}",
    imapFailed: "Could not reach the mailbox: {{error}}",
    messageNotFound:
      "No message with that UID in this folder. Each folder numbers its own messages: take UID and folder from system-mail-inbox.",
    attachmentNotFound: "No attachment with that part ID in this message",
    attachmentNotPdf: "The selected attachment is not a valid PDF file.",
    attachmentTooLarge: "The selected attachment is larger than 2 MB.",
    reportFailed: "Could not compose the report: {{error}}",
  },
};
