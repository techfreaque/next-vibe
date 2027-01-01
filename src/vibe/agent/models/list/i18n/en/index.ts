export const translations = {
  tags: {
    models: "Models",
  },
  endpointCategories: {
    ai: "AI",
  },
  enums: {
    modelType: {
      text: "Text",
      image: "Image",
      video: "Video",
      audio: "Audio",
    },
    content: {
      mainstream: "Mainstream",
      open: "Open",
      uncensored: "Uncensored",
    },
    intelligence: {
      quick: "Quick",
      smart: "Smart",
      brilliant: "Brilliant",
    },
  },
  get: {
    title: "Model catalog",
    titleShort: "Model catalog",
    description:
      "Browse all AI models. Filter by type (text/image/video/audio), content level, intelligence. For video models: supportedDurations lists valid clip lengths in seconds, supportedAspectRatios lists valid ratios, supportedFrameImages shows accepted frame inputs (first_frame = image-to-video, last_frame = animate toward an end image), allowedPassthroughParameters lists extra options the model accepts (e.g. negative_prompt, cfg_scale), generateAudio indicates the model produces audio in the video. Pass model id as the model parameter when calling generate_video. A model gets the list in pages: the hint says how many there are, set page for the next ones.",
    dynamicTitle: "{{count}} models",
    dynamicTitleNone: "No model found",
    searchWords: {
      imageEditing: "edit editing editor retouch change picture photo",
    },
    hints: {
      page: "Models {{from}} to {{to}} of {{count}}. For the others set page to {{next}}, or narrow the search.",
      lastPage:
        "Models {{from}} to {{to}} of {{count}}. This is the last page.",
      none: "No model matches “{{query}}” ({{count}} searched). Try one word, such as a name or a maker, or search without words: type Image with input Image lists every model that edits pictures.",
      noneInFilters:
        "No model fits these filters together. Leave one of them out.",
      closest:
        "No model matches every word of “{{query}}”. These match the most.",
    },

    fields: {
      query: {
        label: "Search",
        description:
          "Words from a model's name, its maker or what it does, e.g. 'gemini', 'coding', 'uncensored', 'image editing', 'image-to-video'. All words are looked up, the best matches come back. Leave it empty to list by type and input alone.",
        placeholder: "e.g. GPT, Gemini, coding, uncensored…",
      },
      modelType: {
        label: "Type",
        description:
          "Filter by model type: text (chat/LLM), image (image generation), video, or audio (TTS/STT/music). Leave empty for all types.",
        placeholder: "All types",
      },
      inputType: {
        label: "Takes as input",
        description:
          "Only models that accept this kind of input. Together with type Image, the input Image lists the models that can edit a picture.",
        placeholder: "Any input",
      },
      contentLevel: {
        label: "Content level",
        description:
          "Filter by content policy. Mainstream = standard safety filters. Open = fewer restrictions. Uncensored = zero platform censorship.",
        placeholder: "All levels",
      },
      intelligence: {
        label: "Intelligence",
        description:
          "Minimum intelligence tier. Quick = fast & efficient. Smart = balanced quality. Brilliant = deep reasoning.",
        placeholder: "All levels",
      },
      page: {
        label: "Page",
        description:
          "Which page of the list to return, starting at 1. Leave it empty for the first.",
      },
    },

    response: {
      models: "Models",
      totalCount: "Total",
      matchedCount: "Matched",
      currentPage: "Page",
      totalPages: "Pages",
      hint: "Hint",
      model: {
        id: "Model ID",
        name: "Name",
        provider: "Provider",
        type: "Type",
        engine: "Voice engine",
        description: "Description",
        contextWindow: "Context",
        parameterCount: "Parameters",
        intelligence: "Intelligence",
        content: "Content",
        price: "Price (credits)",
        priceUnit: "Price basis",
        supportsTools: "Tools",
        utilities: "Capabilities",
        inputs: "Inputs",
        outputs: "Outputs",
        supportedDurations: "Durations (s)",
        supportedAspectRatios: "Aspect Ratios",
        supportedResolutions: "Resolutions",
        supportedFrameImages: "Frame Image Types",
        generateAudio: "Generates Audio",
        supportedSizes: "Exact Sizes",
        allowedPassthroughParameters: "Extra Parameters",
      },
    },

    priceUnit: {
      characters:
        "per {{amount}} characters ({{per1k}} credits per 1,000 characters)",
      audioSeconds: "per {{amount}} seconds of audio",
      image: "per image",
      clip: "per clip",
      clipSeconds: "per {{seconds}}-second clip",
      request: "per request",
      message:
        "per answer, the usual price (long chats and tool use cost more)",
    },
    errors: {
      server: {
        title: "Server Error",
        description: "Failed to retrieve model list. Please try again.",
      },
      network: {
        title: "Network Error",
        description: "Network connection failed. Please check your connection.",
      },
      unknown: {
        title: "Unknown Error",
        description: "An unexpected error occurred.",
      },
      validation: {
        title: "Validation Error",
        description: "Invalid filter parameters.",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "You must be logged in to view models.",
      },
      forbidden: {
        title: "Forbidden",
        description: "You do not have permission to access this resource.",
      },
      notFound: {
        title: "Not Found",
        description: "No models found.",
      },
      conflict: {
        title: "Conflict",
        description: "Request conflict.",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "You have unsaved changes.",
      },
    },

    success: {
      title: "Models loaded",
      description: "AI model list retrieved successfully.",
    },

    browser: {
      subtitle:
        "Every model on the platform with its price, context window and content level.",
      adminSubtitle:
        "The current models with their price. Voices of one engine share a card, older versions stand under Approved models.",
      voices: "{{count}} voices",
      emptyTitle: "No models match these filters",
      emptyHint: "Try another type or content level, or clear the search.",
      clearFilters: "Clear filters",
      toolCalls: "Tool calls",
      context: "{{size}} context",
      supportsTools: "✓ tools",
      noModels: "No models match your filters.",
      allLabel: "All",
      free: "Free",
      credits: "~{{cost}}cr",
      ctx: "ctx",
    },
  },
};
