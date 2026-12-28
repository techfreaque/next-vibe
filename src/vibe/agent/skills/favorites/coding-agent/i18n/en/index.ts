export const translations = {
  category: "AI",
  tags: {
    setup: "Setup",
  },
  get: {
    title: "Your coding agent",
    description:
      "Set up a coding agent that runs on your own Claude, ChatGPT or Gemini plan.",
    intro:
      "Use the plan you already pay for. The agent works in your project folder and its replies cost no credits.",
  },
  post: {
    title: "Save coding agent",
    description:
      "Save a coding agent on your own plan as a Vibe Coder favorite.",
    saved: "Coding agent saved",
  },
  fields: {
    provider: {
      label: "Your plan",
      description: "The plan the agent runs on.",
    },
    cwd: {
      label: "Project folder",
      description:
        "Full path of the folder on this computer the agent works in.",
    },
    sandbox: {
      label: "What may it do?",
      description: "How much the agent may change on this computer.",
    },
    effort: {
      label: "Thinking effort",
      description:
        "Higher thinks longer and uses up your plan faster. The default suits most tasks.",
    },
  },
  subscriptions: {
    "claude-code": {
      name: "Claude",
      plan: "Claude Pro or Max",
    },
    codex: {
      name: "ChatGPT",
      plan: "ChatGPT Plus or Pro",
    },
    antigravity: {
      name: "Gemini",
      plan: "Google AI Pro or Ultra",
    },
  },
  access: {
    "read-only": {
      label: "Read only",
      description: "It reads your files and answers. It changes nothing.",
    },
    "workspace-write": {
      label: "Edit this project",
      description: "It edits files in the project folder only.",
    },
    "danger-full-access": {
      label: "Full access",
      description:
        "It can change any file and run any command on this computer.",
    },
  },
  effort: {
    auto: "Default",
    low: "Low",
    medium: "Medium",
    high: "High",
    xhigh: "Very high",
    max: "Maximum",
    ultra: "Ultra",
  },
  state: {
    signedInAs: "Signed in as {{email}}",
    signedIn: "Signed in",
    signedOut: "Not signed in",
    notInstalled: "Not installed",
  },
  setup: {
    installHint:
      "{{name}} is not on this computer yet. Install it, then open this page again.",
    install: "Install {{name}}",
    signIn: "Sign in",
    signInHint: "Sign in with your {{plan}} account. It takes about a minute.",
    save: "Save and use",
    saving: "Saving…",
    ready: "{{name}} is ready and selected for your next chat.",
    startChat: "Start a chat",
    edit: "Change settings",
  },
  errors: {
    validation: {
      title: "Invalid Request",
      description: "Check the folder and the access level.",
    },
    network: {
      title: "Connection Error",
      description: "Nothing was saved. Check your connection and try again.",
    },
    unauthorized: {
      title: "Sign In Required",
      description: "Sign in to set up a coding agent.",
    },
    forbidden: {
      title: "Permission Denied",
      description: "Only administrators can set up a coding agent.",
    },
    notFound: {
      title: "Agent not found",
      description: "This agent no longer exists. Set it up again.",
    },
    server: {
      title: "Something Went Wrong",
      description: "Nothing was saved. Try again.",
    },
    unknown: {
      title: "Unexpected Error",
      description: "Nothing was saved. Try again.",
    },
    unsaved: {
      title: "Unsaved Changes",
      description: "Your changes aren't saved yet.",
    },
    conflict: {
      title: "Agent changed",
      description: "The agent was changed elsewhere. Reload and try again.",
    },
    folderMissing:
      "There is no folder {{folder}} on this computer. Check the path.",
    access:
      "{{name}} cannot be limited like this on this computer. Pick another access level.",
  },
};
