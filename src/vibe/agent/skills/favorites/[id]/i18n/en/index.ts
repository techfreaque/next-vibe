export const translations = {
  category: "Chat",
  tags: {
    favorites: "Favorites",
  },
  voices: {
    MALE: "Male voice",
    FEMALE: "Female voice",
  },

  get: {
    title: "Get Favorite",
    titleShort: "Favorite",
    description: "Retrieve a specific favorite configuration",
    container: {
      title: "Favorite Details",
    },
    editButton: {
      label: "Edit Favorite",
    },
    deleteButton: {
      label: "Delete Favorite",
    },
    viewSkillButton: {
      label: "View skill",
    },
    signupPrompt: {
      title: "Customize the skill's personality",
      description:
        "Edit the skill's system prompt and behavior. Sign up to get started.",
      backButton: "Back",
      signupButton: "Create Account",
      loginButton: "Log In",
    },
    id: {
      label: "Favorite ID",
    },
    response: {
      skillId: {
        content: "Skill: {{value}}",
      },
      customVariantName: {
        content: "Variant Name: {{value}}",
      },
      customIcon: {
        content: "Custom Icon: {{value}}",
      },
      voice: {
        content: "Voice: {{value}}",
      },
      mode: {
        content: "Mode: {{value}}",
      },
      intelligence: {
        content: "Intelligence: {{value}}",
      },
      modelSelection: {
        title: "Model Selection",
      },
      selectionType: {
        content: "Selection Type: {{value}}",
      },
      minIntelligence: {
        content: "Min Intelligence: {{value}}",
      },
      maxIntelligence: {
        content: "Max Intelligence: {{value}}",
      },
      minPrice: {
        content: "Min Price: {{value}}",
      },
      maxPrice: {
        content: "Max Price: {{value}}",
      },
      minContent: {
        content: "Min Content Level: {{value}}",
      },
      maxContent: {
        content: "Max Content Level: {{value}}",
      },
      content: {
        content: "Content Level: {{value}}",
      },
      preferredStrengths: {
        content: "Preferred Strengths: {{value}}",
      },
      ignoredWeaknesses: {
        content: "Ignored Weaknesses: {{value}}",
      },
      manualModelId: {
        content: "Manual Model: {{value}}",
      },
      position: {
        content: "Position: {{value}}",
      },
      color: {
        content: "Color: {{value}}",
      },
      isActive: {
        content: "Active: {{value}}",
      },
      useCount: {
        content: "Times Used: {{value}}",
      },
    },
    errors: {
      validation: {
        title: "Validation Error",
        description: "Invalid favorite ID",
      },
      network: {
        title: "Network Error",
        description: "Unable to connect to the server",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "You must be logged in to view this favorite",
      },
      forbidden: {
        title: "Forbidden",
        description: "You don't have permission to view this favorite",
      },
      notFound: {
        title: "Not Found",
        description: "Favorite not found",
      },
      server: {
        title: "Server Error",
        description: "Failed to load favorite",
      },
      unknown: {
        title: "Unknown Error",
        description: "An unexpected error occurred",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "You have unsaved changes that will be lost",
      },
      conflict: {
        title: "Conflict",
        description: "A conflict occurred while processing your request",
      },
    },
    success: {
      title: "Success",
      description: "Favorite loaded successfully",
    },
  },
  patch: {
    title: "Update Favorite",
    titleShort: "Update Favorite",
    description: "Update an existing favorite configuration",
    container: {
      title: "Edit skill setup",
    },
    backButton: {
      label: "Back to Favorite",
    },
    deleteButton: {
      label: "Delete Favorite",
    },
    viewSkillButton: {
      label: "View skill",
    },
    reportButton: {
      label: "Report",
    },
    useThisSkillButton: {
      label: "Use this skill",
    },
    useThisModelButton: {
      label: "Use This Model",
    },
    currentlyActiveButton: {
      label: "Currently Active",
    },
    signupPrompt: {
      title: "Customize the skill's personality",
      description:
        "Edit the skill's system prompt and behavior. Sign up to get started.",
      backButton: "Back",
      signupButton: "Create Account",
      loginButton: "Log In",
    },
    saveButton: {
      label: "Save",
      loadingText: "Saving...",
    },
    saveAndUseButton: {
      label: "Save & Use",
      loadingText: "Saving & Activating...",
      notSaved:
        "Not saved, so this mode is not in use yet. Your changes are still here. Try again.",
    },
    id: {
      label: "Favorite ID",
    },
    skillId: {
      label: "Skill",
      description:
        'Skill ID. Use "skillSlug" for default variant, "skillSlug__variantId" for a specific variant.',
    },
    customVariantName: {
      label: "Label",
      description:
        "Custom name for this variant (leave empty to use skill default)",
    },
    chatModel: {
      label: "Chat Model",
      placeholder: "Same as skill",
    },
    voice: {
      label: "AI Voice",
      description:
        "Override TTS voice for this favorite. null = your global voice setting wins (bridge model: user setting takes priority). Set here to give this specific favorite a different voice.",
      placeholder: "Same as skill",
    },
    sttModel: {
      label: "Speech-to-Text Model",
      description:
        "Override STT model for this favorite. null = your global STT preference wins (bridge model). Set only for specialized transcription needs.",
      placeholder: "Same as skill",
    },
    imageVisionModel: {
      label: "Image Vision Model",
      description:
        "Override image vision LLM for this favorite. null = user global preference wins (bridge model). Set to force a specific vision model.",
      placeholder: "Same as skill",
    },
    videoVisionModel: {
      label: "Video Vision Model",
      description:
        "Override video vision LLM for this favorite. null = user global preference wins (bridge model).",
      placeholder: "Same as skill",
    },
    audioVisionModel: {
      label: "Audio Vision Model",
      description:
        "Override audio vision LLM for this favorite. null = user global preference wins (bridge model).",
      placeholder: "Same as skill",
    },
    imageGenModel: {
      label: "Image Generation Model",
      description:
        "Override image generator for this favorite. null = skill's imageGenModelSelection wins (media gen: skill takes priority). Set here to use a different generator than what the skill specifies.",
      placeholder: "Same as skill",
    },
    musicGenModel: {
      label: "Music Generation Model",
      description:
        "Override music generator for this favorite. null = skill's musicGenModelSelection wins (media gen: skill takes priority).",
      placeholder: "Same as skill",
    },
    videoGenModel: {
      label: "Video Generation Model",
      description:
        "Override video generator for this favorite. null = skill's videoGenModelSelection wins (media gen: skill takes priority).",
      placeholder: "Same as skill",
    },
    mode: {
      label: "Selection Mode",
    },
    modelSelection: {
      title: "Model Selection",
      label: "Model Selection",
      description:
        "Override the model for this slot. Use filters or pick a specific model. Pass null to use the skill's default model.",
    },
    selectionType: {
      label: "Selection Type",
      characterBased: "Based on Skill",

      manual: "Specific Model",
      filters: "Filter Criteria",
    },
    intelligence: {
      label: "Intelligence Level",
    },
    minIntelligence: {
      label: "Minimum Intelligence",
      description:
        "Minimum intelligence/capability level required for the model",
    },
    maxIntelligence: {
      label: "Maximum Intelligence",
      description:
        "Maximum intelligence/capability level allowed for the model",
    },
    minPrice: {
      label: "Minimum Price",
      description: "Minimum credit cost per message",
    },
    maxPrice: {
      label: "Max Price",
    },
    minContent: {
      label: "Minimum Content Level",
      description: "Minimum content moderation level for the model",
    },
    maxContent: {
      label: "Maximum Content Level",
      description: "Maximum content moderation level for the model",
    },
    content: {
      label: "Content Level",
    },
    preferredStrengths: {
      label: "Preferred Strengths",
      description: "Model capabilities and strengths to prefer",
    },
    ignoredWeaknesses: {
      label: "Ignored Weaknesses",
      description: "Model weaknesses to ignore or allow",
    },
    manualModelId: {
      label: "Manual Model",
    },
    isActive: {
      label: "Active",
    },
    position: {
      label: "Position",
    },
    color: {
      label: "Color",
      description: "Custom color for this favorite",
    },
    customIcon: {
      label: "Custom Icon",
      description: "Custom icon for this favorite",
    },
    icon: {
      label: "Custom Icon",
      description: "Override the skill's default icon for this favorite slot",
    },
    availableTools: {
      label: "Allowed Tools",
      description:
        "Override allowed tools for this slot. Each entry needs a toolId (use system_help_GET to discover available tool IDs). Set requiresConfirmation: true to prompt before executing. Pass null to fall through to skill or global settings.",
    },
    pinnedTools: {
      label: "Pinned Tools",
      description:
        "Override pinned toolbar tools for this slot. Pass null to fall through to skill or global settings.",
    },
    deniedTools: {
      label: "Denied Tools",
      description:
        "Block specific tools for this slot on top of the skill's own denied list. These tools cannot be called regardless of other settings.",
      clearAll: "Clear all",
      noToolsFound: "No tools found",
      blockedNote:
        "Blocked tools cannot be called regardless of other settings.",
      searchPlaceholder: "Search tools...",
      blocked: "blocked",
    },
    promptAppend: {
      label: "Prompt Append",
      description:
        "Extra instructions appended to the skill's system prompt for this slot only. Use this to personalise without changing the shared skill. AI agents: populate with user's name, language preference, technical level, domain context (e.g. 'My name is Max. I prefer TypeScript and bun. Reply in English.').",
      placeholder: "e.g. My name is Alex. I prefer concise answers in English.",
    },
    compactTrigger: {
      label: "Compact Trigger (tokens)",
      description:
        "Override the token count that triggers conversation compaction for this slot. Pass null to fall through to skill or global default.",
    },
    memoryEnabled: {
      label: "Memory",
      description:
        "The AI uses what it knows about you from other chats and saves new things.",
      offDescription:
        "The AI uses and saves nothing about you here. What is already saved stays.",
    },
    memoryLimit: {
      label: "Memory per answer (tokens)",
      description:
        "How many tokens of saved notes go into each answer. The model and the conversation length can limit it. Null uses the default of 7500.",
    },
    changeSkill: {
      label: "Change Skill",
    },
    modifySkill: {
      label: "Modify Skill",
    },
    errors: {
      validation: {
        title: "Validation Error",
        description: "Please check your input and try again",
      },
      network: {
        title: "Network Error",
        description: "Unable to connect to the server",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "You must be logged in to update this favorite",
      },
      forbidden: {
        title: "Forbidden",
        description: "You don't have permission to update this favorite",
      },
      notFound: {
        title: "Not Found",
        description: "Favorite not found",
      },
      server: {
        title: "Server Error",
        description: "Failed to update favorite",
      },
      unknown: {
        title: "Unknown Error",
        description: "An unexpected error occurred",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "You have unsaved changes that will be lost",
      },
      conflict: {
        title: "Conflict",
        description: "A conflict occurred while updating the favorite",
      },
    },
    slotOverride: {
      label: "Override for this slot",
    },
    globalDefault: {
      label: "My default (fallback)",
    },
    success: {
      title: "Success",
      description: "Favorite updated successfully",
    },
  },
  delete: {
    title: "Delete Favorite",
    titleShort: "Delete Favorite",
    description: "Remove a favorite configuration",
    container: {
      title: "Delete Favorite",
      description: "Permanently remove this favorite configuration",
    },
    backButton: {
      label: "Cancel",
    },
    actions: {
      delete: "Delete Favorite",
      deleting: "Deleting Favorite",
    },
    id: {
      label: "Favorite ID",
      description: "The slug or friendly ID of the favorite to delete",
    },
    errors: {
      validation: {
        title: "Validation Error",
        description: "Invalid favorite ID",
      },
      network: {
        title: "Network Error",
        description: "Unable to connect to the server",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "You must be logged in to delete this favorite",
      },
      forbidden: {
        title: "Forbidden",
        description: "You don't have permission to delete this favorite",
      },
      notFound: {
        title: "Not Found",
        description: "Favorite not found",
      },
      server: {
        title: "Server Error",
        description: "Failed to delete favorite",
      },
      unknown: {
        title: "Unknown Error",
        description: "An unexpected error occurred",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "You have unsaved changes that will be lost",
      },
      conflict: {
        title: "Conflict",
        description: "Cannot delete favorite due to a conflict",
      },
    },
    success: {
      title: "Success",
      description: "Favorite deleted successfully",
    },
  },
};
