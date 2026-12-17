export const translations = {
  category: "Chat",
  tags: {
    messages: "Messages",
  },
  threadVote: {
    cast: "Vote on thread",
    read: "Read thread votes",
    up: "Upvote thread",
    down: "Downvote thread",
    score: "Thread votes",
    combinedScore: "Thread votes + message votes",
    signIn: "Sign in to vote on threads",
    notFound: "Thread not found",
  },
  post: {
    threadId: {
      label: "Thread ID",
    },
    vote: {
      label: "Vote",
      description: "Your vote: upvote, downvote, or remove",
      options: {
        upvote: "Upvote",
        downvote: "Downvote",
        remove: "Remove Vote",
      },
    },
    response: {
      upvotes: {
        content: "Upvotes",
      },
      downvotes: {
        content: "Downvotes",
      },
      userVote: {
        content: "Your Vote",
      },
    },
    errors: {
      validation: {
        title: "Validation Error",
        description: "Invalid vote data provided",
      },
      network: {
        title: "Network Error",
        description: "Unable to connect to the server",
      },
      unauthorized: {
        title: "Unauthorized",
      },
      forbidden: {
        title: "Forbidden",
        incognitoNotAllowed:
          "Incognito threads cannot be accessed on the server",
      },
      notFound: {
        title: "Not Found",
      },
      server: {
        title: "Server Error",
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
        description: "Vote conflict occurred",
      },
    },
    success: {
      title: "Vote Recorded",
      description: "Your vote has been recorded successfully",
    },
  },
};
