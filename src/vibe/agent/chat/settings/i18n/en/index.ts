// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/en";

export const translations = {
  category: "Chat",
  tags: {
    settings: "Settings",
  },
  voices: {
    MALE: "Male voice",
    FEMALE: "Female voice",
  },
  enums: {
    viewMode: {
      linear: "Linear",
      threaded: "Threaded",
      flat: "Flat",
      debug: "Debug",
    },
    detailsDisplay: {
      auto: "Automatic (open while the AI works)",
      compact: "Compact",
      expanded: "Always expanded",
      collapsed: "Always collapsed",
      answersOnly: "Answers only",
      hidden: "Hidden (questions and answers only)",
    },
    provider: {
      AUTO: "Auto",
      BRAVE: "Brave",
      MOJEEK: "Mojeek",
      YEP: "Yep",
      KAGI: "Kagi",
    },
  },
  get: {
    automationTitle: "Background automation",
    fields: {
      section: {
        label: "Section",
      },
    },
    title: "Settings",
    titleShort: "Chat Settings",
    description: "Retrieve user's chat settings and preferences",
    errors: {
      validation: {
        title: "Validation Error",
        description: "Invalid request parameters",
      },
      network: {
        title: "Network Error",
        description: "Failed to connect to the server",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "You must be logged in to access settings",
      },
      forbidden: {
        title: "Forbidden",
        description: "You don't have permission to access this resource",
      },
      notFound: {
        title: "Not Found",
        description: "Settings not found",
      },
      server: {
        title: "Server Error",
        description: "An error occurred while retrieving settings",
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
        description: "A conflict occurred with the current state",
      },
    },
    success: {
      title: "Success",
      description: "Settings retrieved successfully",
    },
  },
  post: {
    title: "Save Settings",
    titleShort: "Save Settings",
    description: "Update user's chat settings and preferences",
    container: {
      title: "Chat Settings",
    },
    selectedModel: {
      label: "Selected Model",
    },
    selectedSkill: {
      label: "Selected Skill",
    },
    activeFavoriteId: {
      label: "Active Favorite",
    },
    ttsLanguage: "Spoken language",
    sttLanguage: "Transcription language",
    ttsAutoplay: {
      label: "TTS Autoplay",
    },
    viewMode: {
      label: "View Mode",
    },
    conversationLength: {
      title: "Conversation length",
      description:
        "Above this limit older messages are summarised: a higher value keeps more of the chat word for word and costs more per answer.",
      tooltipTitle: "What counts towards the limit",
      tooltipBody:
        "Everything the AI reads for a reply, not only your messages. Attachments, the skill and the tool list use part of it. If a summary would free too little, it waits.",
      tooltipModelCap: "Current model supports up to {cap} tokens.",
      default: "default",
      tokens: "tokens",
      modelMax: "model max",
      resetToDefault: "Reset to default ({value})",
      cheaper: "cheaper",
      longer: "longer",
      barCheap: "Lower cost · shorter conversation",
      barBalanced: "Balanced cost and length",
      barRich: "Longer conversation · higher cost",
      barMax: "Longest conversation · highest cost",
    },
    detailsDisplay: {
      label: "Thinking and tool calls",
      description:
        "How reasoning and tool calls show in the chat. Compact folds each run of steps into one line above the answer.",
    },
    turnStepLimit: {
      save: "Save",
      label: "Steps per turn",
      description:
        "How many tool-call rounds the AI can run before it pauses. Choose from 5 to 500.",
    },
    monthlyCreditLimit: {
      refused:
        "This request would exceed your monthly credit limit. Change the limit in Settings to start more paid work.",
      label: "Monthly credit limit",
      description:
        "Share one limit across chat, tools, API calls and sub-agents billed to this account. The limit resets on the first day of each month at 00:00 UTC.",
    },
    turnCreditLimit: {
      label: "Credits per turn",
      description:
        "How many credits one answer may spend, tool calls included, before the AI pauses. 0 means no limit.",
      save: "Save",
      noLimit: "No limit",
    },
    codingAgent: {
      label: "Coding agent",
      description: "Writes and changes code when a chat asks for it.",
      choose: "Choose an agent",
      skillDefault: "Vibe Coder’s default",
      consentMissing: "Turn on “Uncensored models” to run this one.",
      subscription: "Your {{name}} subscription",
      signedOut:
        "{{name}} is signed out. Sign in again or choose another agent.",
      usedNext: "used next",
      accounts: "Accounts",
      connect: "Connect",
      notConnected: "Use your {{plan}} plan instead of credits.",
      favoriteGone: "This favorite was deleted. Choose another agent.",
      modelGone: "This model is no longer available. Choose another one.",
      openCodeGone: "OpenCode has no model left to run. Choose another agent.",
      optionUnsupported: "This model does not support that setting.",
      folderMissing:
        "There is no folder {{folder}} on this computer. Check the path.",
      subscriptionsFailed: "Your subscriptions could not be read.",
      retry: "Try again",
      quota: {
        left: "{{percent}}% left this week",
        usedUp: "used up until {{time}}",
      },
      sections: {
        subscriptions: "Your subscriptions",
        favorites: "Favorites",
        credits: "Paid with credits",
      },
      options: {
        fromFavorite: "As saved in the favorite",
        noFolder: "No project folder",
      },
    },
    searchProvider: {
      label: "Search Provider",
      description:
        "Your preferred web search engine. Auto tries Brave, then Mojeek, Yep and Kagi, using the first one that is configured and returns results.",
    },
    pulseCost: {
      last: "Last charged session: {{last}} credits.",
      average:
        "Last charged session: {{last}} credits. Average of the last {{sessions}}: {{average}}.",
    },
    dreaming: {
      title: "Dreaming",
      description:
        "AI sorts your brain while you sleep - consolidates memories, cleans up documents, surfaces what matters.",
      toggle: {
        label: "Enable Dreaming",
      },
      schedule: {
        label: "Schedule",
        options: {
          nightlyAt2: "2:00 AM nightly",
          weekdaysAt2: "2:00 AM weekdays",
          weekdaysAt8: "8:00 AM weekdays",
          every6h: "Every 6 hours",
          every12h: "Every 12 hours",
        },
      },
      favoriteId: {
        label: "Favorite slot",
        defaultOption: "Default (Thea)",
      },
      prompt: {
        label: "Session prompt",
        placeholder:
          "What should Thea focus on this session? Leave blank for the default.",
        defaultPrompt:
          "Run your dreaming session. Reorganize and consolidate the cortex - memories, documents, threads. Leave everything cleaner and more organized.",
      },
      lastRun: "Last run:",
      neverRun: "Never run",
      folderLink: "Open Dreams folder",
      nightCost: {
        one: "Your last night cost {{credits}} credits.",
        usual:
          "A night usually costs you {{credits}} credits, going by your last {{nights}}.",
        none: "The price depends on how much you wrote that day. After your first night you see here what it cost you.",
        onlyNew: "It only runs when there's something new.",
      },
      sessionCost:
        "Per session: max {{steps}} steps. Stops once it passes {{cap}} credits.",
      runNow: "Run now",
    },
    autopilot: {
      title: "Autopilot",
      description:
        "AI works your queue while you're away - picks up next steps, advances projects, handles what's waiting.",
      toggle: {
        label: "Enable Autopilot",
      },
      schedule: {
        label: "Schedule",
        options: {
          nightlyAt2: "2:00 AM nightly",
          weekdaysAt2: "2:00 AM weekdays",
          weekdaysAt8: "8:00 AM weekdays",
          every6h: "Every 6 hours",
          every12h: "Every 12 hours",
        },
      },
      favoriteId: {
        label: "Favorite slot",
        defaultOption: "Default (Thea)",
      },
      prompt: {
        label: "Session prompt",
        placeholder:
          "What should Hermes focus on this session? Leave blank for the default.",
        defaultPrompt:
          "Run your autopilot session. Pick up where active projects left off - advance next steps, handle queued work, keep things moving.",
      },
      lastRun: "Last run:",
      neverRun: "Never run",
      folderLink: "Open Autopilot folder",
      sessionCost:
        "Per session: max {{steps}} steps. Stops once it passes {{cap}} credits.",
      runNow: "Run now",
    },
    mama: {
      title: "Platform Heartbeat",
      description:
        "Thea monitors your production instance - checks health, advances features, handles marketing, sends news. One shared slot across all admins.",
      toggle: {
        label: "Enable Mama Mode",
      },
      schedule: {
        label: "Schedule",
        options: {
          every4h: "Every 4 hours",
          every6h: "Every 6 hours",
          every12h: "Every 12 hours",
          daily: "Daily at midnight",
        },
      },
      prompt: {
        label: "Session prompt",
        placeholder: "What should Thea focus on? Leave blank for the default.",
        defaultPrompt:
          "Run your mama session. Check platform health, review error logs, advance any pending feature work, and draft any needed announcements. Leave a summary in /documents/mama/log/.",
      },
      lastRun: "Last run:",
      neverRun: "Never run",
      runNow: "Run now",
    },
    webPinnedTools: {
      label: "Web sidebar pinned tools",
    },
    errors: {
      scheduleTooFrequent: {
        title: "Schedule too frequent",
        description:
          "Background sessions can run at most once every {{minutes}} minutes. Each run is a billed AI session. Pick an hourly or daily schedule.",
      },
      validation: {
        title: "Validation Error",
        description: "Invalid settings provided",
      },
      network: {
        title: "Network Error",
        description: "Failed to save settings",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "You must be logged in to update settings",
      },
      forbidden: {
        title: "Forbidden",
        description: "You don't have permission to update settings",
      },
      notFound: {
        title: "Not Found",
        description: "Settings not found",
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
        description: "Settings conflict occurred",
      },
    },
    success: {
      title: "Settings Saved",
      description: "Your settings have been saved successfully",
    },
  },
  patch: {
    chatModel: {
      label: "Chat Model",
      placeholder: "System default",
    },
  },
  models: { names: modelTranslations.names },
};
