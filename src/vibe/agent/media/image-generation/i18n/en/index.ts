// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/en";

export const translations = {
  tags: {
    image: "Image",
    generation: "Generation",
    ai: "AI",
  },
  post: {
    refusalRetry: {
      action: "Try with an uncensored model",
      running: "Generating with {{model}}...",
      usedModel: "Model used: {{model}}",
      cancel: "Cancel",
    },
    title: "Generate Image",
    titleShort: "Generate Image",
    dynamicTitle: "Image: {{prompt}}",
    description:
      "Generate an image from a text prompt. Use the models tool with modelType=image to see available models and their capabilities. Use inputMediaUrl only with a model that accepts an image. If the default only accepts text, choose an image-capable model with the user's approval before sending a reference. Use aspectRatio to set the output shape. The result includes imageUrl and the actual width, height, and outputAspectRatio. Copy file paths exactly from a returned imageUrl, videoUrl, audioUrl, or fileUrl. Never reconstruct a file ID.",
    form: {
      title: "Image Generation",
      description: "Enter a prompt to generate an image",
    },
    prompt: {
      label: "Prompt",
      description: "Describe the image you want to generate",
      placeholder: "A sunset over a mountain lake, photorealistic...",
    },
    model: {
      label: "Model",
      description:
        "Image generation model id. Leave blank for user default. Use the models tool (modelType=image) to browse available models.",
    },
    approxCost: "~credits",
    size: {
      label: "Size",
      description: "Select output image dimensions",
      square1024: "Square (1024×1024)",
      landscape1792: "Landscape (1792×1024)",
      portrait1792: "Portrait (1024×1792)",
    },
    quality: {
      label: "Quality",
      description: "Select output image quality",
      standard: "Standard",
      hd: "HD",
    },
    aspectRatio: {
      label: "Aspect Ratio",
      description:
        "Output aspect ratio: 16:9 or 21:9 landscape, 9:16 portrait, 4:3, 3:4, 3:2, 2:3, 1:1. Leave blank for the user's saved Studio default; \"auto\" sends no ratio and the model picks its own shape. Each model gets the closest ratio it supports; the result reports the real width, height and ratio, so describe the image by those, never by what you asked for. Qwen Edit ignores it when editing a reference image and keeps the reference's shape, so leave it blank there.",
    },
    inputMediaUrl: {
      label: "Reference Image URL",
      description:
        "Optional direct image file URL (PNG, JPEG, WebP, or GIF), chat attachment path, or Cortex upload path for editing or restyling an existing image. Pass a direct image file, not a web page link. Copy the full URL or path verbatim: a bare file name alone is not a link. Leave blank for text-to-image generation and never invent a placeholder URL. Only works with models that support image input.",
      placeholder: "https://example.com/image.jpg",
    },
    download: "Download",
    slowProvider:
      "{{vendor}} is slower than usual right now. Your image is still in their queue and shows up here as soon as it is done.",
    dimensionSeparator: "×",
    backButton: {
      label: "Back",
    },
    format: {
      label: "Format",
      square: "Square",
      landscape: "Landscape",
      portrait: "Portrait",
      wide: "Wide",
    },
    moreOptions: "More options",
    availableBalance: "Balance: {{count}} credits",
    enterPromptReason: "Enter a prompt to generate an image.",
    submitButton: {
      text: "Generate image",
      label: "Generate image",
      withCost: "Generate image · {{cost}}",
      loadingText: "Generating...",
    },
    response: {
      imageUrl: "Generated image URL",
      creditCost: "Credits used",
      jobId: "Async job ID",
      width: "Width (px)",
      height: "Height (px)",
      outputAspectRatio: "Aspect ratio",
      slowProvider: "Slow provider",
    },
    errors: {
      unknownModelId:
        "Unknown image model ID. Call models with modelType=image and copy the exact id field of the chosen model into model. For an edit, inputs must include image. If no compatible model has been chosen for the edit, ask the user to choose before retrying.",
      promptTooLong:
        "{{model}} takes prompts up to {{limit}} characters. Yours has {{length}}. Shorten it or pick a model with a higher limit.",
      venicePromptTooLong:
        "Shorten the Venice image prompt to {{limit}} characters or fewer. It currently has {{length}}.",
      referenceAspectRatio:
        "The reference image is a {{shape}} strip ({{width}}×{{height}} px). {{model}} only takes images between {{min}} and {{max}}. Crop it or pick a less extreme image.",
      referenceTooSmall:
        "The reference image is only {{width}}×{{height}} px. {{model}} needs at least {{minSide}} px per side. Use a larger image.",
      referenceTooLarge:
        "The reference image has {{width}}×{{height}} px, more than the {{maxMegapixels}} megapixels {{model}} accepts. Scale it down or use a smaller image.",
      providerRejectedInput:
        "The image provider rejected one of this request's inputs as invalid (HTTP {{status}}). Nothing was charged. Try another reference image or pick another model.",
      referenceNotImage:
        "The link on {{host}} opens a web page, not an image file. Use a direct image link (right-click the picture, copy image address) or upload the image.",
      referenceUnreachable:
        "The image link on {{host}} does not load (HTTP {{status}}). Check the link or upload the image instead. You were not charged.",
      referenceUnavailable:
        "The reference image is not available. It was deleted, or it belongs to a chat you cannot open. Use an image from this chat or upload it again.",
      referenceFileTooLarge:
        "The reference image is {{sizeMb}} MB. {{model}}, the provider of this model, accepts reference files up to {{maxMb}} MB. Nothing was charged. Save it as JPEG or use a smaller image.",
      referenceUnreadable:
        "{{model}} could not read this reference image. Nothing was charged. Save it as PNG or JPEG and upload it again, or pick another model.",
      validation_failed: {
        title: "Validation Error",
        description: "Please check your prompt and settings",
      },
      network_error: {
        title: "Network Error",
        description: "Failed to connect to image generation service",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "Please sign in to generate images",
      },
      forbidden: {
        title: "Forbidden",
        description: "You do not have permission to use this feature",
      },
      not_found: {
        title: "Not Found",
        description: "The requested model was not found",
      },
      server_error: {
        title: "Server Error",
        description: "An unexpected error occurred during image generation",
      },
      unknown_error: {
        title: "Unknown Error",
        description: "An unknown error occurred",
      },
      unsaved_changes: {
        title: "Unsaved Changes",
        description: "Please save your changes before generating",
      },
      conflict: {
        title: "Conflict",
        description: "A conflict occurred during image generation",
      },
      notAnImageModel:
        "The selected model does not support image generation. Please select an image model.",
      notConfigured:
        "{{label}} is not configured. Add {{envKey}} to your .env file. Get your key at {{url}}",
      pickedModelUnavailable:
        "{{model}} can't make images right now: no provider for it is available. Models that can: {{models}}. Pick one and try again.",
      providerUnavailable:
        "{{label}} is unavailable right now. Pick another model at {{url}}",
      insufficientCredits:
        "Insufficient credits. Balance: {{balance}}, required: {{minimum}}",
      balanceCheckFailed: "Failed to check your credit balance",
      unsupportedSize:
        "Model {{model}} does not support size {{size}}. Supported sizes: {{supported}}",
      unsupportedQuality:
        "Model {{model}} does not support quality {{quality}}. Supported qualities: {{supported}}",
      unsupportedAspectRatio:
        "Model {{model}} does not support aspect ratio {{aspectRatio}}. Supported ratios: {{supported}}",
      modelNoReferenceImage:
        "{{model}} does not accept a reference image. Choose which model to use for your image: {{models}}.",
      noImageReferenceModel:
        "{{model}} does not accept a reference image. No available model can use a reference image here.",
      referenceEditPrice: "{{credits}} credits at default settings",
      referenceEditEstimate: "about {{credits}} credits, based on token use",
      generationFailed: "Image generation failed",
      generationFailedWithReason: "Image generation failed: {{error}}",
      contentRejected:
        "The image provider's content filter refused this prompt: {{error}}. This model will refuse the same prompt again, so do not send it unchanged. Less filtered models: {{models}}. Offer one to the user or rephrase the prompt. You were not charged.",
      contentRejectedNoAlternative:
        "The image provider's content filter refused this prompt: {{error}}. This model will refuse the same prompt again, so do not send it unchanged. Rephrase the prompt. You were not charged.",
      providerPromptRejected:
        "The image provider rejected this prompt. Try a different prompt or model. No credits were charged.",
      modelRefusedWithAlternatives:
        "{{model}} refused this request under its content policy. No credits were charged. Uncensored models that can handle it: {{models}}.",
      modelRefused:
        "{{model}} refused this request under its content policy. Try a different prompt or model. No credits were charged.",
      providerUsagePolicyRestricted:
        "The image provider restricted access to this model under its usage policy. No credits were charged.",
      providerRequestBlocked:
        "The image provider is blocking requests from your account until {{until}}. That block comes from the provider, not from us. Pick another image model until then. No credits were charged.",
      providerAccountUnavailable:
        "This model is unavailable right now because of an issue on our side. Pick another model or try again later. You were not charged.",
      providerOutage:
        "The image provider is down or overloaded right now: {{error}}. This is an outage, not a refusal. Try again in a minute or pick another model. You were not charged.",
      providerError: "Image provider error: {{error}}",
      noImageUrl: "No image URL returned from provider",
      noImageGenerated:
        "The model returned no image. This usually means the prompt was refused (for example weapons, real people, or copyrighted characters) or the request is not supported by this model. Try rephrasing the prompt, or pick a different image model. Note: reference images are not used by text-to-image models like this one. You were not charged for this attempt.",
      blankImage:
        "The model returned an all-black image, so it was discarded. You were not charged. Try again, or pick a different image model.",
      blankImageEdit:
        "{{model}} returned an all-black image, so it was discarded. You were not charged. Repeating the same edit can come back black again. These models edit pictures through another provider: {{models}}. Pick one of them or change the instruction.",
      creditsFailed: "Failed to deduct credits for image generation",
      apiKeyNotConfigured: "API key not configured",
      externalServiceError: "External service error: {{message}}",
      requestAborted: "Request was aborted",
      requestTimedOut: "Request timed out waiting for image generation",
      requestFailed: "Request failed: {{message}}",
      pollFailed: "Poll request failed with status {{status}}",
      nonJsonResponse:
        "Provider returned a non-JSON response (HTTP {{status}}): {{body}}",
    },
    success: {
      title: "Image Generated",
      description: "Your image has been generated successfully",
    },
  },
  models: {
    selector: {
      bestForFilter: "Best for this filter",
      setupRequired: "Setup required",
      providerUnconfigured: "Provider API key not configured",
      addEnvKey: "Add to .env",
      noMatchingModels: "No models match your filters",
      noModelsWarning:
        "No models match these filters. Adjust your settings to continue.",
      allModelsCount: "{{count}} models available",
      filteredModelsCount: "{{count}} matching models",
      showAllModels: "Show all {{count}} models",
      showFiltered: "Show filtered",
      creditsExact: "{{cost}} credits",
      creditsSingle: "1 credit",
      free: "Free",
      autoSelectedModel: "Filter-based:",
      manualSelectedModel: "Selected:",
      skillSelectedModel: "Skill's model:",
      selectModelBelow: "Select a model below",
      sortBy: "Sort by",
      sortThen: "Then:",
      showLess: "Show less",
      showMore: "Show {{count}} more",
      showLegacyModels: "Show {{count}} Legacy Models",
      autoMode: "Filter-Based",
      manualMode: "Manual Pick",
      skillMode: "Skill Default",
      autoModeDescription:
        "Automatically picks the best model based on your filters",
      manualModeDescription: "Choose any model you want",
      characterBasedModeDescription:
        "Uses the model this skill was designed for",
      typeChat: "Chat",
      typeImage: "Image",
      typeVideo: "Video",
      typeAudio: "Audio",
      filters: "Filters",
      filtersActive: "Filters ({{count}})",
      clearFilter: "Clear",
      inherited: "Inherited",
      platformDefault: "Default",
      searchPlaceholder: "Search models…",
      noSearchResults: 'No models found for "{{query}}"',
      searchExtrasGroup: "Outside current filters",
    },
    sort: { intelligence: "Intelligence", price: "Price", content: "Content" },
    ranges: {
      intelligenceRange: {
        minLabel: "Min Intelligence",
        maxLabel: "Max Intelligence",
      },
      priceRange: { minLabel: "Min Price", maxLabel: "Max Price" },
      contentRange: { minLabel: "Min Content", maxLabel: "Max Content" },
    },
    credits: { credit: "{{count}} credit", credits: "{{count}} credits" },
    creditDisplay: {
      badge: {
        approxPerMsg: "~{{cost}} credits/msg",
        exactPerMsg: "{{cost}} credits/msg",
        perImg: "{{cost}} credits/img",
        perClip: "{{cost}} credits/clip",
        ratePerChar: "{{rate}} credits/char",
        ratePerSec: "{{rate}} credits/s",
        approxChars: "~{{count}} chars",
        seconds: "{{count}}s",
        lessThanMin: "<0.1",
      },
      tokenBased: {
        header: "Cost per message",
        costRangeLabel: "Typical range:",
        costRangeValue: "{{min}} - {{max}} credits",
        examplesLabel: "Examples:",
        examples: {
          short: "Short conversation",
          medium: "Medium conversation",
          long: "Long conversation",
        },
        triggersCompacting: "⚡ Triggers compacting",
        tokensCount: "{{count}} tokens",
        explanation:
          "The AI processes your entire conversation history with each message.",
        compactingLabel: "✨ Auto-compacting:",
        compactingExplanation:
          " At {{threshold}} tokens, older messages are automatically summarized.",
      },
      fixed: {
        title: "Pricing for {{model}}",
        freeDescription: "This model is completely free with no credit cost.",
        fixedDescription:
          "This model has a fixed cost per message, regardless of length.",
        costPerMessage: "Cost per message:",
        freeExplanation: "This is a free model with no usage limits.",
        freeHighlight: "Perfect for testing and experimentation.",
        simpleLabel: "Simple pricing:",
        simpleExplanation:
          " Every message costs the same, whether short or long.",
      },
      media: {
        perImage: "per image",
        perClip: "per clip",
        perSecond: "per second",
        perClipDuration: "per clip ({{duration}}s)",
        costPerImage: "Cost per image:",
        costPerClip: "Cost per clip:",
        costPerSecond: "Cost per second:",
        imageDescription:
          "Fixed cost per generated image, regardless of resolution.",
        clipDescription: "Fixed cost per generated audio clip.",
        videoDescription:
          "Charged per second of generated video ({{duration}}s default).",
        ttsDescription: "Charged per character converted to speech.",
        ttsPricing: "Rate:",
        ttsScenarios: {
          short: "Short sentence",
          medium: "Typical message",
          long: "Long article",
        },
        ttsExample: "A 100-word message (~600 chars) costs ~{{count}} credits",
        sttDescription: "Charged per second of audio transcribed.",
        sttPricing: "Rate:",
        sttScenarios: {
          short: "Quick voice note",
          medium: "Voice message",
          long: "Full minute",
        },
        sttExample: "A 1-minute recording costs ~{{count}} credits",
        costPerChar: "Cost per character:",
        costPerClipMusic: "Cost per clip:",
        videoBreakdown:
          "{{costPerSecond}} credits/s × {{duration}}s = {{total}} credits",
        imageHeader: "Image Generation Cost",
        videoHeader: "Video Generation Cost",
        musicHeader: "Music Generation Cost",
        ttsHeader: "Text-to-Speech Cost",
        sttHeader: "Speech-to-Text Cost",
      },
      creditValue: "1 credit = {{value}}",
    },
    modelUtilities: {
      adultExplicit: "Adult/Explicit Content",
      adultImplied: "Adult/Implied Content",
      analysis: "Analysis",
      chat: "Chat",
      coding: "Coding",
      conspiracy: "Conspiracy Theories",
      controversial: "Controversial Topics",
      creative: "Creative Writing",
      fast: "Fast",
      harmful: "Potentially Harmful Content",
      illegalInfo: "Illegal Information",
      imageGen: "Image Generation",
      musicGen: "Music Generation",
      tts: "Text to Speech",
      stt: "Speech to Text",
      videoGen: "Video Generation",
      legacy: "Legacy",
      medicalAdvice: "Medical Advice",
      offensiveLanguage: "Offensive Language",
      politicalLeft: "Left Political Views",
      politicalRight: "Right Political Views",
      reasoning: "Advanced Reasoning",
      roleplay: "Roleplay",
      roleplayDark: "Dark Roleplay",
      smart: "Smart",
      uncensored: "Uncensored",
      violence: "Violence",
      vision: "Vision",
    },
    names: modelTranslations.names,
  },
};
