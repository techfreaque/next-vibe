export const translations = {
  title: "Whop sandbox listener",
  titleShort: "Whop sandbox listener",
  description: "Forward Whop sandbox events to the local webhook.",
  tags: {
    whop: "Whop",
    cli: "CLI",
    webhook: "Webhook",
  },
  form: {
    fields: {
      checkouts: {
        label: "Checkout IDs",
        description:
          "Only recover the specified checkout IDs, separated by commas.",
      },
      command: {
        label: "Command",
      },
      events: {
        label: "Event types",
        description: "Optional comma-separated list of Whop events.",
      },
      port: {
        label: "Local port",
        description: "Port of the development server.",
      },
    },
  },
  errors: {
    validation: {
      title: "Invalid options",
      description: "Choose supported Whop event types separated by commas.",
    },
    network: {
      title: "Connection failed",
      description: "Could not poll Whop sandbox (HTTP {{status}}).",
    },
    unauthorized: {
      title: "Sign-in required",
      description: "Use a development server and Whop sandbox credentials.",
    },
    forbidden: {
      title: "Access denied",
      description: "Use a development server and Whop sandbox credentials.",
    },
    notFound: {
      title: "Listener unavailable",
      description: "Set WHOP_SANDBOX_API_KEY and WHOP_SANDBOX_WEBHOOK_SECRET.",
    },
    serverError: {
      title: "Listener failed",
      description: "Could not update local Whop listener state.",
    },
    unknown: {
      title: "Unexpected error",
      description: "Could not update local Whop listener state.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Listener finished",
    },
    conflict: {
      title: "Listener already running",
      description: "A Whop listener is already running on port {{port}}.",
    },
    sandboxOnly: "Use a development server and Whop sandbox credentials.",
    credentials: "Set WHOP_SANDBOX_API_KEY and WHOP_SANDBOX_WEBHOOK_SECRET.",
    events: "Choose supported Whop event types separated by commas.",
    running: "A Whop listener is already running on port {{port}}.",
    state: "Could not update local Whop listener state.",
    account: "Could not read the Whop sandbox account (HTTP {{status}}).",
    poll: "Could not poll Whop sandbox (HTTP {{status}}).",
  },
  success: {
    title: "Listener finished",
    description: "Whop sandbox listener stopped.",
  },
  status: {
    filtered:
      "Whop sandbox listening on port {{port}} for the selected checkouts.",
    conflict:
      "Multiple paid sandbox checkouts need review before recovery: {{checkouts}}.",
    started: "Whop sandbox listening on port {{port}}.",
    snapshots:
      "Whop sandbox listening on port {{port}} via payments and memberships (webhook registration or listing returned HTTP {{status}}).",
    stopped: "Whop sandbox listener stopped.",
    missingBody:
      "A Whop delivery lacks a readable body. Checking payments and memberships.",
    event: "{{event}} {{id}} → HTTP {{status}}",
    unreachable: "{{event}} {{id}} → no local webhook acknowledgement",
  },
};
