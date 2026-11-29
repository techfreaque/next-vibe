export const translations = {
  category: "System",

  errors: {
    readFailed: "Failed to read system settings",
    writeFailed: "Failed to write settings to .env file",
    readOnly: "Configuration is read-only in this environment",
    defaultPasswordDetected: "Default admin password detected",
    passwordNotConfigured: "Admin password not configured",
  },

  messages: {
    settingsUpdated: "Settings updated",
    unbottledConnected:
      "Connected to {{url}}. AI requests now run on your unbottled.ai credits.",
  },

  get: {
    title: "System Settings",
    titleShort: "System settings",
    description: "View and manage environment configuration grouped by module",
    tags: {
      settings: "Settings",
    },
    response: {
      modules: {
        title: "Configuration Modules",
      },
      isWritable: {
        title: "Writable",
      },
      isDevMode: {
        title: "Dev Mode",
      },
      needsOnboarding: {
        title: "Needs Onboarding",
      },
      onboardingIssues: {
        title: "Onboarding Issues",
      },
      wizardSteps: {
        title: "Setup Wizard Steps",
      },
    },
    success: {
      title: "Settings Loaded",
      description: "Environment settings retrieved successfully",
    },
    errors: {
      validation: {
        title: "Validation Error",
        description: "Invalid request parameters",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required",
      },
      forbidden: {
        title: "Forbidden",
        description: "Admin access required",
      },
      notFound: {
        title: "Not Found",
        description: "Settings not found",
      },
      network: {
        title: "Network Error",
        description: "Network error occurred",
      },
      server: {
        title: "Server Error",
        description: "Failed to load settings",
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
  },

  patch: {
    title: "Update Settings",
    titleShort: "Update Settings",
    description: "Update environment configuration values in the .env file",
    tags: {
      settings: "Settings",
    },
    fields: {
      settings: {
        label: "Settings",
        description: "Key-value pairs to update",
      },
    },
    response: {
      updated: {
        title: "Updated Keys",
      },
      needsRestart: {
        title: "Needs Restart",
      },
      resultMessage: {
        title: "Settings updated",
      },
    },
    success: {
      title: "Settings Saved",
      description: "Environment settings updated successfully",
    },
    errors: {
      validation: {
        title: "Validation Error",
        description: "Invalid settings values",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required",
      },
      forbidden: {
        title: "Forbidden",
        description: "Admin access required",
      },
      notFound: {
        title: "Not Found",
        description: "Settings not found",
      },
      network: {
        title: "Network Error",
        description: "Network error occurred",
      },
      server: {
        title: "Server Error",
        description: "Failed to save settings",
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
  },

  widget: {
    title: "System Configuration",
    subtitle: "Environment variables grouped by module",
    readOnlyBanner:
      "Configuration is read-only. Edit the .env file directly or use the CLI.",
    onboardingBanner:
      "Setup required - configure the highlighted fields to get started.",
    defaultPasswordWarning:
      "Default admin password detected! Change it immediately.",
    cancel: "Cancel",
    save: "Save Changes",
    saving: "Saving...",
    apply: "Apply & Restart",
    applying: "Applying...",
    saved: "Settings saved successfully",
    restartRequired:
      "Settings saved. A restart is required to apply the changes.",
    devRestartHint:
      "Restart the dev server (Ctrl+C then run vibe dev) to apply changes.",
    notSet: "not set",
    configured: "Configured",
    partial: "Partial",
    notConfigured: "Not Configured",
    required: "Required",
    selectPlaceholder: "Select...",
    boolTrue: "on",
    boolFalse: "off",
    logPathDisabled: "file logging disabled",
    openSetup: "Open setup",
    restartWizard: "Setup Wizard",
    exportProd: "Export for Production",
    generate: "Generate",
    editConfirmHint: "[Enter] confirm  [Esc] cancel",
    editSettings: "Edit settings",
    exit: "Exit",
    loading: "Loading settings...",
    moduleLabels: {
      env: "Core",
      agent: "AI Providers",
      leadsCampaigns: "Lead Campaigns",
      messenger: "Messenger / SMTP",
      imap: "IMAP",
      payment: "Payments",
      sms: "SMS",
      serverSystem: "Server / Platform",
    },
  },

  wizard: {
    title: "Welcome to Vibe Setup",
    subtitle: "Three short steps, then you're chatting.",
    alreadyConfigured: "Already configured",
    stepOf: "Step {{step}} of {{total}}",
    next: "Next",
    continue: "Continue",
    back: "Back",
    skip: "Skip this step",
    finish: "Finish Setup",
    restart: "Restart Wizard",
    done: "Setup Complete",
    doneSubtitle:
      "Your instance is ready. Change any setting later under View all settings.",
    goToSettings: "Go to Full Settings",
    startChatting: "Start chatting",
    viewAllSettings: "View all settings",
    encryptionNote: "Stored encrypted. Nobody can read it back in plain text.",
    autoGeneratedNote: "Generated for you. Keep it, or paste your own.",
    steps: {
      admin: "Admin Account",
      database: "Database",
      security: "Security Keys",
      ai: "AI Provider",
    },
    ai: {
      claudeCodeTitle: "Claude Code (detected on this machine)",
      claudeCodeDescription:
        "Uses your local Claude CLI session. No API key needed.",
      claudeDetected:
        "Claude CLI found. Make sure you're logged in with `claude login`.",
      claudeNotDetected:
        "Claude CLI not found. Install it from claude.ai/code and run `claude login`, or use another option on this page.",
      claudeInstallHint:
        "Optional. Your unbottled.ai account or an OpenRouter key works just as well.",
      openRouterTitle: "OpenRouter API Key",
      openRouterDescription:
        "Hundreds of models with one key. Works on its own or next to Claude Code.",
      openRouterHint:
        "Get a key at openrouter.ai/keys. Free models need no credit card.",
      recommended: "Recommended",
      unbottledTitle: "Your unbottled.ai account",
      unbottledDescription:
        "Sign in once and this instance gets every unbottled.ai model. Chats stay in your database, model usage bills your credits. Needs a paid plan or credit pack.",
      unbottledNoAccount:
        "No account yet? Create one on unbottled.ai, then sign in here.",
      unbottledConnected: "Connected to {{url}}",
      unbottledDisconnected: "Not connected",
      unbottledSignIn: "Sign In",
      unbottledSigningIn: "Signing in...",
      unbottledDisconnect: "Disconnect",
      unbottledEmail: "Email",
      unbottledPassword: "Password",
      unbottledRemoteUrl: "Cloud URL",
      unbottledLoginFailed: "Sign in failed. Check your email and password.",
      unbottledConnectionError: "Could not reach the server. Check the URL.",
      orDivider: "Or bring your own provider",
    },
  },

  post: {
    title: "Sign In to unbottled.ai",
    titleShort: "Unbottled Login",
    description:
      "Server-side proxy login — credentials never leave your server",
    tags: { settings: "Unbottled Login" },
    fields: {
      email: {
        label: "Email",
        description: "unbottled.ai account email",
        placeholder: "you@example.com",
      },
      password: {
        label: "Password",
        description: "unbottled.ai account password",
        placeholder: "Password",
      },
      remoteUrl: {
        label: "Remote URL",
        description: "unbottled.ai instance URL",
        placeholder: "https://unbottled.ai",
      },
      credential: {
        label: "Credential",
        description: "Encoded credential string",
      },
      syncScope: {
        label: "Sync Scope",
        description: "Which data syncs over this connection.",
      },
    },
    response: { resultMessage: { title: "Status" } },
    success: { title: "Signed in", description: "Credential retrieved" },
    errors: {
      validation: {
        title: "Validation Error",
        description: "Check email, password, and URL",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required",
      },
      forbidden: { title: "Forbidden", description: "Admin access required" },
      notFound: { title: "Not Found", description: "Not found" },
      network: {
        title: "Connection Failed",
        description: "Could not reach the remote instance",
      },
      server: { title: "Login Failed", description: "Wrong email or password" },
      unknown: {
        title: "Unknown Error",
        description: "An unexpected error occurred",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "You have unsaved changes",
      },
      conflict: { title: "Conflict", description: "A conflict occurred" },
    },
  },

  export: {
    title: "Export for Production",
    subtitle:
      "Generate a .env file ready to deploy on your server. Sensitive values are shown in plain text - keep this file secure.",
    copyButton: "Copy to Clipboard",
    copied: "Copied!",
    downloadButton: "Download .env.prod",
    instructions:
      "Copy this file to your server:\n  scp .env.prod user@yourserver:/app/.env\nOr paste manually:\n  ssh user@yourserver && nano /app/.env",
    checklist: "Deployment Checklist",
    close: "Close",
  },
};
