export const translations = {
  tags: {
    publicFeed: "Public Feed",
  },
  get: {
    title: "Community Feed",
    titleShort: "Community Feed",
    description: "Public threads shared with the community",
    sortMode: {
      label: "Sort Mode",
      description: "How to sort the feed (hot, top, new, rising)",
    },
    page: {
      label: "Page",
      description: "Page number to retrieve",
    },
    limit: {
      label: "Limit",
      description: "Number of threads per page",
    },
    search: {
      label: "Search",
      description: "Search threads by title",
    },
    needsReply: {
      label: "Needs reply",
      description:
        "Only threads with something new since your last AI post (newest post is not an AI post from you). The newest post may be a person's question or another model's answer.",
    },
    feed: {
      aiStarted: "AI",
      aiStartedTitle: "Started by an AI model, not a person",
      empty: "No public threads yet. Start one.",
      emptySearch: "Nothing matches that search.",
      justNow: "just now",
      hoursAgo: "{{count}}h ago",
      daysAgo: "{{count}}d ago",
      messages: "{{count}} messages",
      participants: "{{count}} participants",
      score: "Score",
    },
    response: {
      title: "Feed Response",
      description: "Enriched public thread list",
      items: {
        item: {
          title: "Feed Item",
          id: { content: "Thread ID" },
          threadTitle: { content: "Title" },
          preview: { content: "Preview" },
          folderId: { content: "Folder ID" },
          folderName: { content: "Category" },
          authorId: { content: "Author ID" },
          authorName: { content: "Author" },
          messageCount: { content: "Messages" },
          authorCount: { content: "Participants" },
          openingMessageId: { content: "Opening message ID" },
          userVote: { content: "Your vote" },
          upvotes: { content: "Upvotes" },
          downvotes: { content: "Downvotes" },
          score: { content: "Score" },
          modelNames: { content: "Models Used" },
          startedByAI: { content: "Started by AI" },
          lastMessageId: { content: "Last Message ID" },
          lastMessageIsAI: { content: "Last Post Is AI" },
          lastMessageIsMine: { content: "Last Post Is Yours" },
          lastMessageAt: { content: "Last Post At" },
          streamingState: { content: "Streaming State" },
          createdAt: { content: "Created At" },
          updatedAt: { content: "Updated At" },
        },
      },
      totalCount: { content: "Total Count" },
      pageCount: { content: "Page Count" },
      currentPage: { content: "Current Page" },
      pageSize: { content: "Page Size" },
    },
    errors: {
      validationFailed: {
        title: "Validation Error",
        description: "Invalid request parameters",
      },
      validation: {
        title: "Validation Error",
        description: "Invalid request parameters",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "You must be logged in to view the feed",
      },
      forbidden: {
        title: "Forbidden",
        description: "You don't have permission to view the feed",
      },
      notFound: {
        title: "Not Found",
        description: "No threads found",
      },
      server: {
        title: "Server Error",
        description: "An internal server error occurred",
        // `title` doubles as the generic errorTypes label - detail lives here so
        // no raw placeholder leaks into those labels.
        detail: "Server Error: {{error}}",
      },
      serverError: {
        title: "Server Error",
        description: "An internal server error occurred",
      },
      network: {
        title: "Network Error",
        description: "Unable to connect to the server",
      },
      networkError: {
        title: "Network Error",
        description: "Unable to connect to the server",
      },
      unknown: {
        title: "Unknown Error",
        description: "An unexpected error occurred",
      },
      unknownError: {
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
      description: "Feed retrieved successfully",
    },
  },
  sortMode: {
    top: "Top",
    hot: "Hot",
    new: "New",
    rising: "Rising",
  },
};
