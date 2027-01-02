export const translations = {
  messageRestore: {
    title: "Restore public message",
    description:
      "Restore a deleted user message from verified records and reconnect its reply.",
    authorId: "Original author ID",
    authorName: "Original public author name",
    createdAt: "Original timestamp (ISO 8601)",
    parentId: "Original parent ID (blank for a root message)",
    childId: "Reply to reconnect",
    attachmentId: "Stored image ID (optional)",
    auditReference: "Audit reference",
    conflict:
      "The thread, reply, or stored image no longer matches the recovery details.",
    failed: "The message could not be restored.",
    success: "Message restored",
  },
  attachmentModeration: {
    messageId: "Message ID",
    removeImage: "Remove image",
    imageRemoved: "Image removed by moderators",
    attachmentRemoved: "Attachment removed by moderators",
    illegal: "Illegal content",
    sexualMinors: "Sexual content involving minors",
    copyright: "Copyright",
    privacy: "Privacy",
    other: "Other",
    title: "Remove attachments",
    description:
      "Permanently remove attached files from a public message. The message and thread are kept.",
    attachment: "Attachment",
    all: "All attachments",
    reason: "Reason",
    note: "Note (optional, visible in the message record)",
    submit: "Remove",
    submitting: "Removing…",
    success: "Attachments removed",
    successDescription: "The selected attachments were removed.",
    notFound: "This message or attachment could not be found.",
    forbidden: "You do not have permission to moderate this message.",
    failed: "The attachments could not be removed.",
    canModerate: "Moderate public messages",
  },
  category: "Chat",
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
    messages: "Messages",
  },
  generationProgress: {
    thinking: "Thinking…",
    waitsForChoice: "Paused. Waiting for your choice below.",
    notArrived:
      "Your message has not arrived yet. The connection is not responding, we keep trying.",
    receiving: "Receiving response…",
    spentSoFar: "Spent so far: {{cost}} credits",
  },
  loadingOlderMessages: "Loading older messages...",
  loadingNewerMessages: "Loading newer messages...",
  scrollUpForOlderMessages: "Scroll up for older messages",
  showOlderMessages: "Show older messages",
  showNewerMessages: "Show newer messages",
  transcribing: "Transcribing audio...",
  uploadingAttachments: "Uploading files...",
  attachmentNotStored: "No longer stored on this device (browser storage full)",
  gapFill: {
    transcribingAudio: "Transcribing audio…",
    analyzingImage: "Analyzing image…",
    describingVideo: "Describing video…",
    processingMedia: "Processing media…",
    variantUsing: "via {{model}}",
    variantCost: "{{cost}} credits",
    transcription: "Transcription",
    imageDescription: "Image description",
    videoDescription: "Video description",
    showTranscription: "Show transcription",
    hideTranscription: "Hide transcription",
    showImageDescription: "Show image description",
    hideImageDescription: "Hide image description",
    showVideoDescription: "Show video description",
    hideVideoDescription: "Hide video description",
  },
  errorCode: "Error Code",
  errorActions: {
    busyAfterOutput:
      "The model became overloaded after it started replying. Your progress is saved. Select Continue to pick up where it stopped.",
    retry: "Retry",
    tryAnotherModel: "Try another model",
    continue: "Continue",
    /** Sent as the user message when Continue is pressed */
    continuePrompt: "Continue",
    /** Sent instead when the turn ended right after tools: no replay */
    continueAfterToolsPrompt:
      "You ended your last turn right after running tools. Their results are saved above. Do not run them again. Answer from those results, then continue with the next step.",
  },
  answerNotStarted: {
    label: "No answer started",
    hint: "Your message is saved. Retry to start the answer.",
  },
  streamInterrupted: {
    label: "Generation stopped",
    hint: "Partial response saved. Send a new message to continue.",
  },
  contentFiltered: {
    label: "Provider content filter",
  },
  errorFeedback: {
    autoReported: "Error reported automatically",
    helpFix: "Help us fix this",
    autoContext: "[Auto-generated error report]",
    errorLabel: "Error",
    causeLabel: "Cause",
    userContextLabel: "Add more context here (optional)",
    separator: "·",
  },
  compacting: {
    title: "History Compacted",
    loading: "Compacting history...",
    summarizing: "Summarizing conversation...",
  },
  get: {
    title: "List Thread Messages",
    titleShort: "Messages",
    description:
      "Read a page of chat messages, starting with the latest. content is the answer text, reasoning is the model's thinking before it.",
    pagination: {
      before: "Before message ID",
      after: "After message ID",
      limit: "Messages per page",
    },
    container: {
      title: "Messages",
      description: "Thread message list",
    },
    threadId: {
      label: "Thread ID",
      description: "ID of the thread to retrieve messages from",
    },
    rootFolderId: {
      label: "Root Folder",
      description:
        "Root folder of the thread. Incognito chats are never stored on the server, so their messages cannot be listed.",
    },
    leafMessageId: {
      label: "Leaf Message ID",
      description: "Current branch leaf message ID",
    },
    response: {
      title: "Messages Response",
      description: "List of messages in the thread",
      messages: {
        message: {
          title: "Message",
          id: {
            content: "Message ID",
          },
          threadId: {
            content: "Thread ID",
          },
          role: {
            content: "Role",
          },
          content: {
            content: "Content",
          },
          parentId: {
            content: "Parent Message ID",
          },
          authorId: {
            content: "Author ID",
          },
          isAI: {
            content: "Is AI",
          },
          model: {
            content: "Model",
          },
          skill: {
            content: "Skill",
          },
          tokens: {
            content: "Tokens",
          },
          sequenceId: {
            content: "Sequence ID",
          },

          toolCalls: {
            content: "Tool Calls",
          },
          createdAt: {
            content: "Created At",
          },
          updatedAt: {
            content: "Updated At",
          },
        },
      },
    },
    errors: {
      storedUnreadable: {
        title:
          "Your browser cannot read the saved messages of this chat right now. Try restarting the browser. You can go on writing here: the old messages are not overwritten.",
      },
      validation: {
        title: "Validation Error",
        description: "Invalid request parameters",
      },
      network: {
        title: "Network Error",
        description: "Unable to connect to the server",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "You must be logged in to view messages",
      },
      forbidden: {
        title: "Forbidden",
        description: "You don't have permission to view these messages",
        incognitoNotAllowed:
          "Incognito history is stored locally. Open the chat on the device and in the app or browser where it started.",
      },
      notFound: {
        title: "Not Found",
        description: "Thread not found",
      },
      server: {
        title: "Server Error",
        description: "An internal server error occurred",
        detail: "Server Error: {{error}}",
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
      description: "Messages retrieved successfully",
    },
  },
  post: {
    title: "Create Message",
    titleShort: "Create Message",
    description: "Create a new message in a chat thread",
    form: {
      title: "New Message",
      description: "Create a message in the thread",
    },
    sections: {
      message: {
        title: "Message Details",
        description: "Message content and settings",
      },
    },
    threadId: {
      label: "Thread ID",
      description: "ID of the thread to add message to",
    },
    rootFolderId: {
      label: "Root Folder",
      description: "Root folder of the thread (used for client routing)",
    },
    id: {
      label: "Message ID",
      description: "Client-generated message ID",
    },
    content: {
      label: "Content",
      description: "Message content",
      placeholder: "Enter message content...",
    },
    role: {
      label: "Role",
      description: "Message role (user, assistant, system)",
    },
    parentId: {
      label: "Parent Message",
      description: "Parent message ID for branching",
    },
    model: {
      label: "Model",
      description: "AI model to use for response",
    },
    skill: {
      label: "Skill",
      description: "AI skill/persona for the message",
    },
    metadata: {
      label: "Metadata",
      description: "Message metadata (attachments, tokens, etc.)",
    },
    response: {
      title: "Created Message",
      description: "Newly created message details",
      message: {
        title: "Message",
        id: {
          content: "Message ID",
        },
        threadId: {
          content: "Thread ID",
        },
        role: {
          content: "Role",
        },
        content: {
          content: "Content",
        },
        parentId: {
          content: "Parent Message ID",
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
        description: "Invalid message data provided",
        parentNotFound: "Parent message not found",
      },
      network: {
        title: "Network Error",
        description: "Unable to connect to the server",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "You must be logged in to create messages",
      },
      forbidden: {
        title: "Forbidden",
        description: "You don't have permission to create messages",
        incognitoNotAllowed:
          "Incognito threads cannot be accessed on the server",
      },
      notFound: {
        title: "Not Found",
        description: "Thread not found",
      },
      server: {
        title: "Server Error",
        description: "An internal server error occurred",
        detail: "Server Error: {{error}}",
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
      createFailed: {
        title: "Failed to create message",
        description: "An error occurred while creating the message",
      },
    },
    success: {
      title: "Success",
      description: "Message created successfully",
    },
  },
  enums: {
    role: {
      user: "User",
      assistant: "Assistant",
    },
  },
  debugView: {
    systemPromptTitle: "System Prompt",
    copied: "Copied!",
    systemMessageHint: "System message (hidden from users)",
    systemPromptLabel: "system prompt · leading · cached",
    upcomingContextLabel: "upcoming assistant context · last message",
  },
  widget: {
    common: {
      send: "Send",
      sending: "Sending...",
      cancel: "Cancel",
      close: "Close",
      copyButton: {
        copied: "Copied!",
        copyFailed: "Copy blocked",
        copyToClipboard: "Copy to clipboard",
        copyAsMarkdown: "Copy as Markdown",
        copyAsText: "Copy as plain text",
      },
      viewModeToggle: {
        linearView: "Linear View",
        threadedView: "Threaded View",
        flatView: "Flat View",
        debugView: "Debug View",
      },
      userMessageActions: {
        branch: "Branch",
        retry: "Retry",
        deleteMessage: "Delete message",
        cancelLoading: "Cancel loading",
        stopAudio: "Stop audio",
        playAudio: "Play audio ({{cost}} credits)",
      },
      assistantMessageActions: {
        answerAsAI: "Answer as AI",
        cancelLoading: "Cancel loading",
        stopAudio: "Stop audio",
        playAudio: "Play audio ({{cost}} credits)",
        actualCostUsed: "Actual cost used",
        credits: "Credits",
        creditsAcrossTurns: "credits across turns",
        tokens: "Tokens",
        tokensUsed: "Tokens used",
        inputTokens: "Input",
        outputTokens: "Output",
        cachedTokens: "Cached",
        cachedPercent: "{{percent}}% cached",
        cachedPercentTitle:
          "{{percent}}% of input tokens were served from cache, reducing cost",
        cached: "cached",
        pipeline: "Pipeline",
        timeToFirstToken: "{{seconds}}s to first token",
        timeToFirstTokenTitle: "Time to first token",
        streamingTime: "{{seconds}}s streaming",
        streamingTimeTitle: "Total streaming duration",
        cacheWriteTokens: "Cache write",
        cacheWrite: "{{tokens}} written to cache",
        cacheWriteTitle:
          "{{tokens}} tokens written to cache this request (billed at cache write rate)",
        deleteMessage: "Delete message",
        upvote: "Upvote",
        downvote: "Downvote",
      },
      generatedMediaActions: {
        copy: "Copy",
        copied: "Copied",
        download: "Download",
        showPrompt: "Show prompt",
        hidePrompt: "Hide prompt",
      },
    },
    messages: {
      assistant: "Assistant",
      anonymous: "Anonymous",
      you: "You",
      edited: "edited",
      branch: {
        previous: "Previous branch",
        next: "Next branch",
      },
      authorWithId: "{{name}} ({{id}})",
    },
    linearView: {
      answerModal: {
        title: "Answer as AI",
        description: "Generate an AI response to this message",
        inputPlaceholder: "Add context for the AI...",
        confirmLabel: "Generate",
      },
      retryModal: {
        title: "Retry with different model",
        description: "Regenerate this response with a different model",
        confirmLabel: "Retry",
      },
    },
    threadedView: {
      replyModal: {
        title: "Reply",
        description: "Send a message in reply to this post",
        inputPlaceholder: "Write your reply...",
        confirmLabel: "Reply",
      },
      actions: {
        reply: "Reply",
        replyToMessage: "Reply to this message",
        branch: "Branch",
        branchMessage: "Edit & branch",
        retry: "Retry",
        retryWithDifferent: "Retry with different model",
        answerAsAI: "Answer as AI",
        generateAIResponse: "Generate AI response",
        cancelLoading: "Cancel loading",
        stop: "Stop",
        stopAudio: "Stop audio",
        playAudio: "Play audio ({{cost}} credits)",
        delete: "Delete",
        deleteMessage: "Delete message",
        share: "Share",
        copyPermalink: "Copy permalink",
        upvote: "Upvote",
        downvote: "Downvote",
        play: "Play",
        cancel: "Cancel",
        parent: "Go to parent",
      },
      answerModal: {
        title: "Answer as AI",
        description: "Generate an AI response to this message",
        inputPlaceholder: "Add context for the AI...",
        confirmLabel: "Generate",
      },
      retryModal: {
        title: "Retry with different model",
        description: "Regenerate this response with a different model",
        confirmLabel: "Retry",
      },
      anonymous: "Anonymous",
      assistantFallback: "Assistant",
      userFallback: "User",
      youLabel: "You",
      authorWithId: "{{name}} ({{id}})",
      reply: "reply",
      replies: "replies",
      expandReplies: "Expand replies",
      collapseReplies: "Collapse replies",
      continueThread: "Continue thread ({{count}} {{replyText}})",
    },
    flatView: {
      replyModal: {
        title: "Reply",
        description: "Send a message in reply to this post",
        inputPlaceholder: "Write your reply...",
        confirmLabel: "Reply",
      },
      actions: {
        reply: "Reply",
        replyToMessage: "Reply to this message",
        branch: "Branch",
        branchMessage: "Edit & branch",
        retry: "Retry",
        retryWithDifferent: "Retry with different model",
        answerAsAI: "Answer as AI",
        generateAIResponse: "Generate AI response",
        delete: "Delete",
        deleteMessage: "Delete message",
        copyReference: "Copy reference",
        upvote: "Upvote",
        downvote: "Downvote",
      },
      answerModal: {
        title: "Answer as AI",
        description: "Generate an AI response to this message",
        inputPlaceholder: "Add context for the AI...",
        confirmLabel: "Generate",
      },
      retryModal: {
        title: "Retry with different model",
        description: "Regenerate this response with a different model",
        confirmLabel: "Retry",
      },
      anonymous: "Anonymous",
      assistantFallback: "Assistant",
      youLabel: "You",
      replyingTo: "Replying to",
      replies: "Replies:",
      clickToCopyRef: "Click to copy reference",
      postsById: "{{count}} posts by this ID",
      idLabel: "ID: {{id}}",
    },
    debugView: {
      systemMessageHint: "System message (hidden from users)",
    },
    userProfile: {
      recentPosts: "Recent posts",
      noPostsYet: "No posts yet",
      postCount: "{{count}} posts",
    },
    screenshot: {
      capture: "Capture screenshot",
      capturing: "Capturing...",
    },
    shareDialog: {
      title: "Share thread",
    },
    messageEditor: {
      filesMissingRetry:
        "A file of this message could not be loaded. A retry now runs without it.",
      filesMissing:
        "A file of this message could not be loaded. Add it again, or send once more to go on without it.",
      titles: {
        branch: "Edit & branch",
        reply: "Reply",
        cancel: "Cancel",
      },
      hint: {
        branch: "Editing creates a new branch",
        reply: "Write your reply",
      },
    },
    input: {
      keyboardShortcuts: {
        press: "Press",
        enter: "Enter",
        shiftEnter: "Shift+Enter",
        forNewLine: "for new line",
      },
    },
    voiceMode: {
      callMode: "Call mode",
      callModeDescription: "AI will respond with voice",
      tapToRecord: "Tap to record",
    },
    steps: {
      thinking: "Thinking",
      working: "Working",
      runningTool: "Using {{tool}}",
      thoughtProcess: "Thought process",
      thoughtFor: "Thought for {{duration}}",
      usedTools_one: "Used {{count}} tool",
      usedTools_other: "Used {{count}} tools",
      usedToolsIn_one: "Used {{count}} tool in {{duration}}",
      usedToolsIn_other: "Used {{count}} tools in {{duration}}",
      failed_one: "{{count}} failed",
      failed_other: "{{count}} failed",
      declined_one: "{{count}} declined",
      declined_other: "{{count}} declined",
      stopped_one: "{{count}} stopped",
      stopped_other: "{{count}} stopped",
      // What a run of tool calls did, by kind and plural form.
      results: {
        filesChecked: {
          one: "{{count}} file checked",
          few: "{{count}} files checked",
          other: "{{count}} files checked",
        },
        findings: {
          one: "{{count}} finding",
          few: "{{count}} findings",
          other: "{{count}} findings",
        },
        filesChanged: {
          one: "{{count}} file changed",
          few: "{{count}} files changed",
          other: "{{count}} files changed",
        },
        deleted: {
          one: "{{count}} item deleted",
          few: "{{count}} items deleted",
          other: "{{count}} items deleted",
        },
        moved: {
          one: "{{count}} item moved",
          few: "{{count}} items moved",
          other: "{{count}} items moved",
        },
        images: {
          one: "{{count}} image",
          few: "{{count}} images",
          other: "{{count}} images",
        },
        videos: {
          one: "{{count}} video",
          few: "{{count}} videos",
          other: "{{count}} videos",
        },
        tracks: {
          one: "{{count}} track",
          few: "{{count}} tracks",
          other: "{{count}} tracks",
        },
        filesRead: {
          one: "{{count}} file read",
          few: "{{count}} files read",
          other: "{{count}} files read",
        },
        pagesRead: {
          one: "{{count}} page read",
          few: "{{count}} pages read",
          other: "{{count}} pages read",
        },
        searches: {
          one: "{{count}} search",
          few: "{{count}} searches",
          other: "{{count}} searches",
        },
        codeRuns: {
          one: "{{count}} code run",
          few: "{{count}} code runs",
          other: "{{count}} code runs",
        },
      },
      done: "Done",
      show: "Show steps",
      hide: "Hide steps",
      durationSeconds: "{{seconds}}s",
      durationMinutes: "{{minutes}}m {{seconds}}s",
    },
    batchToolConfirmation: {
      title: "Confirm batch tool calls",
    },
    queue: {
      badge: "Queued",
      cancelTooltip: "Remove from queue and restore to input",
      nextStep: "The model reads this at its next step",
      afterReply: "Runs after this reply",
      addedToReply: "Added to the reply",
    },
  },
  flatView: {
    timestamp: {
      sun: "Sun",
      mon: "Mon",
      tue: "Tue",
      wed: "Wed",
      thu: "Thu",
      fri: "Fri",
      sat: "Sat",
      format:
        "{{month}}/{{day}}/{{year}}({{dayName}}){{hours}}:{{mins}}:{{secs}}",
    },
  },
};
