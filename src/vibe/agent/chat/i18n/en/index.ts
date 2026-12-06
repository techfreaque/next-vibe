export const translations = {
  category: "Chat",
  tags: {
    threads: "Threads",
    folders: "Folders",
    files: "Files",
    messages: "Messages",
    characters: "Skills",
    memories: "Memories",
    favorites: "Favorites",
    credits: "Credits",
    balance: "Balance",
    permissions: "Permissions",
    hotkey: "Hotkey",
    cli: "CLI",
    speech: "Speech",
    sharing: "Sharing",
    settings: "Settings",
  },
  config: {
    appName: "unbottled.ai",
    folders: {
      private: "Private",
      shared: "Shared",
      public: "Public",
      incognito: "Incognito",
      background: "Background",
      remote: "Remote",
    },
    foldersShort: {
      private: "Private",
      shared: "Shared",
      public: "Public",
      incognito: "Incognito",
      background: "Background",
      remote: "Remote",
    },
  },
  enums: {
    role: {
      user: "User",
      assistant: "Assistant",
      system: "System",
      tool: "Tool",
      error: "Error",
    },
    threadModerationStatus: {
      visible: "Visible",
      underReview: "Under review",
      removed: "Removed",
    },
    threadReportReason: {
      spam: "Spam",
      illegal: "Illegal content",
      abuse: "Abuse or harassment",
      csamFlag: "Child safety concern",
      other: "Other",
    },
    threadModerationAction: {
      dismiss: "Dismiss reports (restore)",
      remove: "Remove content",
      banAuthor: "Remove and ban author",
    },
    threadStatus: {
      active: "Active",
      archived: "Archived",
      deleted: "Deleted",
    },
    viewMode: {
      linear: "Linear",
      threaded: "Threaded",
      flat: "Flat",
      debug: "Debug",
    },
  },
  components: {
    sidebar: {
      login: "Login",
      logout: "Logout",
      footer: {
        account: "Account",
        profile: "Profile",
        balance: "Balance",
        buy: "Buy",
        freeCreditsLeft: "Free credits",
      },
    },
    credits: {
      credit: "{{count}} credit",
      credits: "{{count}} credits",
    },
    navigation: {
      subscription: "Subscription & Credits",
      referral: "Referral Program",
      help: "Help",
      about: "About",
    },
    confirmations: {
      deleteMessage: "Are you sure you want to delete this message?",
    },
    welcomeTour: {
      authDialog: {
        title: "Unlock Private & Shared Folders",
        description:
          "Sign up or log in to access private and shared folders. Your chats will sync across devices.",
        continueTour: "Continue Tour",
        signUp: "Sign Up / Login",
      },
      buttons: {
        back: "Back",
        close: "Close",
        last: "Finish",
        next: "Next",
        skip: "Skip",
      },
      welcome: {
        title: "Welcome to {{appName}}!",
        description:
          "Your privacy-first AI platform with {{modelCount}} models, user-controlled content filtering, and free speech principles.",
        subtitle: "Let's take a quick tour to get you started.",
      },
      aiCompanion: {
        title: "Choose Your AI Companion",
        description:
          "Select from {{modelCount}} AI models including mainstream, open-source, and uncensored options.",
        tip: "Click to open the model selector and pick your companion.",
      },
      rootFolders: {
        title: "Your Chat Folders",
        description:
          "Organize your chats in different folders, each with unique privacy settings:",
        private: {
          name: "Private",
          suffix: "— only you can see",
        },
        incognito: {
          name: "Incognito",
          suffix: "— no history saved",
        },
        shared: {
          name: "Shared",
          suffix: "— collaborate with others",
        },
        public: {
          name: "Public",
          suffix: "— visible to everyone",
        },
      },
      privateFolder: {
        name: "Private",
        suffix: "Folder",
        description:
          "Your private chats are only visible to you. Perfect for sensitive topics.",
      },
      incognitoFolder: {
        name: "Incognito",
        suffix: "Folder",
        description:
          "Chat without saving history to the server. Messages are stored locally in your browser and persist until you clear them.",
        note: "No data is stored on our servers during incognito sessions (generated media is stored temporarily for technical reasons).",
      },
      sharedFolder: {
        name: "Shared",
        suffix: "Folder",
        description:
          "Collaborate with specific people by sharing access to this folder.",
      },
      publicFolder: {
        name: "Public",
        suffix: "Folder",
        description:
          "Share your AI conversations with the world. Others can view and fork your threads.",
        note: "Everything in Public is visible to all users and search engines.",
      },
      newChatButton: {
        title: "Start a New Chat",
        description: "Click here to start a fresh conversation in any folder.",
      },
      sidebarLogin: {
        title: "Sign In to Unlock More",
        description:
          "Create a free account to access Private and Shared folders, sync your conversation history across devices, and let the AI remember things about you.",
        tip: "It's free to sign up!",
      },
      subscriptionButton: {
        title: "Credits & Subscription",
        description:
          "Get {{credits}} credits/month with a subscription for just {{price}}/month. Free accounts get {{freeCredits}} credits/month, {{freeCreditsMax}} with the newsletter.",
      },
      chatInput: {
        title: "Type Your Message",
        description:
          "Type your message here and press Enter or click Send to chat with your AI companion.",
        tip: "Use Shift+Enter for a new line. You can also attach files and images.",
      },
      voiceInput: {
        title: "Voice Input",
        description: "Use your microphone to speak to your AI companion:",
        options: {
          transcribe: "Transcribe speech to text",
          sendAudio: "Send audio directly to the AI",
          pauseResume: "Pause and resume recording",
        },
      },
      callMode: {
        title: "Call Mode",
        description:
          "Enable Call Mode for a hands-free, voice-driven conversation experience with real-time AI responses.",
        tip: "Perfect for when you're on the go or prefer speaking over typing.",
      },
      complete: {
        title: "You're All Set!",
        description:
          "You've completed the tour! Start chatting with your AI companion now.",
        help: "Need help? Click the question mark icon in the sidebar anytime.",
      },
      authUnlocked: {
        unlocked: "Unlocked!",
        privateDescription:
          "Your private folder is now available. All chats here are only visible to you.",
        privateNote:
          "Private chats sync across all your devices automatically.",
        sharedDescription:
          "Your shared folder is now available. Invite others to collaborate on AI conversations.",
        sharedNote:
          "You control who has access to your shared folders and threads.",
      },
    },
  },
  selector: {
    loading: "Loading...",
    best: "Best Match",
    free: "FREE",
    creditsSingle: "1 credit",
    creditsExact: "{{cost}} credits",
    modelOnly: "Model Only",
    editModelSettings: "Edit model settings",
    editSettings: "Edit settings",
    switchSkill: "Switch Skill",
    editSkill: "Edit Skill",
    delete: "Delete",
    autoSelectedModel: "FILTER-BASED",
    manualSelectedModel: "MANUALLY SELECTED",
    intelligence: "Intelligence",
    contentFilter: "Content",
    maxPrice: "Max Price",
    modelSelection: "Model Selection",
    autoModeDescription: "Best model is selected based on your filters",
    manualModeDescription: "Choose a specific model manually",
    autoMode: "Filter-Based",
    manualMode: "Manual",
    allModelsCount: "All {{count}} models",
    filteredModelsCount: "{{count}} models match filters",
    showFiltered: "Show filtered",
    showAllModels: "Show all models",
    showLess: "Show less",
    showMore: "Show {{remaining}} more",
    showLegacyModels_one: "Show {{count}} Legacy Model",
    showLegacyModels_other: "Show {{count}} Legacy Models",
    noMatchingModels: "No matching models",
    noModelsWarning: "No models match your filters",
    useOnce: "Use Once",
    saveAsDefault: "Add to favorites",
    deleteSetup: "Delete Setup",
    content: "Search content...",
    characterSetup: "Skill Setup",
    noResults: "No results",
    add: "Add to favorites",
    added: "Added",
    addNew: "Add New",
    searchSkills: "Search skills...",
    createCustom: "Create Custom",
    customizeSettings: "Customize Settings",
    requirements: {
      characterConflict: "Skill requirement conflicts",
      tooLow: "too low",
      tooHigh: "too high",
      min: "min",
      max: "max",
    },
  },
  common: {
    newChat: "New Chat",
    privateChats: "Private Chats",
    search: "Search",
    delete: "Delete",
    cancel: "Cancel",
    save: "Save",
    edit: "Edit",
    settings: "Settings",
    close: "Close",
    toggleSidebar: "Toggle sidebar",
    lightMode: "Light Mode",
    darkMode: "Dark Mode",
    searchPlaceholder: "Search...",
    searchThreadsPlaceholder: "Search threads...",
    searchResults: "Search Results",
    noChatsFound: "No chats found",
    noThreadsFound: "No threads found",
    enableTTSAutoplay: "Enable TTS Autoplay",
    disableTTSAutoplay: "Disable TTS Autoplay",
    selector: {
      country: "Country",
      language: "Language",
    },
    copyButton: {
      copied: "Copied!",
      copyToClipboard: "Copy to clipboard",
      copyAsMarkdown: "Copy as Markdown",
      copyAsText: "Copy as Text",
    },
    assistantMessageActions: {
      cancelLoading: "Cancel loading",
      stopAudio: "Stop audio",
      playAudio: "Play audio",
      answerAsAI: "Answer as AI model",
      deleteMessage: "Delete message",
    },
    characterSelector: {
      placeholder: "Select skill",
      addNewLabel: "Create custom skill",
      grouping: {
        bySource: "By Source",
        byCategory: "By Category",
        sourceLabels: {
          builtIn: "Built-in",
          my: "My Skills",
          community: "Community",
        },
        sourceIcons: {
          builtIn: "sparkles",
          my: "user",
          community: "people",
        },
      },
      addDialog: {
        title: "Create Custom Skill",
        fields: {
          name: {
            label: "Name",
            placeholder: "Enter skill name",
          },
          icon: {
            label: "Icon (emoji)",
            placeholder: "😊",
          },
          description: {
            label: "Description",
            placeholder: "Brief description of the skill",
          },
          systemPrompt: {
            label: "System Prompt",
            placeholder: "Define how the skill behaves...",
          },
          category: {
            label: "Category",
          },
        },
        createCategory: "Create Category",
        cancel: "Cancel",
        create: "Create Skill",
      },
      addCategoryDialog: {
        title: "Create Category",
        fields: {
          name: {
            label: "Category Name",
            placeholder: "Enter category name",
          },
          icon: {
            label: "Icon (emoji)",
            placeholder: "📁",
          },
        },
        cancel: "Cancel",
        create: "Create Category",
      },
    },
  },
  actions: {
    newChatInFolder: "New chat in folder",
    newFolder: "New Folder",
    deleteFolder: "Delete Folder",
    deleteMessage: "Delete message",
    deleteThisMessage: "Delete this message",
    searchEnabled: "Search enabled",
    searchDisabled: "Search disabled",
    answerAsAI: "Answer as AI model",
    retry: "Retry with different model/skill",
    branch: "Branch conversation from here",
    editMessage: "Edit message",
    stopAudio: "Stop audio playback",
    playAudio: "Play audio",
    copyContent: "Copy to clipboard",
  },
  dialogs: {
    searchAndCreate: "Search & Create",
    deleteChat: 'Delete chat "{{title}}"?',
    deleteFolderConfirm:
      'Delete folder "{{name}}" and move {{count}} chat(s) to General?',
  },
  views: {
    linearView: "Linear view (ChatGPT style)",
    threadedView: "Threaded view (Reddit/Discord style)",
    flatView: "Flat view (4chan style)",
    debugView: "Debug view (with system prompts)",
  },

  screenshot: {
    capturing: "Capturing...",
    capture: "Capture Screenshot",
    failed: "Failed to capture screenshot",
    failedWithMessage: "Failed to capture screenshot: {{message}}",
    tryAgain: "Failed to capture screenshot. Please try again.",
    noMessages:
      "Could not find chat messages area. Please ensure you have messages in the chat.",
    quotaExceeded: "Storage quota exceeded. Screenshot is too large.",
    canvasError: "Failed to convert screenshot to image format.",
  },
  errors: {
    noResponse:
      "No response received from AI. The request completed but returned empty content. Please try again.",
    noStream: "Failed to stream response: No reader available",
    saveFailed: "Failed to save edit",
    branchFailed: "Failed to branch",
    retryFailed: "Failed to retry",
    answerFailed: "Failed to answer",
    deleteFailed: "Failed to delete",
  },
  errorTypes: {
    streamError: "Stream error",
  },
  hooks: {
    stt: {
      "endpoint-not-available": "Speech-to-text endpoint not available",
      "failed-to-start": "Failed to start recording",
      "permission-denied":
        "Microphone access blocked. Allow microphone in your browser settings and reload the page.",
      "permission-denied-ios":
        "Microphone blocked. Go to Settings → Safari → Microphone and allow access for this site.",
      "permission-denied-android":
        "Microphone blocked. Tap the lock icon in the address bar → Site settings → Microphone → Allow.",
      "permission-denied-mac":
        "Microphone blocked. Open System Settings → Privacy & Security → Microphone and enable your browser.",
      "permission-dismissed":
        "Microphone prompt closed. Tap the mic again and choose Allow.",
      "permission-denied-site":
        "Microphone blocked for this site. Click the icon left of the address bar → Microphone → Allow, then try again.",
      "permission-denied-windows":
        "Microphone blocked. Open Settings → Privacy → Microphone and make sure your browser is allowed.",
      "no-microphone":
        "No microphone found. Connect a microphone or headset and try again.",
      "microphone-in-use":
        "Your microphone is being used by another app. Close it and try again.",
      "not-supported":
        "Your browser doesn't support microphone access. Try Chrome, Firefox, or Safari.",
      "transcription-failed": "Failed to transcribe audio",
      "audio-too-short":
        "Recording too short. Hold the mic and speak clearly, then try again.",
    },
    tts: {
      "endpoint-not-available": "Text-to-speech endpoint not available",
      "failed-to-play": "Failed to play audio",
      "conversion-failed": "TTS conversion failed",
      "failed-to-generate": "Failed to generate audio",
    },
  },
  post: {
    title: "Chat",
    description: "Chat interface",
  },
  models: {
    descriptions: {
      uncensoredLmV11:
        "Uncensored AI model for creative and unrestricted conversations",
      freedomgptLiberty:
        "FreedomGPT Liberty - Uncensored AI model focused on free expression and creative content",
      gabAiArya:
        "Gab AI Arya - Uncensored conversational AI model with free expression and creative capabilities",
      gemini31ProPreviewCustomTools:
        "Gemini 3.1 Pro Preview (Custom Tools) - Gemini 3.1 Pro variant with improved tool selection that prevents overuse of bash tools in favor of more efficient third-party functions, ideal for coding agents and multi-tool workflows",
      gemini31FlashImagePreview:
        "Gemini 3.1 Flash Image Preview - Google's multimodal model that generates images directly from text prompts via chat, supporting both text and image output in the same conversation",
      gemini31FlashLitePreview:
        "Gemini 3.1 Flash Lite Preview - Google's high-efficiency model optimized for high-volume use cases, outperforming Gemini 2.5 Flash Lite with improvements in audio, RAG ranking, translation, and code completion",
      gemini3Pro:
        "Google Gemini 3 Pro - Advanced multimodal AI model with large context window and powerful reasoning capabilities",
      gemini35Flash:
        "Gemini 3.5 Flash - Near-Pro coding and reasoning at Flash cost. Handles text, images, video, audio, and PDFs. Parallel agentic loops built-in. Thinking levels from minimal to high for precise cost/performance control.",
      gemini3Flash:
        "Google Gemini 3 Flash - Fast, efficient multimodal AI model optimized for quick responses",
      deepseekV32:
        "DeepSeek V3.2 - High-performance reasoning model with advanced coding capabilities",
      deepseekV4Pro:
        "DeepSeek V4 Pro - 1.6T parameter MoE powerhouse with 1M context. Built for full-codebase analysis, complex reasoning, and multi-step agent workflows.",
      deepseekV4Flash:
        "DeepSeek V4 Flash - 284B MoE at near-zero cost. 1M context, fast inference, strong coding. The efficient choice for high-throughput workloads.",
      gpt55:
        "GPT-5.5 - OpenAI's frontier model for complex professional workloads. Stronger reasoning, higher reliability, improved token efficiency. 1M+ context with text and image inputs.",
      gpt55Pro:
        "GPT-5.5 Pro - OpenAI's highest-capability model for deep reasoning on complex, high-stakes workloads. 1M+ context, long-horizon problem solving, agentic coding, precise multi-step execution.",
      gpt54Pro:
        "GPT-5.4 Pro - OpenAI's most advanced model with enhanced reasoning, 1M+ context window, and superior performance for complex, high-stakes tasks",
      gpt54:
        "GPT-5.4 - OpenAI's latest frontier model unifying Codex and GPT, with 1M+ context window for high-context reasoning, coding, and multimodal analysis",
      gpt53Codex:
        "GPT-5.3-Codex - OpenAI's most advanced agentic coding model combining frontier software engineering with broad reasoning, optimized for long-running tool-using workflows and complex development tasks",
      gpt53Chat:
        "GPT-5.3 Chat - Updated ChatGPT conversational model delivering more accurate, contextual answers with significantly reduced unnecessary refusals and caveats",
      gpt52Pro:
        "GPT-5.2 Pro - Advanced OpenAI model with enhanced reasoning and coding capabilities",
      gpt52:
        "GPT-5.2 - High-performance OpenAI model for complex tasks and analysis",
      gpt52_chat:
        "GPT-5.2 Chat - Optimized OpenAI model for conversational interactions",
      dolphin3_0_r1_mistral_24b:
        "Dolphin 3.0 R1 Mistral 24B - Uncensored large language model based on Mistral",
      dolphinLlama3_70B:
        "Dolphin Llama 3 70B - Uncensored large language model based on Llama 3",
      veniceUncensored:
        "Venice Uncensored 1.1 - Most uncensored AI model with tool calling support. Designed for maximum creative freedom and authentic interaction. Ideal for open-ended exploration, roleplay, and uncensored dialogue with minimal content restrictions.",
      claudeOpus45:
        "Claude Opus 4.5 - Most powerful Claude model with exceptional reasoning and creative capabilities",
      claudeOpus46:
        "Claude Opus 4.6 - Powerful Claude model with exceptional reasoning and creative capabilities",
      claudeOpus47:
        "Claude Opus 4.7 - Previous-generation Opus model. Succeeded by 4.8.",
      claudeOpus48:
        "Claude Opus 4.8 - Anthropic's most capable generally available Opus model. Built for long-horizon agentic work, complex coding, and multi-step reasoning across very long outputs. 1M-token context. Supports text, image, and file inputs.",
      claudeSonnet46:
        "Claude Sonnet 4.6 - Anthropic's most capable Sonnet-class model with frontier performance across coding, agents, and professional work",
      claudeHaiku45:
        "Claude Haiku 4.5 - Fast and efficient Claude model optimized for speed and cost-effectiveness",
      glm5_1:
        "GLM-5.1 - Z.AI's next-generation coding model built for long-horizon tasks. Works autonomously for 8+ hours on a single task - planning, executing, and self-improving until it delivers engineering-grade results.",
      glm5: "GLM-5 - Z.AI's flagship open-source foundation model engineered for complex systems design and long-horizon agent workflows, rivaling leading closed-source models",
      glm5Turbo:
        "GLM-5 Turbo - Z.AI's next-generation model deeply optimized for agent-driven environments with fast inference, improved complex instruction decomposition, and extended task stability",
      glm46:
        "GLM-4 6B - Efficient Chinese-English bilingual AI model with strong general capabilities",
      glm47:
        "GLM-4 7B - Advanced Chinese-English bilingual model with improved reasoning and coding abilities",
      glm47Flash:
        "GLM-4 7B Flash - Ultra-fast Chinese-English model optimized for quick responses",
      kimiK2:
        "Kimi K2 - Powerful Chinese AI model with excellent context understanding",
      kimiK2_5:
        "Kimi K2.5 - Moonshot AI's previous-generation model with strong long-context reasoning and coding capabilities",
      kimiK2_6:
        "Kimi K2.6 - Moonshot AI's next-generation multimodal model for long-horizon coding, UI/UX generation from prompts and images, and multi-agent orchestration with agent swarm architecture scaling to hundreds of parallel sub-agents",
      claudeSonnet45:
        "Claude Sonnet 4.5 - Anthropic's previous-generation Sonnet model with strong coding and analytical capabilities",
      claudeAgentSonnet:
        "Claude Agent Sonnet - Autonomous AI agent powered by Claude Sonnet via Anthropic's Agent SDK. Executes tools independently with built-in reasoning.",
      claudeAgentHaiku:
        "Claude Agent Haiku - Fast autonomous AI agent powered by Claude Haiku via Anthropic's Agent SDK. Optimized for speed with tool execution.",
      claudeAgentOpus:
        "Claude Agent Opus - Most powerful autonomous AI agent powered by Claude Opus via Anthropic's Agent SDK. Maximum intelligence with tool execution.",
      grok4:
        "Grok 4 - xAI's flagship reasoning model with vision and web search capabilities",
      grok4Fast:
        "Grok 4 Fast - xAI's high-speed model with 2M token context optimized for quick responses",
      grok43:
        "Grok 4.3 - xAI's reasoning model with 1M token context, high factual accuracy, and always-on reasoning for agentic workflows and deep research",
      grok420Beta:
        "Grok 4.20 (Legacy) - xAI's previous flagship model with agentic tool calling, low hallucination rate, and 2M token context",
      gpt5Pro:
        "GPT-5 Pro - OpenAI's premium model with top-tier reasoning and advanced coding capabilities",
      gpt5Codex:
        "GPT-5 Codex - OpenAI's specialized coding model with exceptional programming and technical capabilities",
      gpt51Codex:
        "GPT 5.1 Codex - Updated OpenAI coding model with improved creative and programming capabilities",
      gpt51:
        "GPT 5.1 - OpenAI's efficient general-purpose model with strong reasoning and analysis",
      gpt5: "GPT-5 - OpenAI's flagship model with broad intelligence and versatile capabilities",
      gpt54Mini:
        "GPT-5.4 Mini - OpenAI's efficient GPT-5.4 variant optimized for high-throughput workloads with strong reasoning, coding, and tool use at reduced cost",
      gpt54Nano:
        "GPT-5.4 Nano - OpenAI's most lightweight and cost-efficient model optimized for speed-critical tasks such as classification, data extraction, and sub-agent execution",
      gpt5Mini:
        "GPT-5 Mini - OpenAI's lightweight fast model for quick everyday tasks",
      gpt5Nano:
        "GPT-5 Nano - OpenAI's smallest and most affordable model for simple conversational tasks",
      gptOss120b:
        "GPT-OSS 120B - OpenAI's open-source 120B parameter model with strong coding capabilities",
      kimiK2Thinking:
        "Kimi K2 Thinking - Kimi's reasoning-focused model with enhanced analytical and step-by-step thinking",
      minimaxM27:
        "MiniMax M2.7 - MiniMax's next-generation agentic model built for autonomous real-world productivity, multi-agent collaboration, and production workflows including code debugging, financial modeling, and document generation",
      mimoV2Pro:
        "MiMo V2 Pro - Xiaomi's flagship 1T+ parameter foundation model with 1M context, deeply optimized for agent orchestration, complex workflow automation, and production engineering tasks",
      glm45Air:
        "GLM 4.5 AIR - Z.AI's ultra-fast lightweight model for quick conversational interactions",
      glm45v:
        "GLM 4.5v - Z.AI's vision-capable model with image understanding and chat capabilities",
      geminiFlash25Lite:
        "Gemini 2.5 Flash Lite - Google's entry-level Gemini model with large context and fast responses",
      geminiFlash25Flash:
        "Gemini 2.5 Flash - Google's efficient multimodal model with 1M token context for fast tasks",
      geminiFlash25Pro:
        "Gemini 2.5 Pro - Google's previous-generation Pro model with large context and strong reasoning",
      deepseekV31:
        "DeepSeek V3.1 - DeepSeek's previous-generation model with strong coding and analysis capabilities",
      deepseekR1:
        "DeepSeek R1 - DeepSeek's reasoning-focused model with advanced step-by-step problem solving",
      qwen3235bFree:
        "Qwen3 235B - Alibaba's large open model with 235B parameters for complex coding and reasoning tasks",
      deepseekR1Distill:
        "DeepSeek R1 Distill - Compact distilled version of DeepSeek R1 with efficient reasoning capabilities",
      qwen257b:
        "Qwen 2.5 7B - Alibaba's compact 7B model for fast and affordable conversational tasks",
      dallE3:
        "DALL-E 3 - OpenAI's image generation model with high-quality, detailed images from text prompts",
      gptImage1:
        "GPT-Image-1 - OpenAI's fast and affordable image generation model",
      fluxSchnell:
        "Flux Schnell - Black Forest Labs' fast image generation model optimized for speed",
      fluxPro:
        "Flux Pro 1.1 - Black Forest Labs' professional image generation model with superior quality and prompt adherence",
      flux2Max:
        "FLUX.2 Max - Black Forest Labs' top-tier image model with the highest image quality, prompt understanding, and editing consistency",
      flux2Klein4b:
        "FLUX.2 Klein 4B - Black Forest Labs' fastest and most cost-effective image model, optimized for high-throughput use cases",
      riverflowV2Pro:
        "Riverflow V2 Pro - Sourceful's most powerful image generation model with top-tier control and perfect text rendering",
      riverflowV2Fast:
        "Riverflow V2 Fast - Sourceful's fastest image generation model, optimized for production deployments and latency-critical workflows",
      riverflowV2MaxPreview:
        "Riverflow V2 Max Preview - Sourceful's most powerful preview variant, unified text-to-image and image-to-image model",
      riverflowV2StandardPreview:
        "Riverflow V2 Standard Preview - Sourceful's standard preview variant, unified text-to-image and image-to-image model exceeding the Riverflow 1 family",
      riverflowV2FastPreview:
        "Riverflow V2 Fast Preview - Sourceful's fastest preview variant, unified text-to-image and image-to-image model at the lowest price point",
      flux2Flex:
        "FLUX.2 Flex - Black Forest Labs' image model excelling at complex text rendering, typography, and multi-reference editing in a unified architecture",
      flux2Pro:
        "FLUX.2 Pro - Black Forest Labs' high-end image generation and editing model with frontier-level visual quality, strong prompt adherence, and consistent character reproduction",
      gemini3ProImagePreview:
        "Nano Banana Pro (Gemini 3 Pro Image Preview) - Google's most advanced image generation model with improved multimodal reasoning, real-world grounding, high-fidelity visual synthesis, and industry-leading text rendering",
      gpt5ImageMini:
        "GPT-5 Image Mini - OpenAI's efficient multimodal image generation model combining GPT-5 Mini language capabilities with fast, affordable image generation",
      gpt5Image:
        "GPT-5 Image - OpenAI's flagship multimodal model combining GPT-5 language capabilities with state-of-the-art image generation and editing",
      gpt54Image2:
        "GPT-5.4 Image 2 - OpenAI's next-generation multimodal model combining GPT-5.4 reasoning with GPT Image 2 generation. Moves seamlessly between coding, analysis, and visual creation in a single conversation.",
      seedream45:
        "Seedream 4.5 - ByteDance's latest image generation model with comprehensive improvements in editing consistency, portrait refinement, and multi-image composition",
      sdxl: "Stable Diffusion XL - Stability AI's high-quality open image generation model",
      cassetteMusic:
        "CassetteAI Music - fast text-to-music generation on Fal.ai with clip lengths up to three minutes",
      musicgenStereo:
        "MusicGen Stereo - Meta's open-source stereo music generation model via Replicate",
      stableAudio:
        "Stable Audio - Stability AI's music and audio generation model for high-quality clips",
      udioV2:
        "Udio v2 - High-quality AI music generation with vocals and full production quality",
      modelsLabMusicGen:
        "ModelsLab Music Gen - AI music generation from text prompts, supporting MP3/WAV/FLAC output",
      modelsLabElevenlabsMusic:
        "ElevenLabs Music - High-quality music generation powered by ElevenLabs via ModelsLab",
      modelsLabSonautoSong:
        "Sonauto Song - Full song generation with vocals, supporting various genres up to 4:45 min tracks",
      modelsLabLyria3:
        "Lyria 3 - Google's advanced music generation model creating original 30-second tracks from text",
      modelsLabCogVideoX:
        "CogVideoX - ModelsLab's text-to-video model for generating short video clips",
      modelsLabWanx: "Wanx - ModelsLab's text-to-video generation model",
      modelsLabWan22:
        "Wan 2.2 Ultra - ModelsLab's high-quality text-to-video generation model",
      modelsLabWan21:
        "Wan 2.1 Ultra - ModelsLab's text-to-video generation model with improved quality",
      modelsLabWan25T2V:
        "Wan 2.5 T2V - ModelsLab's Wan 2.5 text-to-video generation model",
      modelsLabWan25I2V:
        "Wan 2.5 I2V - ModelsLab's Wan 2.5 image-to-video generation model",
      modelsLabWan27T2V:
        "Wan 2.7 T2V - Alibaba's latest Wan 2.7 text-to-video model with flexible aspect ratios and 1080p output",
      modelsLabWan26T2V:
        "Wan 2.6 T2V - ModelsLab's Wan 2.6 text-to-video generation model",
      modelsLabWan26I2V:
        "Wan 2.6 I2V - ModelsLab's Wan 2.6 image-to-video generation model",
      modelsLabWan26I2VFlash:
        "Wan 2.6 I2V Flash - ModelsLab's fast Wan 2.6 image-to-video generation model",
      modelsLabSeedanceT2V:
        "Seedance T2V - BytePlus's text-to-video generation model",
      modelsLabSeedanceI2V:
        "Seedance I2V - BytePlus's image-to-video generation model",
      modelsLabOmnihuman: "Omnihuman - BytePlus's human video generation model",
      modelsLabSeedance1ProI2V:
        "Seedance 1.0 Pro I2V - BytePlus's professional image-to-video model",
      modelsLabSeedance1ProFastI2V:
        "Seedance 1.0 Pro Fast I2V - BytePlus's fast professional image-to-video model",
      modelsLabSeedance1ProFastT2V:
        "Seedance 1.0 Pro Fast T2V - BytePlus's fast professional text-to-video model",
      modelsLabOmnihuman15:
        "Omnihuman 1.5 - BytePlus's improved human video generation model",
      modelsLabSeedance15Pro:
        "Seedance 1.5 Pro - BytePlus's advanced video generation model",
      modelsLabVeo2:
        "Veo 2 - Google's high-quality video generation model via ModelsLab",
      modelsLabVeo3:
        "Veo 3 - Google's latest video generation model via ModelsLab",
      modelsLabVeo3Fast:
        "Veo 3 Fast - Google's fast video generation model via ModelsLab",
      modelsLabVeo3FastPreview:
        "Veo 3 Fast Preview - Google's fast video generation preview model via ModelsLab",
      modelsLabVeo31:
        "Veo 3.1 - Google's improved Veo 3 video generation model via ModelsLab",
      modelsLabVeo31Fast:
        "Veo 3.1 Fast - Google's fast Veo 3.1 video generation model via ModelsLab",
      modelsLabKlingV21I2V:
        "Kling V2.1 I2V - Kling AI's image-to-video model version 2.1",
      modelsLabKlingV25TurboI2V:
        "Kling V2.5 Turbo I2V - Kling AI's turbo image-to-video model version 2.5",
      modelsLabKlingV25TurboT2V:
        "Kling V2.5 Turbo T2V - Kling AI's turbo text-to-video model version 2.5",
      modelsLabKlingV2MasterT2V:
        "Kling V2 Master T2V - Kling AI's master quality text-to-video model",
      modelsLabKlingV2MasterI2V:
        "Kling V2 Master I2V - Kling AI's master quality image-to-video model",
      modelsLabKlingV21MasterT2V:
        "Kling V2.1 Master T2V - Kling AI's master quality text-to-video model v2.1",
      modelsLabKlingV21MasterI2V:
        "Kling V2.1 Master I2V - Kling AI's master quality image-to-video model v2.1",
      modelsLabKlingV16MultiI2V:
        "Kling V1.6 Multi I2V - Kling AI's multi-image-to-video model version 1.6",
      modelsLabKling30T2V:
        "Kling 3.0 T2V - Kling AI's text-to-video model version 3.0",
      modelsLabLtx2ProT2V:
        "LTX 2 PRO T2V - LTX's professional text-to-video generation model",
      modelsLabLtx2ProI2V:
        "LTX 2 PRO I2V - LTX's professional image-to-video generation model",
      modelsLabLtx23ProI2V:
        "LTX 2.3 Pro I2V - LTX's improved professional image-to-video model",
      modelsLabHailuo23T2V:
        "Hailuo 2.3 T2V - MiniMax's text-to-video generation model version 2.3",
      modelsLabHailuo02T2V:
        "Hailuo 02 T2V - MiniMax's text-to-video generation model 02",
      modelsLabHailuo23I2V:
        "Hailuo 2.3 I2V - MiniMax's image-to-video generation model version 2.3",
      modelsLabHailuo23FastI2V:
        "Hailuo 2.3 Fast I2V - MiniMax's fast image-to-video model version 2.3",
      modelsLabHailuo02I2V:
        "Hailuo 02 I2V - MiniMax's image-to-video generation model 02",
      modelsLabHailuo02StartEnd:
        "Hailuo 02 Start/End - MiniMax's start-end frame video generation model",
      modelsLabSora2:
        "Sora 2 - OpenAI's Sora 2 video generation model via ModelsLab",
      modelsLabSora2Pro:
        "Sora 2 Pro - OpenAI's Sora 2 Pro video generation model via ModelsLab",
      modelsLabGen4Aleph:
        "Gen4 Aleph - Runway's Gen4 Aleph video generation model via ModelsLab",
      modelsLabLipsync2:
        "Lipsync 2 - Sync's lip synchronization video generation model",
      modelsLabGrokT2V:
        "Grok T2V - xAI's Grok text-to-video generation model via ModelsLab",
      modelsLabGrokI2V:
        "Grok I2V - xAI's Grok image-to-video generation model via ModelsLab",
      klingV30Std:
        "Kling 3.0 Standard - Kuaishou's standard-tier video model with T2V and I2V via OpenRouter",
      klingVideoO1:
        "Kling Video O1 - Kuaishou's reasoning-enhanced video generation model via OpenRouter",
      veo31Lite:
        "Veo 3.1 Lite - Google's cost-effective video model for high-volume generation via OpenRouter",
      seedance2:
        "Seedance 2.0 - ByteDance's next-gen video model with character consistency and reference-to-video via OpenRouter",
      seedance2Fast:
        "Seedance 2.0 Fast - ByteDance's fast video generation model via OpenRouter",
      happyhorse11:
        "HappyHorse 1.1 - Alibaba's video generation model with T2V, I2V, and reference image support via OpenRouter",
      happyhorse10:
        "HappyHorse 1.0 - Alibaba's video generation model with T2V, I2V, and reference image support via OpenRouter",
      modelsLabGen4T2ITurbo:
        "Gen4 T2I Turbo - Runway's fast text-to-image generation model via ModelsLab",
      modelsLabGen4Image:
        "Gen4 Image - Runway's Gen4 text-to-image generation model via ModelsLab",
      modelsLabWan27T2I:
        "Wan 2.7 T2I - Alibaba's Wan 2.7 text-to-image generation model via ModelsLab",
      modelsLabGrokT2I:
        "Grok Imagine T2I - xAI's Grok text-to-image generation model via ModelsLab",
      modelsLabZImageBase:
        "Z Image Base - ModelsLab's fast and affordable text-to-image model",
      modelsLabZImageTurbo:
        "Z Image Turbo - ModelsLab's ultra-fast text-to-image model",
      modelsLabFlux2MaxT2I:
        "Flux 2 Max T2I - Black Forest Labs' Flux 2 Max text-to-image via ModelsLab",
      modelsLabFluxPro11Ultra:
        "Flux Pro 1.1 Ultra - Black Forest Labs' high-quality Flux Pro Ultra via ModelsLab",
      modelsLabFluxPro11:
        "Flux Pro 1.1 - Black Forest Labs' Flux Pro 1.1 text-to-image via ModelsLab",
      modelsLabFlux2ProT2I:
        "Flux 2 Pro T2I - Black Forest Labs' Flux 2 Pro text-to-image via ModelsLab",
      modelsLabFlux2DevT2I:
        "Flux 2 Dev T2I - Black Forest Labs' Flux 2 Dev text-to-image via ModelsLab",
      modelsLabFluxT2I:
        "Flux T2I - Black Forest Labs' Flux text-to-image via ModelsLab",
      modelsLabSeedream45T2I:
        "Seedream 4.5 T2I - ByteDance's Seedream 4.5 text-to-image via ModelsLab",
      modelsLabSeedream40T2I:
        "Seedream 4.0 T2I - ByteDance's Seedream 4.0 text-to-image via ModelsLab",
      modelsLabSeedreamT2I:
        "Seedream T2I - ByteDance's Seedream text-to-image via ModelsLab",
      modelsLabImagen4Ultra:
        "Imagen 4 Ultra - Google's highest quality image generation via ModelsLab",
      modelsLabImagen4:
        "Imagen 4 - Google's Imagen 4 text-to-image via ModelsLab",
      modelsLabImagen4Fast:
        "Imagen 4 Fast - Google's fast Imagen 4 text-to-image via ModelsLab",
      modelsLabImagen3:
        "Imagen 3 - Google's Imagen 3 text-to-image via ModelsLab",
      modelsLabNanoBananaPro:
        "Nano Banana Pro - High-quality image generation via ModelsLab",
      modelsLabNanoBanana: "Nano Banana - Image generation via ModelsLab",
      modelsLabQwenT2I: "Qwen T2I - Alibaba's Qwen text-to-image via ModelsLab",
      modelsLabRealtimeT2I:
        "Realtime T2I - ModelsLab's ultra-fast realtime text-to-image model",
      claudeSonnet5:
        "Claude Sonnet 5 - Anthropic's balanced Sonnet-class model with strong performance across coding, agents, and analytical work. 1M-token context.",
      claudeOpus5:
        "Claude Opus 5 - Anthropic's flagship model for the most demanding agentic and analytical tasks. 1M-token context.",
      claudeOpus5Fast:
        "Claude Opus 5 Fast - High-throughput variant of Claude Opus 5 optimized for latency-sensitive applications. 1M-token context.",
      claudeFable5:
        "Claude Fable 5 - Anthropic's latest frontier model combining deep reasoning, creative synthesis, and long-horizon planning. 1M-token context.",
      grok45:
        "Grok 4.5 - xAI's capable reasoning model with vision support and open content policy. 500K-token context.",
      grok46:
        "Grok 4.6 - xAI's latest Grok model with improved reasoning and coding. 500K-token context.",
      gpt56Luna:
        "GPT-5.6 Luna - OpenAI's lightweight fast model for everyday tasks. Extremely cost-effective. 1.05M-token context.",
      gpt56LunaPro:
        "GPT-5.6 Luna Pro - Enhanced Luna variant with improved coding and instruction-following. 1.05M-token context.",
      gpt56Terra:
        "GPT-5.6 Terra - OpenAI's mid-tier model balancing capability and cost. Strong at coding and reasoning. 1.05M-token context.",
      gpt56TerraPro:
        "GPT-5.6 Terra Pro - Advanced Terra variant with deeper reasoning and analysis. 1.05M-token context.",
      gpt56Sol:
        "GPT-5.6 Sol - OpenAI's premium reasoning model for complex tasks. State-of-the-art performance. 1.05M-token context.",
      gpt56SolPro:
        "GPT-5.6 Sol Pro - Top-tier GPT model combining advanced reasoning with creative and analytical depth. 1.05M-token context.",
      gemini36Flash:
        "Gemini 3.6 Flash - Google's capable Flash model with multimodal inputs and strong coding. 1M-token context.",
      gemini35FlashLite:
        "Gemini 3.5 Flash Lite - Google's ultra-affordable fast model for simple tasks. 1M-token context.",
      gemini37Flash:
        "Gemini 3.7 Flash - Google's latest Flash series model with improved reasoning and multimodal capabilities. 1.05M-token context.",
      kimiK3:
        "Kimi K3 - Moonshot AI's latest frontier model with long-context multimodal reasoning and advanced agent capabilities. 1.05M-token context.",
      glm52:
        "GLM-5.2 - Z.AI's next-generation foundation model with strong reasoning and fast inference. 1.05M-token context.",
      minimaxM3:
        "MiniMax M3 - MiniMax's flagship model with strong coding and reasoning at competitive price. 1.05M-token context.",
      qwen37Flash:
        "Qwen 3.7 Flash - Alibaba's ultra-fast budget model for high-volume tasks. 1M-token context.",
      qwen38Max:
        "Qwen 3.8 Max - Alibaba's top reasoning model with frontier-level performance. 1M-token context.",
      mimoV25:
        "MiMo V2.5 - Xiaomi's efficient reasoning model with strong coding performance. 1.05M-token context.",
      mimoV25Pro:
        "MiMo V2.5 Pro - Xiaomi's premium reasoning model with advanced analytical and coding depth. 1.05M-token context.",
      metaMuseSpark12:
        "Meta Muse Spark 1.2 - Meta's multimodal reasoning model with vision, audio, and video inputs. Strong at cross-modal analysis. 1.05M-token context.",
      mistralMedium35:
        "Mistral Medium 3.5 - Mistral AI's capable mid-tier model with vision support and strong coding. 262K-token context.",
      claudeOpus55:
        "Claude Opus 5.5 - Anthropic's top model. Hardest agentic, coding and analysis work, now 20% cheaper than Opus 5. 1M-token context.",
      claudeSonnet55:
        "Claude Sonnet 5.5 - Anthropic's workhorse. Near-Opus coding and agent skills at Sonnet price. 1M-token context.",
      claudeHaiku55:
        "Claude Haiku 5.5 - Anthropic's fastest model. Vision, tools and 1M context for a tenth of Haiku 4.5's price.",
      claudeFable51:
        "Claude Fable 5.1 - Anthropic's frontier reasoner. Deep synthesis, long-horizon planning, sharper than Fable 5. 1M-token context.",
      claudeFable52:
        "Claude Fable 5.2 - Anthropic's frontier reasoner. Deeper synthesis and steadier long-horizon planning than Fable 5.1, at a lower price. 1M-token context.",
      gpt6Astra:
        "The previous Astra flagship supports text, images and tools. Its successor is GPT-6.2 Astra.",
      gpt6AstraPro:
        "GPT-6 Astra Pro - GPT-6 Astra with extended reasoning effort. Slower, more thorough. 1.05M-token context.",
      gpt61Sol:
        "The previous Sol release supports text, images and tools. Its successor is GPT-6.2 Sol.",
      gpt61SolPro:
        "GPT-6.1 Sol Pro - GPT-6.1 Sol with extended reasoning effort for complex analysis and code. 1.05M-token context.",
      gpt61Terra:
        "GPT-6.1 Terra - OpenAI's balanced mid-tier. Strong coding and reasoning, everyday price. 1.05M-token context.",
      gpt61TerraPro:
        "GPT-6.1 Terra Pro - GPT-6.1 Terra with deeper reasoning for analysis-heavy work. 1.05M-token context.",
      gpt6Luna:
        "GPT-6 Luna - OpenAI's lightweight model. Fast answers for pennies. 1.05M-token context.",
      gpt6LunaPro:
        "GPT-6 Luna Pro - GPT-6 Luna with extra reasoning. Better code and instruction-following, same low price. 1.05M-token context.",
      gemini4Argon:
        "Gemini 4 Argon - Google's new flagship. Text, image, video and audio in, frontier reasoning out. 1M-token context.",
      gemini38Flash:
        "Gemini 3.8 Flash - Google's latest Flash. Fast multimodal model with strong coding. 1M-token context.",
      grok47:
        "Grok 4.7 - xAI's latest Grok. Sharper reasoning and code, open content policy, vision. 500K-token context.",
      kimiK31Pro:
        "Kimi K3.1 Pro - Moonshot AI's strongest model. Multimodal reasoning and long agent runs. 1M-token context.",
      gpt62Sol: "Sol reads text and images, writes code and calls tools.",
      gpt62Astra:
        "Astra handles complex engineering and analysis with text, images and tools.",
      superGemma426b:
        "Jiunsong’s fine-tuned Gemma 4 reads one image alongside text and can call tools.",
      deepseekV41FlashCsf:
        "jcartu’s abliterated DeepSeek V4.1 Flash handles text, reasoning and tool calls.",
      maiImage27:
        "Microsoft’s text-to-image model renders at 1K on this route.",
      maiImage27Flash:
        "The faster MAI Image 2.7 variant renders a 1K image from text.",
      qwen4Max:
        "Qwen 4 Max - Alibaba's new flagship. Frontier reasoning, code and analysis, reads images and video. 1M-token context.",
      kimiK31ProUncensored:
        "Kimi K3.1 Pro Uncensored - Moonshot AI's strongest Kimi with the refusals removed (abliterated). Flagship reasoning, no lectures, tools included. 1M-token context.",
      hy4: "Hy4 - Tencent's flagship. Reasons by default, codes, reads images, calls tools. Low price for its tier. 1M-token context.",
      hy4Flash:
        "Hy4 Flash - Tencent's small, fast Hy4. Text and images in, code and tool calls out, for almost nothing. 1M-token context.",
      step5:
        "Step 5 - StepFun's flagship. A 600B MoE built for agents: reasons, codes, reads images and video, calls tools. 1M-token context.",
      hemmingway15:
        "Hemmingway 1.5 - A writing specialist tuned to sound like a person. Emails, articles, dialogue and fiction. Calls tools. 262K-token context.",
      qwen3827bUncensored:
        "Qwen 3.8 27B Uncensored - Alibaba's mid-size Qwen with the refusals tuned out. Reads images, calls tools, no lectures. 1M-token context.",
      glm54:
        "GLM-5.4 - Z.AI's first flagship with native vision. Reasoning and long coding runs, reads images and video, calls tools. 1M-token context.",
      minimaxM4:
        "MiniMax M4 - MiniMax's open-weight flagship. Thinks before it answers, codes, reads images and video, calls tools. 1M-token context.",
      amazonErgo1:
        "Amazon Ergo 1.0 - Amazon's open-weight agent model. A 1.1T MoE that reasons, codes and calls tools. Text only. 1M-token context.",
      qwen435b:
        "Qwen 4 35B - Alibaba's small open Qwen 4. Text, images and video in, code and tool calls out, for almost nothing. 1M-token context.",
      qwen435bUncensored:
        "Qwen 4 35B Uncensored - Alibaba's small Qwen 4 with the refusals removed (abliterated). Fast, cheap, calls tools, no lectures. Text only. 262K-token context.",
      deepseekV41Flash:
        "DeepSeek V4.1 Flash - DeepSeek's fast open model, now with vision. Serious coding for almost nothing. 1M-token context.",
      qwen38Flash:
        "Qwen 3.8 Flash - Alibaba's fast multimodal model. Text, image and video at budget price. 1M-token context.",
      glm53:
        "GLM-5.3 - Z.AI's text-only workhorse. Strong reasoning and code for pennies. 1M-token context.",
      glm53Flash:
        "GLM-5.3 Flash - Z.AI's fast multimodal model. Text, image and video for high-volume work. 1M-token context.",
      mimoV26Pro:
        "MiMo V2.6 Pro - Xiaomi's premium reasoner. Text, image, video and audio in, deep analysis out. 1.05M-token context.",
      mimoV26Flash:
        "MiMo V2.6 Flash - Xiaomi's fast multimodal model. Ultra-cheap, capable coder. 1.05M-token context.",
      metaMuseSpark13:
        "Meta Muse Spark 1.3 - Meta's multimodal reasoner. Cross-modal analysis across text, image and video. 1M-token context.",
      metaMuseWonder:
        "Meta Muse Wonder - Meta's flagship. Frontier reasoning, code and creative work across every modality. 1M-token context.",
      mistralLarge4:
        "Mistral Large 4 - Mistral AI's new flagship. European, vision-capable, strong at code, cheaper than Medium 3.5. 1M-token context.",
      gemini4Hydrogen:
        "Gemini 4 Hydrogen - Google's Gemini 4 workhorse. Fast agentic coding and analysis, text, image, video and audio in. 1M-token context.",
      gemini4Carbon:
        "Gemini 4 Carbon - Google's strongest Gemini. Built for the hardest code, agent and reasoning work, reads every media type. 1M-token context.",
      minimaxM31Flash:
        "MiniMax M3.1 Flash - MiniMax's fast multimodal model. Beats M3 at agents and code for half the price or less. 1M-token context.",
      metaMuseEmber:
        "Meta Muse Ember - Meta's smallest Muse. Quick tool calls, routing and light coding for pennies, reads every media type. 1M-token context.",
      veniceDeepseekV41FlashUncensored:
        "DeepSeek V4.1 Flash Uncensored - DeepSeek V4.1 Flash with the refusals removed, served by Venice.ai. Real capability, no lectures, tools included. 1M-token context.",
      drummerArtemis31b:
        "Artemis 31B - TheDrummer's Gemma 4 roleplay finetune. Dark scenes, explicit fiction, characters that stay in voice. Cheap, 262K context, reads images, calls tools.",
      hermes4405b:
        "Hermes 4 405B - Nous Research's Llama 3.1 405B tune. Follows your system prompt, refuses rarely, reasons when needed. Fiction and roleplay, 131K context, no tool calls.",
      grokImagineImage2:
        "Grok Imagine Image 2.0 - xAI's latest image generation model with improved prompt adherence and visual quality.",
      recraftV41:
        "Recraft V4.1 - Recraft's design-first image model with precise text in images, built for logos, posters and brand graphics.",
      recraftV41Pro:
        "Recraft V4.1 Pro - Recraft's 2K premium tier for print-ready brand and product visuals with fine detail.",
      recraftV41Flash:
        "Recraft V4.1 Flash - Recraft's fast, low-cost tier for drafts and bulk runs, under 1 credit per image.",
      qwenImage3:
        "Qwen Image 3 - Alibaba's fast image generation model at ultra-low cost.",
      qwenImage3Pro:
        "Qwen Image 3 Pro - Alibaba's premium image generation model with enhanced quality and detail.",
      hailuo3:
        "Hailuo 3 - MiniMax's latest video generation model with cinematic quality and motion coherence.",
      seedance25:
        "Seedance 2.5 - ByteDance's improved video generation model with better motion and visual fidelity.",
      flux3Video:
        "Flux 3 Video - Black Forest Labs' flagship video generation model with exceptional quality and prompt adherence.",
      grokImagineVideo15:
        "Grok Imagine Video 1.5 - xAI's updated video generation model with improved temporal consistency.",
      lyria3ProPreview:
        "Lyria 3 Pro Preview - Google's premium music generation model for full-length songs with high production quality.",
      lyria3ClipPreview:
        "Lyria 3 Clip Preview - Google's fast music clip generator for short-form audio content.",
      geminiNanoBanana21:
        "Nano Banana 2.1 - Google's in-chat image generation and editing at half the image price of the original Nano Banana.",
      seedream55:
        "Seedream 5.5 - ByteDance's image generation and multi-reference editing model at 2 credits per image.",
      flux3Image:
        "FLUX.3 - Black Forest Labs' flagship image model with sharper detail and cleaner text than FLUX.2.",
      flux3Klein:
        "FLUX.3 Klein - Black Forest Labs' small, fast image model for drafts and bulk runs, under 1 credit per image.",
      flux31Image:
        "FLUX.3.1 - Black Forest Labs' newest image model. Edits from up to 10 reference images at a third of FLUX.3's price.",
      gptImage26Flare:
        "GPT Image 2.6 Flare - OpenAI's fast image generation and editing model.",
      gptImage26Sunburst:
        "GPT Image 2.6 Sunburst - OpenAI's detail-focused image model for dense compositions and text-heavy layouts.",
      geminiOmni12Flash:
        "Gemini Omni 1.2 Flash - Google's video model with native audio, 3 to 15 second clips, up to 4K.",
      grokImagineVideo15Lite:
        "Grok Imagine Video 1.5 Lite - xAI's fast, low-cost video model, up to 1080p.",
      wan30:
        "Wan 3.0 - Alibaba's video model with native audio and clips up to 30 seconds.",
      seedance2Mini:
        "Seedance 2.0 Mini - ByteDance's budget video model with native audio at 480p and 720p.",
      seedance25Flash:
        "Seedance 2.5 Flash - ByteDance's fast Seedance 2.5 with native audio, clips up to 30 seconds at 480p and 720p.",
      hailuo3Max:
        "Hailuo 3 Max - MiniMax's faster, cheaper Hailuo 3 variant at 768p, no audio.",
      runwayGen45:
        "Runway Gen-4.5 - Runway's cinematic video model for text and image to video at 720p.",
    },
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
  input: {
    attachments: {
      uploadFile: "Attach files",
      attachedFiles: "Attached Files",
      addMore: "Add More",
    },
  },
};
