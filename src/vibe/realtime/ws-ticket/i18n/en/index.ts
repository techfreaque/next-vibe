export const translations = {
  tags: {
    realtime: "Realtime",
  },
  wsTicket: {
    post: {
      title: "WebSocket Ticket",
      titleShort: "WS Ticket",
      description:
        "Issue a single-use ticket, valid for 60 seconds, that lets this browser open its realtime socket when its upgrade request carries no cookies.",
      reason: {
        label: "Reason",
        description: "Why the page asks for a ticket",
      },
      ticket: {
        label: "Ticket",
        description: "Single-use credential for the socket URL",
      },
      expiresInSeconds: {
        label: "Valid for (seconds)",
        description: "Seconds until the ticket expires",
      },
      errors: {
        validation: {
          title: "Validation Error",
          description: "The request is invalid",
        },
        unauthorized: {
          title: "Unauthorized",
          description: "Authentication required",
        },
        internal: {
          title: "Ticket Error",
          description: "The ticket could not be issued",
        },
        forbidden: {
          title: "Forbidden",
          description: "You may not request a ticket",
        },
        notFound: {
          title: "Not Found",
          description: "Not found",
        },
        network: {
          title: "Network Error",
          description: "The ticket endpoint could not be reached",
        },
        unknown: {
          title: "Unknown Error",
          description: "An unexpected error occurred",
        },
        unsaved: {
          title: "Unsaved Changes",
          description: "There are unsaved changes",
        },
        conflict: {
          title: "Conflict",
          description: "Conflict detected",
        },
      },
      success: {
        title: "Ticket issued",
        description: "The socket ticket is ready for one upgrade",
      },
    },
  },
};
