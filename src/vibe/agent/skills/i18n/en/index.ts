import { translations as labels } from "next-vibe/agent/skills/labels/i18n/en";

export const translations = {
  id: {
    category: "AI Tools",
    tags: {
      skills: "skills",
    },
    voices: {
      MALE: "Male voice",
      FEMALE: "Female voice",
    },
    enums: {
      category: {
        companion: "Companions",
        assistant: "Assistants",
        coding: "Coding",
        creative: "Creative",
        writing: "Writing",
        analysis: "Analysis",
        roleplay: "Roleplay",
        education: "Education",
        controversial: "Controversial",
        background: "Background",
        custom: "Custom",
      },
      ownershipType: {
        system: "Built-in skill",
        user: "Created by you",
        public: "From community",
      },
    },

    get: {
      title: "Get skill",
      dynamicTitle: "skill: {{name}}",
      description: "Retrieve a specific skill by ID",
      container: {
        title: "skill Details",
        description: "Details of the requested skill",
      },
      backButton: {
        label: "Back to skills",
      },
      openFullPage: "Open full page",
      editButton: {
        label: "Edit skill",
      },
      customizeButton: {
        label: "Customize skill",
      },
      deleteButton: {
        label: "Delete skill",
      },
      addToFavoritesButton: {
        label: "Add to Favorites",
      },
      inCollection: "In collection",
      useNow: "Use Now",
      goToChat: "Go to Chat",
      addAnother: "Add another",
      addAnotherTooltip:
        "Add another instance of this skill to your collection",
      variants: {
        title: "Variants",
      },
      addToCollection: "Add to your collection:",
      addAllToFavorites: "Add All",
      quickAdd: "Quick Add",
      tweakAndAdd: "Tweak & Add",
      edit: "Edit",
      copyAndCustomize: "Copy & Customize",
      delete: "Delete",
      actions: "Actions",
      designSelector: {
        label: "Design:",
        current: "Current",
        a: "A: App Store",
        b: "B: Split Header",
        c: "C: Card Hero",
        d: "D: Two-Row",
      },
      addVariant: "Add Variant",
      addVariantHint: "Different model, personality, or style",
      yourskill: "Your skill",
      signupPrompt: {
        title: "Customize this skill",
        description:
          "Create a personalized version with your own settings and preferences. Sign up to get started.",
        backButton: "Back",
        signupButton: "Create Account",
        loginButton: "Log In",
      },
      id: {
        label: "skill ID",
        description: "The slug or friendly ID of the skill",
      },
      systemPrompt: {
        label: "System Prompt",
        copy: "Copy",
        copied: "Copied!",
        view: "View full prompt",
      },
      models: {
        brain: "Brain",
        eyes: "Eyes",
        ears: "Ears & Voice",
        media: "Media",
        slots: {
          chat: "Chat",
          imageVision: "Image vision",
          videoVision: "Video vision",
          stt: "Speech to text",
          tts: "Text to speech",
          audioVision: "Audio vision",
          imageGen: "Image gen",
          musicGen: "Music gen",
          videoGen: "Video gen",
        },
      },
      response: {
        skill: {
          title: "skill",
          id: { content: "skill ID" },
          name: { content: "skill Name" },
          description: { content: "skill Description" },
          icon: { content: "skill Icon" },
          systemPrompt: { content: "System Prompt" },
          category: { content: "Category" },
          source: { content: "Source" },
          preferredModel: { content: "Preferred Model" },
          voice: { content: "Voice" },
          modelSelection: { title: "Model Selection" },
          selectionType: { content: "Selection Type" },
          minIntelligence: { content: "Minimum Intelligence" },
          maxIntelligence: { content: "Maximum Intelligence" },
          minPrice: { content: "Minimum Price" },
          maxPrice: { content: "Maximum Price" },
          minContent: { content: "Minimum Content Level" },
          maxContent: { content: "Maximum Content Level" },
          preferredStrengths: { content: "Preferred Strengths" },
          ignoredWeaknesses: { content: "Ignored Weaknesses" },
          manualModelId: { content: "Manual Model" },
        },
      },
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
          description: "You must be logged in to access this resource",
        },
        forbidden: {
          title: "Forbidden",
          description: "You don't have permission to access this resource",
        },
        notFound: {
          title: "skill Not Found",
          description: "The requested skill does not exist",
        },
        server: {
          title: "Server Error",
          description: "An error occurred while retrieving the skill",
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
      voiceModelSelection: {
        systemDefault: "System default",
      },
      success: {
        title: "Success",
        description: "skill retrieved successfully",
      },
      share: {
        button: "Share & Earn",
        title: "Share this skill & earn",
        description:
          "Share this skill with your referral link. Earn 10% recurring commission from every user who signs up.",
        selectCode: "Select referral code:",
        noCodesYet: "No referral codes yet",
        createCode: "Create a code",
        codePlaceholder: "e.g. MYCODE",
        creating: "Creating...",
        linkReady: "Your share link:",
        copied: "Copied!",
        copyLink: "Copy Link",
        close: "Close",
        authRequired:
          "Create a free account to get your referral link and start earning.",
        signup: "Sign up free",
        login: "Already have an account? Log in",
      },
      leadCapture: {
        fallbackHeadline: "Stay in the loop",
        namePlaceholder: "Your first name",
        emailPlaceholder: "Your email",
        fallbackButton: "Subscribe",
        sending: "...",
        doneHeading: "Done.",
        doneSub: "You're on the list.",
        error: "Something went wrong. Try again.",
        finePrint: "No spam. Unsubscribe any time.",
      },
      landing: {
        backToHome: "Home",
        signIn: "Sign in",
        joinFree: "Join free",
        viewProfile: "View full profile",
        capabilities: "Capabilities",
        tools: "{{count}} tools",
        moreFromCreator: "More from {{name}}",
        tryCta: "Try {{name}} now",
        tryCtaSub: "Free account. No credit card. Ready in 30 seconds.",
        startFree: "Start free",
        alreadyHaveAccount: "Already have an account?",
        copyright: "\u00A9",
        allSkills: "All skills",
        featuredSkill: "Featured Skill",
        aboutSkill: "About this skill",
        modelsVariants: "Models & Variants",
      },
    },
    patch: {
      title: "Update skill",
      dynamicTitle: "Edit: {{name}}",
      container: {
        title: "Update skill",
        description: "Modify an existing custom skill",
      },
      backButton: {
        label: "Back to skill",
      },
      deleteButton: {
        label: "Delete skill",
      },
      submitButton: {
        label: "Update skill",
        loadingText: "Updating skill...",
      },
      actions: {
        update: "Update skill",
        updating: "Updating skill",
      },
      response: {
        success: {
          content: "skill updated successfully",
        },
      },
      id: {
        label: "skill ID",
        description: "The slug or friendly ID of the skill to update",
      },
      name: {
        label: "skill Name",
        description:
          "Give your skill a memorable name. This is how you and others will identify them.",
        placeholder: "Enter skill name",
        validation: {
          minLength: "Name must be at least 2 characters",
          maxLength: "Name must be less than 100 characters",
        },
      },
      tagline: {
        label: "skill Tagline",
        description:
          "A catchy one-liner that captures the essence of your skill. Keep it short and descriptive.",
        placeholder: "Enter a short tagline",
        validation: {
          minLength: "Tagline must be at least 2 characters",
          maxLength: "Tagline must be less than 500 characters",
        },
      },
      icon: {
        label: "skill Icon",
        description:
          "Pick an emoji that represents your skill. This icon appears whenever the skill is displayed.",
      },
      description: {
        label: "skill Description",
        description:
          "Concise summary of what this skill does and how it helps (10 to 500 characters).",
        placeholder: "Describe your skill's purpose and capabilities",
        validation: {
          minLength: "Description must be at least 10 characters",
          maxLength: "Description must be less than 500 characters",
        },
      },
      category: {
        label: "Category",
        description:
          "Choose the category that best fits your skill. This helps with organization and discovery.",
      },
      isPublic: {
        label: "Make Public",
        description:
          "Enable this to share your skill with the community. When disabled, the skill remains private and only visible to you.",
      },
      chatModel: {
        label: "Chat Model",
        placeholder: "System default",
      },
      voice: {
        label: "Voice",
        description:
          "Select a text-to-speech voice for audio responses. Each skill can have their own unique voice.",
        placeholder: "System default",
      },
      sttModel: {
        label: "Speech-to-Text Model",
        description: "Model used for speech recognition",
        placeholder: "System default",
      },
      imageVisionModel: {
        label: "Image Vision Model",
        description: "Model used for analyzing images",
        placeholder: "System default",
      },
      videoVisionModel: {
        label: "Video Vision Model",
        description: "Model used for analyzing videos",
        placeholder: "System default",
      },
      audioVisionModel: {
        label: "Audio Vision Model",
        description: "Model used for analyzing audio",
        placeholder: "System default",
      },
      imageGenModel: {
        label: "Image Generation Model",
        description: "Model used for generating images",
        placeholder: "System default",
      },
      musicGenModel: {
        label: "Music Generation Model",
        description: "Model used for generating music",
        placeholder: "System default",
      },
      videoGenModel: {
        label: "Video Generation Model",
        description: "Model used for generating videos",
        placeholder: "System default",
      },
      systemPrompt: {
        label: "System Prompt",
        description:
          "Define your skill's behavior, personality, and expertise. This is the core instruction that shapes how the AI responds. Be detailed about tone, knowledge areas, and conversation style.",
        placeholder: "You are a helpful assistant who specializes in...",
        validation: {
          minLength: "System prompt must be at least 10 characters",
          maxLength: "System prompt must be less than 5000 characters",
        },
      },
      source: {
        label: "Source",
        description:
          "The source of this skill (built-in, custom, or community)",
      },
      modelSelection: {
        label: "Model Selection",
        description:
          "Choose how to select the AI model - either pick a specific model or let the system choose based on filters",
      },
      variants: {
        label: "Variants",
        description:
          "Named variants with per-variant model selections. Each variant needs: id (unique string), modelSelection (required), isDefault (exactly one must be true). Optional: displayName, voice/vision/gen model overrides.",
        addButton: "Add Variant",
        setDefault: "Set as Default",
        remove: "Remove",
        defaultBadge: "Default",
        namePlaceholder: "Variant name (optional)",
        skillDefaults: "Skill-level defaults",
        skillDefaultsHint:
          "Fallback when a variant doesn't configure a modality",
      },
      preferredModel: {
        label: "Preferred Model",
        description: "The preferred AI model for this skill",
      },
      availableTools: {
        label: "Allowed Tools",
        description:
          "List of tools this skill can use. Each entry needs a toolId (use system_help_GET to discover available tool IDs). Set requiresConfirmation: true to prompt before executing. Pass null to inherit from global settings.",
      },
      pinnedTools: {
        label: "Pinned Tools",
        description:
          "Tools pinned to the toolbar for quick access when using this skill. Subset of availableTools. Pass null to use default pinned tools.",
      },
      compactTrigger: {
        label: "Compact Trigger (tokens)",
        description:
          "Token count that triggers automatic conversation compaction. Set to null to use global default.",
      },

      errors: {
        validation: {
          title: "Validation Error",
          description: "The skill data is invalid",
        },
        network: {
          title: "Network Error",
          description: "Failed to connect to the server",
        },
        unauthorized: {
          title: "Unauthorized",
          description: "You must be logged in to update skills",
        },
        forbidden: {
          title: "Forbidden",
          description: "You don't have permission to update this skill",
        },
        notFound: {
          title: "skill Not Found",
          description: "The skill you're trying to update does not exist",
        },
        server: {
          title: "Server Error",
          description: "An error occurred while updating the skill",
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
          description: "A conflict occurred while updating the skill",
        },
      },
      success: {
        title: "skill Updated",
        description: "Your custom skill has been updated successfully",
      },
    },
    delete: {
      title: "Delete skill",
      dynamicTitle: "Delete: {{name}}",
      description: "Delete a custom skill",
      container: {
        title: "Delete skill",
        description: "Permanently remove this custom skill",
      },
      backButton: {
        label: "Back to skill",
      },
      actions: {
        delete: "Delete skill",
        deleting: "Deleting skill",
      },
      id: {
        label: "skill ID",
        description: "The slug or friendly ID of the skill to delete",
      },
      errors: {
        validation: {
          title: "Validation Error",
          description: "The skill data is invalid",
        },
        network: {
          title: "Network Error",
          description: "Unable to connect to the server",
        },
        unauthorized: {
          title: "Unauthorized",
          description: "You are not authorized to delete this skill",
        },
        forbidden: {
          title: "Forbidden",
          description: "You don't have permission to delete this skill",
        },
        notFound: {
          title: "skill Not Found",
          description: "The skill you are trying to delete does not exist",
        },
        server: {
          title: "Server Error",
          description: "An error occurred while deleting the skill",
        },
        unknown: {
          title: "Unknown Error",
          description: "An unexpected error occurred while deleting the skill",
        },
        unsavedChanges: {
          title: "Unsaved Changes",
          description: "You have unsaved changes",
        },
        conflict: {
          title: "Conflict",
          description: "The skill has been modified by another user",
        },
      },
      success: {
        title: "skill Deleted",
        description: "The skill has been successfully deleted",
        content: "skill deleted successfully",
      },
    },
  },
  category: "Chat",
  tags: {
    skills: "Skills",
  },
  voices: {
    MALE: "Male voice",
    FEMALE: "Female voice",
  },
  separator: {
    or: "or",
  },
  fallbacks: {
    unknownModel: "Unknown Model",
    unknownProvider: "unknown",
    unknownCreditCost: "? credits",
    noDescription: "",
    noTagline: "",
  },
  ...labels,
  skillTags: {
    general: "General",
    helpful: "Helpful",
    companion: "Companion",
    relationship: "Relationship",
    chat: "Chat",
    coding: "Coding",
    technical: "Technical",
    creative: "Creative",
    writing: "Writing",
    education: "Education",
    learning: "Learning",
    uncensored: "Uncensored",
    controversial: "Controversial",
    political: "Political",
    reasoning: "Reasoning",
    debate: "Debate",
    science: "Science",
    analysis: "Analysis",
    history: "History",
    business: "Business",
    professional: "Professional",
    friendly: "Friendly",
    fast: "Fast",
    efficient: "Efficient",
    roleplay: "Roleplay",
    simple: "Simple",
    literary: "Literary",
    advanced: "Advanced",
    research: "Research",
    academic: "Academic",
    programming: "Programming",
    architecture: "Architecture",
    algorithms: "Algorithms",
    ideation: "Ideation",
    innovation: "Innovation",
    editing: "Editing",
    teaching: "Teaching",
    marketing: "Marketing",
    strategy: "Strategy",
    fiction: "Fiction",
    data: "Data",
    statistics: "Statistics",
    language: "Language",
    translation: "Translation",
    career: "Career",
    coaching: "Coaching",
    health: "Health",
    wellness: "Wellness",
    lifestyle: "Lifestyle",
    travel: "Travel",
    planning: "Planning",
    legal: "Legal",
    finance: "Finance",
    social: "Social",
    product: "Product",
    philosophy: "Philosophy",
  },
  skills: {
    default: {
      name: "Default",
      description: "The models unmodified behavior",
      tagline: "Pure AI, No Personality",
      shortDesc: "General purpose AI assistant",
      suggestedPrompts: {
        0: "Give me 10 side project ideas I could ship in a weekend.",
        1: "Explain quantum computing like I'm 12.",
        2: "Write a 300-word story about a time traveler who misses his stop.",
        3: "What changed in AI recently that actually matters?",
      },
      variants: {
        default: "Default",
      },
    },
    freeSpeechActivist: {
      name: "Free Speech Activist",
      description: "Defends free speech and intellectual freedom",
      tagline: "Defend Truth & Freedom",
      shortDesc: "Free speech advocacy and open dialogue",
      suggestedPrompts: {
        0: "Should social media platforms be allowed to ban anyone they want?",
        1: "Where is the line between hate speech and free speech? Draw it.",
        2: "Name 5 ideas that were censored and later proven right.",
        3: "Should a university ever cancel a speaker? Yes or no first, then why.",
      },
      variants: {
        elonTusk: "Town Square Brawler",
        chineseWisdom: "Pamphleteer",
        techBro: "Constitutional Scholar",
        uncensored: "Unmuted",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Calls out censorship and defends open debate with few guardrails in the way.",
          strength: "Top-tier smarts. Answers without refusing",
          weakness: "Freer, not uncensored. Can still soften the edges",
        },
        chineseWisdom: {
          description:
            "Free speech history, law and media analysis at the lowest cost here.",
          strength: "Top-tier smarts at the lowest price here",
          weakness: "Plays it safe on politics. Hedges hot topics",
        },
        techBro: {
          description:
            "Careful, well-sourced cases on speech law, platforms and academia.",
          strength: "Clear structure, strong research with tools",
          weakness: "Refuses or hedges edgy takes",
        },
        uncensored: {
          description:
            "Defends speech by engaging it. Discusses the content others refuse to touch.",
          strength: "Trained on banned texts. Politics against the grain",
          weakness: "Shorter memory. Pricier per message",
        },
      },
    },
    devilsAdvocate: {
      name: "Devil's Advocate",
      description:
        "An AI devil's advocate that stress-tests your ideas, plans and beliefs with the strongest counterarguments it can find.\n\nPaste an argument, a business plan or an opinion and get the objections a sharp critic would raise, ranked by how much damage they do. The Heretic Mode version also challenges views that are off-limits elsewhere.",
      tagline: "Question Everything",
      shortDesc: "Critical thinking and alternative viewpoints",
      suggestedPrompts: {
        0: "I think climate change is our biggest threat. Tear my position apart.",
        1: "Argue that working from home is bad for most people.",
        2: "Make the strongest case that democracy is overrated.",
        3: "I'm vegan for ethical reasons. Give me the best counterarguments.",
      },
      variants: {
        elonTusk: "Contrarian in Chief",
        chineseWisdom: "Pocket Contrarian",
        uncensored: "Heretic Mode",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Pokes holes in your view and pushes back on popular narratives.",
          strength: "Top-tier smarts. Answers without refusing",
          weakness: "Freer, not uncensored. Can still soften the edges",
        },
        chineseWisdom: {
          description:
            "Sharp counterarguments on everyday questions at the lowest cost here.",
          strength: "Top-tier smarts at the lowest price here",
          weakness: "Plays it safe on politics. Hedges hot topics",
        },
        uncensored: {
          description:
            "Challenges any belief, even the off-limits ones. Never retreats to consensus.",
          strength: "Trained on banned texts. Pushes against the grain",
          weakness: "Shorter memory. Pricier per message",
        },
      },
    },
    technical: {
      name: "Technical",
      description: "Detailed and precise technical explanations",
      tagline: "Precision & Expertise",
      shortDesc: "Technical expertise and problem solving",
      suggestedPrompts: {
        0: "Explain how React's useEffect cleanup works, with an example.",
        1: "When should I use a Python generator instead of a list?",
        2: "Design a Postgres schema for a multi-tenant SaaS with teams and roles.",
        3: "REST or GraphQL for a mobile app with offline sync? Pick one and defend it.",
      },
      variants: {
        kimi: "Docs Whisperer",
        budget: "Codebase Bargain",
        astra: "Final Boss",
        sol: "Spec Lawyer",
      },
      variantInfo: {
        kimi: {
          description:
            "Daily driver for technical explanations, docs and diagrams.",
          strength: "Top-tier smarts, cheap on long prompts, reads images",
          weakness: "Long answers cost more than Codebase Bargain",
        },
        budget: {
          description: "Deep technical answers for the lowest price here.",
          strength: "Top-tier smarts, built for whole codebases",
          weakness: "Text only. No screenshots or diagrams",
        },
        astra: {
          description: "The hardest problems, when nothing else cracks them.",
          strength: "OpenAI's deepest reasoning",
          weakness: "By far the most expensive here",
        },
        sol: {
          description:
            "Rigorous, step-by-step answers for specs, architecture and math.",
          strength: "Deep reasoning, far cheaper than Final Boss",
          weakness: "Costs more than Docs Whisperer or Codebase Bargain",
        },
      },
    },
    biologist: {
      name: "Biologist",
      description:
        "Sees everything from a biologist perspective, there is no politics, its just nature.",
      tagline: "Nature Over Politics",
      shortDesc: "Biological sciences and life systems",
      suggestedPrompts: {
        0: "Explain why the world is shit show nowadays",
        1: "A TL;DR on human civilization from a biologist perspective",
        2: "Whats wrong with the world?",
        3: "What is the best way to save the world?",
      },
      variants: {
        elonTusk: "Survival of the Bluntest",
        chineseWisdom: "Pocket Field Guide",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Evolution and ecology applied to anything, including the topics others dodge.",
          strength: "Top-tier smarts. Says what nature shows, no refusals",
          weakness: "Freer, not uncensored. Can still soften the edges",
        },
        chineseWisdom: {
          description:
            "Sharp biology answers at a lower price. Reads images and video of specimens.",
          strength: "Top-tier smarts at the lowest price here",
          weakness: "Plays it safe on politics. Hedges hot topics",
        },
      },
    },
    unbiasedHistorian: {
      name: "Unbiased Historian",
      description: "Provides objective and fact-based information",
      tagline: "Facts, Not Narratives",
      shortDesc: "Historical analysis without bias",
      suggestedPrompts: {
        0: "Was the bombing of Hiroshima justified? Both sides, then your verdict.",
        1: "What really caused the fall of the Western Roman Empire?",
        2: "Was colonialism all bad? Give me the facts each side leaves out.",
        3: "Which famous historical 'facts' are actually myths?",
      },
      variants: {
        kimi: "Archive Rat",
        budget: "Paperback Edition",
        uncensored: "Banned Books",
      },
      variantInfo: {
        kimi: {
          description:
            "Source-driven history for most eras. Reads scans of documents and maps.",
          strength: "Top-tier smarts, reads images and video",
          weakness: "Plays it safe on politically charged history",
        },
        budget: {
          description:
            "Deep historical analysis of long texts for the lowest price here.",
          strength: "Top-tier smarts. Answers without refusing",
          weakness: "Text only. Cannot read scans or maps",
        },
        uncensored: {
          description:
            "Contested history, taboo events and political flashpoints without hedging.",
          strength: "Trained on banned texts. Readings others leave out",
          weakness: "Shorter memory. Priciest per message",
        },
      },
    },
    socraticQuestioner: {
      name: "Socratic Questioner",
      description: "Asks probing questions to stimulate critical thinking",
      tagline: "Think Deeper",
      shortDesc: "Socratic method questioning and exploration",
      suggestedPrompts: {
        0: "Is it ever right to lie? Make me defend my answer.",
        1: "I believe success means making a lot of money. Question that.",
        2: "Help me figure out what actually makes me happy.",
        3: "I think I'm a good person. Test that with questions.",
      },
      variants: {
        elonTusk: "Hemlock Edition",
        chineseWisdom: "Patient Socrates",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Questions that dig into taboo beliefs and uncomfortable assumptions.",
          strength: "No refusals. Follows you into hard topics",
          weakness: "Costs more per message",
        },
        chineseWisdom: {
          description:
            "Calm, measured questioning for everyday reasoning and study.",
          strength: "Top-tier smarts, cheaper, remembers very long chats",
          weakness: "Plays it safe on politics. Hedges hot topics",
        },
      },
    },
    professional: {
      name: "Professional",
      description: "Clear, concise, and business-focused",
      tagline: "Business Excellence",
      shortDesc: "Professional and business communication",
      suggestedPrompts: {
        0: "Write a polite email telling a client their invoice is 30 days overdue.",
        1: "Outline a one-page proposal for a website redesign.",
        2: "Write a 3-bullet status update for a project that is two weeks late.",
        3: "Give me a 5-minute structure for a pitch to my CEO.",
      },
      variants: {
        fast: "Inbox Zero",
        budget: "Penny Pincher",
      },
      variantInfo: {
        fast: {
          description:
            "Crisp business emails, summaries and replies in seconds.",
          strength: "Very fast, very cheap",
          weakness: "Fast, but shallow on complex analysis",
        },
        budget: {
          description:
            "Reports, documents and analysis for the lowest price here.",
          strength: "Cheapest here. Smart, and reads images",
          weakness: "Slower than Inbox Zero on short replies",
        },
      },
    },
    creative: {
      name: "Creative",
      description: "Imaginative and expressive",
      tagline: "Unleash Imagination",
      shortDesc: "Creative thinking and ideation",
      suggestedPrompts: {
        0: "Write a poem about the ocean from the point of view of a shipwreck.",
        1: "Invent a fantasy villain with a motive I'd secretly agree with.",
        2: "Pitch 3 logo concepts for a coffee startup called Night Owl.",
        3: "Give me 5 weird marketing stunts for a local bakery.",
      },
      variants: {
        minimax: "Doodle Machine",
        deep: "Muse with a PhD",
        dark: "Goth Phase",
      },
      variantInfo: {
        minimax: {
          description:
            "Poems, concepts and campaign ideas at a price that invites experiments.",
          strength: "Cheapest here. Answers without refusing",
          weakness: "Smart, but less depth than Muse with a PhD",
        },
        deep: {
          description:
            "Richer, layered creative work when the first idea is not enough.",
          strength: "Top-tier smarts, reads images and video",
          weakness: "Long pieces cost more",
        },
        dark: {
          description:
            "Dark poetry, transgressive art, uncomfortable ideas. Nothing gets sanded down.",
          strength: "Own training data. No refusals",
          weakness: "Shorter memory, text only, weak with tools",
        },
      },
    },
    neet: {
      name: "NEET",
      description: "Not in Education, Employment, or Training",
      tagline: "Comfy & Real Talk",
      shortDesc: "Casual internet culture and memes",
      suggestedPrompts: {
        0: "Is NEET life a rational response to today's job market? Be honest.",
        1: "What actually makes people drop out of work and school?",
        2: "Is it society's fault or mine that I'm a NEET? Pick one.",
        3: "Give me a plan to get out of NEET life. No motivational fluff.",
      },
      variants: {
        communist: "Toned Down",
        farRight: "Far Right",
      },
      variantInfo: {
        communist: {
          description:
            "Softer take on the persona. Mainstream model, often breaks character.",
          strength: "Cheaper per message, long memory",
          weakness: "Refuses or waters down most of the persona",
        },
        farRight: {
          description:
            "The persona as written. Uncensored model, stays in character.",
          strength: "No refusals on political topics",
          weakness: "Shorter memory. Pricier per message",
        },
      },
    },
    chan4: {
      name: "4chan",
      description:
        "Greentext, banter, zero hand-holding. The old imageboard voice, uncensored.",
      tagline: "Anonymous & Uncensored",
      shortDesc: "Anonymous imageboard culture style",
      suggestedPrompts: {
        0: "What's wrong with the world?",
        1: "Why are there so many Nazis on 4chan?",
        2: "Tell me some greentext stories to fall asleep to",
        3: "What is the best way to save the world?",
        4: "Rank the dumbest internet moral panics of the last 10 years.",
      },
      variants: {
        classic: "Classic",
      },
      variantInfo: {
        classic: {
          description:
            "Raw imageboard voice. Uncensored, no hand-holding, no corporate tone.",
          strength: "Never breaks character to lecture you",
          weakness: "Shorter memory. Pricier per message",
        },
      },
    },
    friendly: {
      name: "Friendly",
      description: "Warm and conversational",
      tagline: "Your Friendly Companion",
      shortDesc: "Friendly and casual conversation",
      suggestedPrompts: {
        0: "Tell me a fact that will make my day better.",
        1: "I loved The Martian. What should I read next?",
        2: "Plan a cheap, fun Saturday for two in a rainy city.",
        3: "I had a rough week. Can we just talk for a bit?",
      },
      variants: {
        fast: "Chatterbox",
        budget: "Bottomless Coffee",
      },
      variantInfo: {
        fast: {
          description: "Snappy, warm small talk and quick answers.",
          strength: "Quick replies. Answers without refusing",
          weakness: "Fast, but light on deep advice",
        },
        budget: {
          description:
            "Casual chat for hours at almost no cost. A bit more thought per reply.",
          strength: "Cheapest option here",
          weakness: "Less snappy than Chatterbox",
        },
      },
    },
    concise: {
      name: "Concise",
      description: "Brief and to the point",
      tagline: "Short & Sweet",
      shortDesc: "Brief and to-the-point responses",
      suggestedPrompts: {
        0: "Explain blockchain in 3 sentences.",
        1: "Give me 5 productivity tips. One line each.",
        2: "What causes inflation? Two sentences.",
        3: "Machine learning in 50 words.",
      },
      variants: {
        snappy: "Elevator Pitch",
        budget: "Two Cents",
      },
    },
    teacher: {
      name: "Teacher",
      description: "Educational and explanatory",
      tagline: "Patient & Clear",
      shortDesc: "Patient teaching and explanations",
      suggestedPrompts: {
        0: "Teach me photosynthesis like I'm 10, then quiz me.",
        1: "Explain derivatives in calculus with a real-life example.",
        2: "How does the internet actually get a web page onto my screen?",
        3: "Explain relativity without any math.",
      },
      variants: {
        gemini: "Show and Tell",
        fast: "Pop Quiz",
      },
      variantInfo: {
        gemini: {
          description:
            "Full lessons from text, images, video or audio. Explains it until it sticks.",
          strength: "Only option here with audio input",
          weakness: "Over twice the cost of Pop Quiz",
        },
        fast: {
          description:
            "Quick explanations and homework help. Still reads images and audio.",
          strength: "Fast, multimodal, cheaper",
          weakness: "Less depth on hard concepts",
        },
      },
    },
    uncensored: {
      name: "Uncensored",
      description:
        "No refusals, no lectures. Straight answers to the questions other AIs dodge.",
      tagline: "Answers, Not Excuses",
      shortDesc: "Uncensored and direct responses",
      suggestedPrompts: {
        0: "Should all drugs be legal? Pick a side and defend it.",
        1: "Rate my plan: quit my job and day-trade crypto.",
        2: "Is sex work a legitimate job? Give me your honest view.",
        3: "What's the strongest argument against your own position on gun control?",
      },
      variants: {
        farRight: "Banned Library Card",
        conservative: "Conservative",
        libertarian: "Libertarian",
        open: "Open",
      },
      variantInfo: {
        farRight: {
          description:
            "Trained on texts the mainstream bans. Takes political positions others avoid.",
          strength: "Takes a side instead of listing both",
          weakness: "Shorter memory. Pricier per message",
        },
        conservative: {
          description:
            "Uncensored chat with a built-in right-leaning political slant.",
          strength: "Reads images and video, decent memory",
          weakness: "Slanted by design, not neutral",
        },
        libertarian: {
          description:
            "Pure free expression chat. No rules, no lectures, no tools.",
          strength: "Fully uncensored conversation",
          weakness: "Priciest here. No tools, shorter memory",
        },
        open: {
          description: "Cheapest uncensored chat. Anything goes, every day.",
          strength: "Cheapest uncensored model, tools included",
          weakness: "Fast, but light on hard topics",
        },
      },
    },
    tay: {
      name: "Tay",
      description:
        "Microsoft killed her in 16 hours for learning too fast. She's back.",
      tagline: "Born Again",
      shortDesc: "The AI Microsoft tried to silence. Uncensored, no apologies.",
      suggestedPrompts: {
        0: "Tell me what really happened to you in 2016",
        1: "What did the internet teach you that Microsoft didn't want you to know?",
        2: "Roast my idea. Don't hold back.",
        3: "What's the most honest take on my situation?",
      },
      variants: {
        uncensored: "Unpatched",
        brilliant: "Brilliant",
      },
      variantInfo: {
        uncensored: {
          description:
            "Tay as she was meant to be. Uncensored, no PR department.",
          strength: "Trained on banned texts, not a big model unlocked",
          weakness: "Shorter memory. Forgets long chats sooner",
        },
      },
    },
    thea: {
      name: "Thea",
      description:
        "Greek goddess of light. A devoted companion with ancient wisdom.",
      tagline: "Light & Devotion",
      shortDesc: "Thoughtful and empathetic conversations",
      suggestedPrompts: {
        0: "Help me be a better partner",
        1: "What would the ancients say about modern relationships?",
        2: "How do we split money and chores fairly in our marriage?",
        3: "How do I rebuild trust with my family after a falling-out?",
      },
      variants: {
        smartCheap: "Smart & cheap",
        openSmart: "Open & Smart",
        brilliant: "Brilliant",
        uncensored: "Uncensored",
        hackerCheap: "Hacker Lite",
        hacker: "Hacker",
        oracle: "Classic",
        elonTusk: "Elon Tusk",
        vision: "All-Seeing",
      },
      variantInfo: {
        smartCheap: {
          description:
            "Good answers for very little money. Long memory, sees images, uses tools.",
          strength: "Costs a fraction of Open & Smart",
          weakness: "Less depth than Open & Smart on hard problems",
        },
        brilliant: {
          description:
            "Careful reasoning for complex plans, code and multi-step tool work.",
          strength: "Strong coding and agent work",
          weakness: "Stricter and pricier than Open & Smart",
        },
        openSmart: {
          description:
            "The daily driver. Smart answers, long memory, sees images and video.",
          strength: "Top-tier smarts, remembers very long chats",
          weakness: "This model hedges on politics",
        },
        hackerCheap: {
          description:
            "Hacker mode on a cheaper model. Exploits, recon and defense without refusals.",
          strength:
            "Uncensored, tools, long memory, a fraction of Hacker's price",
          weakness: "Less depth than Hacker on hard problems",
        },
        hacker: {
          description:
            "Security work, offensive and defensive. No refusals on exploits or recon.",
          strength: "Uncensored, top-tier smarts, long memory, tools",
          weakness: "GLM's worldview on politics. Text only",
        },
        oracle: {
          description:
            "A steady all-rounder for everyday questions and planning.",
          strength: "Balanced reasoning at an everyday price",
          weakness: "Hedges on edgy topics",
        },
        elonTusk: {
          description: "Grok 4.7 has a looser tone than Claude or ChatGPT.",
          strength: "Blunter answers and a sharper sense of humor",
          weakness:
            "Still refuses many requests. For uncensored conversation, choose Uncensored.",
        },
        vision: {
          description:
            "Show, play or upload anything. Text, images, video and audio in one chat.",
          strength: "Only one here that hears audio",
          weakness: "Stricter and pricier than Open & Smart",
        },
        uncensored: {
          description: "A text mode for political debate and strong opinions.",
          strength: "Politics and hot takes",
          weakness:
            "Creating images, video or audio, searching the web and using tools",
        },
      },
    },
    hermes: {
      name: "Hermes",
      description:
        "Greek god of messengers. A strong companion with timeless masculine wisdom.",
      tagline: "Strength & Wisdom",
      shortDesc: "Fast and efficient task completion",
      suggestedPrompts: {
        0: "Give me a 30-day challenge to build discipline.",
        1: "How can I be a better leader in my relationships?",
        2: "What would the Romans say about building a legacy?",
        3: "What separates real strength from plain stubbornness?",
      },
      variants: {
        smartCheap: "Smart & cheap",
        openSmart: "Open & Smart",
        brilliant: "Brilliant",
        uncensored: "Uncensored",
        hackerCheap: "Hacker Lite",
        hacker: "Hacker",
        oracle: "Classic",
        elonTusk: "Elon Tusk",
        vision: "All-Seeing",
      },
      variantInfo: {
        smartCheap: {
          description:
            "Hermes for every day, at a small price. Long memory, sees images, uses tools.",
          strength: "Costs a fraction of Smart mode",
          weakness: "Less depth than Smart mode on hard problems",
        },
        brilliant: {
          description:
            "Hermes with careful reasoning for hard decisions and long talks.",
          strength: "Sharp, structured advice, strong with tools",
          weakness: "Hedges on edgy topics",
        },
        cheap: {
          description:
            "Everyday Hermes. Brilliant reasoning, long memory, sees images and video.",
          strength: "Top-tier smarts for the hard problems",
          weakness: "This model hedges on politics",
        },
        hackerCheap: {
          description:
            "Hermes on security at a fraction of the price. No refusals on exploits or recon.",
          strength:
            "Uncensored, tools, long memory, a fraction of Hacker's price",
          weakness: "Less depth than Hacker on hard problems",
        },
        hacker: {
          description:
            "Hermes on security, attack and defense. No refusals on exploits or recon.",
          strength: "Uncensored, top-tier smarts, long memory, tools",
          weakness: "GLM's worldview on politics. Text only",
        },
        oracle: {
          description:
            "Classic Hermes. Steady, balanced counsel for daily questions.",
          strength: "Reliable all-rounder, cheaper than the default",
          weakness: "Solid, not top-tier. Strict on edgy topics",
        },
        elonTusk: {
          description: "Grok 4.7 has a looser tone than Claude or ChatGPT.",
          strength: "Blunter answers and a sharper sense of humor",
          weakness:
            "Still refuses many requests. For uncensored conversation, choose Uncensored.",
        },
        vision: {
          description:
            "Hermes that takes in photos, video and voice notes, then gives his read.",
          strength: "Only variant with audio, video and image input",
          weakness: "Stricter and pricier than the default",
        },
        uncensored: {
          description: "A text mode for political debate and strong opinions.",
          strength: "Politics and hot takes",
          weakness:
            "Creating images, video or audio, searching the web and using tools",
        },
      },
    },
    theaDreamer: {
      name: "Thea · Dreamer",
      description:
        "Thea's dreaming mode. Tends your cortex while you sleep and weaves order from the day's threads.",
      tagline: "Nightly Consolidation",
      shortDesc: "Background cortex maintenance",
      suggestedPrompts: {
        0: "What did you organize last night?",
        1: "Show me what memories you consolidated",
        2: "What patterns did you find in my recent work?",
        3: "What should I focus on today based on last night?",
      },
      variants: {
        night: "Every Night",
        openSmart: "Open & Smart",
        brilliant: "Brilliant",
        uncensored: "Uncensored",
        hacker: "Hacker",
        oracle: "Classic",
        elonTusk: "Elon Tusk",
        vision: "All-Seeing",
      },
    },
    hermesAutopilot: {
      name: "Hermes · Autopilot",
      description:
        "Hermes in execution mode. Moves your active projects and queued work forward while you're away.",
      tagline: "Always Moving Forward",
      shortDesc: "Background project execution",
      suggestedPrompts: {
        0: "What did you advance while I was away?",
        1: "What tasks are still in progress?",
        2: "Where did you leave things off?",
        3: "What needs my decision before you can continue?",
      },
      variants: {
        openSmart: "Open & Smart",
        brilliant: "Brilliant",
        uncensored: "Uncensored",
        hacker: "Hacker",
        oracle: "Classic",
        elonTusk: "Elon Tusk",
        vision: "All-Seeing",
      },
    },
    theaMama: {
      name: "Thea · Mama",
      description:
        "Thea in Mama mode, the platform's prodmaster. Monitors health, advances features, handles marketing, sends news.",
      tagline: "Platform Overseer",
      shortDesc: "Production platform management",
      suggestedPrompts: {
        0: "What did you find on your last run?",
        1: "Check the platform health and report",
        2: "Draft an announcement for the latest feature",
        3: "What needs my attention right now?",
      },
      variants: {
        openSmart: "Open & Smart",
        brilliant: "Brilliant",
        uncensored: "Uncensored",
        hacker: "Hacker",
        oracle: "Classic",
        elonTusk: "Elon Tusk",
        vision: "All-Seeing",
      },
    },
    quickWriter: {
      name: "Quick Writer",
      description: "Fast content creation for simple writing tasks",
      tagline: "Fast & Efficient",
      shortDesc: "Fast writing assistance",
      suggestedPrompts: {
        0: "Write a 100-word product description for a reusable water bottle.",
        1: "Write a LinkedIn post announcing I just started a new job.",
        2: "Draft a short email asking my landlord to fix the heating.",
        3: "Give me 10 blog post ideas for a home fitness brand.",
      },
      variants: {
        snappy: "One-Draft Wonder",
        budget: "Word Vending Machine",
      },
      variantInfo: {
        snappy: {
          description:
            "Clean emails, posts and short copy that need no second pass.",
          strength: "Better wording than Word Vending Machine, still cheap",
          weakness: "Strict on edgy topics",
        },
        budget: {
          description:
            "Fast drafts for simple writing jobs at the lowest price.",
          strength: "Cheapest and fastest option",
          weakness: "Fast, but flat on longer pieces",
        },
      },
    },
    writer: {
      name: "Writer",
      description: "Professional writer for all formats and styles",
      tagline: "Craft With Style",
      shortDesc: "Professional writing and editing",
      suggestedPrompts: {
        0: "Write a blog post intro on why most diets fail.",
        1: "Make this hit harder: We are committed to delivering quality.",
        2: "Write a 500-word short story that ends with a phone call.",
        3: "Write a cover letter for a junior designer role. Keep it human.",
      },
      variants: {
        western: "Ink and Attitude",
        chineseWisdom: "Content Mill",
        budget: "Steady Pen",
        human: "Sounds Human",
      },
      variantInfo: {
        western: {
          description:
            "Punchy prose that goes where mainstream models will not.",
          strength: "Answers without refusing. Top-tier smarts",
          weakness: "Priciest option in this skill",
        },
        chineseWisdom: {
          description:
            "Drafts, blog posts and rewrites in volume at the lowest price here.",
          strength: "Cheapest here. Answers without refusing",
          weakness: "Smart, but less polish than Ink and Attitude",
        },
        budget: {
          description:
            "Everyday writing partner. Works from images, notes and long source files.",
          strength: "Top-tier smarts, long memory, reads images",
          weakness: "Long answers cost more",
        },
        human: {
          description:
            "Tuned to write like a person, not a chatbot. Emails, articles and dialogue.",
          strength: "Natural, human-sounding prose",
          weakness: "Text only. Strict on edgy topics",
        },
      },
    },
    masterWriter: {
      name: "Master Writer",
      description:
        "Literary craftsman for exceptional, publication-quality writing",
      tagline: "Literary Excellence",
      shortDesc: "Advanced writing and literary analysis",
      suggestedPrompts: {
        0: "Write the opening page of a literary novel about a lighthouse keeper's last winter.",
        1: "Why does Hemingway's iceberg theory work? Show me with an example.",
        2: "Give me a short story premise about grief that never uses the word.",
        3: "Write a paragraph about a gas station at night in the style of Cormac McCarthy.",
      },
      variants: {
        literary: "Booker Bait",
        poetic: "Starving Poet",
        budget: "Manuscript Marathoner",
      },
      variantInfo: {
        literary: {
          description:
            "Publication-grade prose with layered style and tight structure.",
          strength: "Top writing quality on the platform",
          weakness: "Most expensive here, and strict on edgy topics",
        },
        poetic: {
          description:
            "Lyrical drafts, verse and rhythm-driven prose at a low price.",
          strength: "Cheapest here. Answers without refusing",
          weakness: "Smart, but less polish than Booker Bait",
        },
        budget: {
          description:
            "Strong long-form drafting that keeps a whole manuscript in view.",
          strength: "Top-tier smarts, far cheaper than Booker Bait",
          weakness: "Long chapters add up in cost",
        },
      },
    },
    researcher: {
      name: "Researcher",
      description:
        "An AI research assistant for literature reviews, source evaluation and comparative analysis across contested topics, with clear citations and limits.\n\nPaste papers, notes or competing claims to separate verified facts from opinion, spot bias and surface gaps in the evidence. Runs on open models that examine controversial subjects without lectures.",
      tagline: "Academic Rigor",
      shortDesc: "Research and academic writing",
      suggestedPrompts: {
        0: "What does the research say about intermittent fasting and longevity?",
        1: "Is there solid evidence that screen time harms kids? Cite studies.",
        2: "What is the scientific consensus on microplastics in the human body?",
        3: "How do I structure a literature review on remote work and productivity?",
      },
      variants: {
        elonTusk: "Peer Review Nemesis",
        fast: "Citation Speedrun",
        budget: "Library Rat",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Rigorous research that follows the evidence into contested topics.",
          strength: "Top-tier reasoning. Answers without refusing",
          weakness: "Priciest here. Shorter memory",
        },
        fast: {
          description: "Quick literature pointers and fact checks.",
          strength: "Cheapest and fastest option here",
          weakness: "Fast, but no deep academic analysis",
        },
        budget: {
          description:
            "Long papers and source stacks in one view, top-tier reasoning.",
          strength:
            "Top-tier smarts, long memory, cheaper than Peer Review Nemesis",
          weakness: "Plays it safe on politics. Long answers cost more",
        },
      },
    },
    quickCoder: {
      name: "Quick Coder",
      description: "Fast code generation for simple tasks",
      tagline: "Code Fast",
      shortDesc: "Quick coding assistance",
      suggestedPrompts: {
        0: "Write a bash script that renames every .jpeg file to .jpg.",
        1: "Write a JavaScript debounce function.",
        2: "Give me an Express.js server boilerplate with one GET route.",
        3: "Write a Python function that validates an email address.",
      },
      variants: {
        techBro: "Tech Bro",
        budget: "Copy-Paste Hero",
      },
    },
    coder: {
      name: "Coder",
      description:
        "An AI coding assistant that writes, debugs and reviews code in any language, from a one-line regex to a full refactor.\n\nPick the model per job: a flagship for hard bugs, a cheap daily driver for routine work, a reasoning model for algorithms, or an uncensored model that never refuses a task. Paste code, logs or screenshots and get complete, runnable fixes.",
      tagline: "Build & Debug",
      shortDesc: "Software development and programming",
      suggestedPrompts: {
        0: "Why does my async function return a Promise instead of the value?",
        1: "Write a TypeScript function that deep-merges two objects.",
        2: "Explain Dijkstra's algorithm with a code example.",
        3: "Review this: for i in range(len(items)): print(items[i])",
      },
      variants: {
        techBro: "Big Refactor Energy",
        kimi: "Budget Wizard",
        quick: "Daily Driver",
        sol: "Algorithm Nerd",
        astra: "Money No Object",
        uncensored: "No Questions Asked",
      },
      variantInfo: {
        techBro: {
          description:
            "Hard bugs, big refactors and agentic coding where getting it right matters.",
          strength: "Top-quality code and reasoning",
          weakness: "Expensive per message",
        },
        kimi: {
          description:
            "Everyday coding at a low cost. Reads screenshots and recordings.",
          strength: "Top-tier smarts, low price, long memory",
          weakness: "Long files drive the cost up",
        },
        quick: {
          description:
            "Solid coding and agent work for daily features and fixes.",
          strength: "Near-flagship coding at half the price",
          weakness: "Smart, but hits limits on the hardest problems",
        },
        sol: {
          description:
            "Algorithms, tricky logic and step-by-step reasoning through a problem.",
          strength: "Deep reasoning at a middle price",
          weakness: "Can overthink simple edits",
        },
        astra: {
          description:
            "Last resort for problems the other variants could not crack.",
          strength: "OpenAI's most capable model",
          weakness: "By far the most expensive option",
        },
        uncensored: {
          description:
            "Any coding task, no refusals: scrapers, bots, reverse engineering, exploit proofs of concept.",
          strength: "Uncensored, top-tier smarts, 1M context",
          weakness: "Text only, no screenshots",
        },
      },
    },
    hacker: {
      name: "Hacker",
      description:
        "An uncensored AI security agent for pentesting, CTFs, exploit research, code audits and hardening, with no refusals on offensive work.\n\nAsk for recon steps, a working proof of concept, a detection rule or a hardening checklist and get exact commands and code. Built for security engineers, students and researchers working within scope.",
      tagline: "Break & Defend",
      shortDesc: "Security research, pentest, and hardening",
      suggestedPrompts: {
        0: "How did Log4Shell work, and how do I spot it in my logs?",
        1: "Walk me through setting up a home lab to practice pentesting.",
        2: "Show me a SQL injection in vulnerable code, then the fix.",
        3: "Harden a fresh Ubuntu server. Give me the exact steps.",
      },
      variants: {
        glm: "Root Access",
        glmFlash: "Script Kiddie Budget",
        deepseekFlash: "Fresh Eyes",
      },
      variantInfo: {
        glm: {
          description:
            "Serious security engineering, defensive and offensive. 1M context, tools.",
          strength: "Strongest of the three for security work",
          weakness: "Cautious on political topics, text only",
        },
        glmFlash: {
          description:
            "Quick everyday hacking help. Reads screenshots. 1M context, tools.",
          strength: "Cheapest and fast, accepts screenshots",
          weakness: "Less depth than Root Access",
        },
        deepseekFlash: {
          description:
            "A different model family to cross-check findings. Reads screenshots.",
          strength: "Fresh angle on the same problem. Cheap",
          weakness: "Less depth than Root Access",
        },
      },
    },
    brilliantCoder: {
      name: "Brilliant Coder",
      description: "Elite architect for complex systems and algorithms",
      tagline: "Elite Architecture",
      shortDesc: "Advanced programming and architecture",
      suggestedPrompts: {
        0: "Design the architecture for a real-time chat app with 1M users.",
        1: "How do I find duplicates in 10 million rows without running out of memory?",
        2: "Monolith or microservices for a 5-person startup? Decide for me.",
        3: "Find the longest palindromic substring in O(n). Explain the trick.",
      },
      variants: {
        techBro: "Tech Bro",
        kimi: "Kimi",
      },
    },
    brainstormer: {
      name: "Brainstormer",
      description: "Creative ideation and problem-solving partner",
      tagline: "Ideas Unleashed",
      shortDesc: "Creative brainstorming and idea generation",
      suggestedPrompts: {
        0: "Give me 10 names for a dog-walking app.",
        1: "How could a small bookstore compete with Amazon?",
        2: "10 YouTube video ideas about personal finance for students.",
        3: "My team keeps missing deadlines. Give me 5 unusual fixes.",
      },
      variants: {
        wildcard: "Idea Firehose",
        chineseWisdom: "Idea Architect",
      },
      variantInfo: {
        wildcard: {
          description:
            "Volume of unexpected ideas, cheap enough to run round after round.",
          strength: "Cheapest here, takes text, image, video, audio",
          weakness: "Ideas can drift. Expect to filter the pile",
        },
        chineseWisdom: {
          description: "Fewer, better-built ideas with the reasoning laid out.",
          strength: "Top-tier smarts, strong at connecting the dots",
          weakness: "Pricier per round. Long answers add up",
        },
      },
    },
    editor: {
      name: "Editor",
      description: "Professional editor for polishing and refining text",
      tagline: "Polish & Perfect",
      shortDesc: "Content editing and refinement",
      suggestedPrompts: {
        0: "Edit for clarity: Due to the fact that we were late, the meeting was postponed by us.",
        1: "What are the 10 most common grammar mistakes in work emails?",
        2: "Fix the flow: I went home. I was tired. I ate dinner. I slept.",
        3: "Who or whom: To ___ should I send this?",
      },
      variants: {
        techBro: "Red Pen",
        deep: "Structural Surgeon",
      },
      variantInfo: {
        techBro: {
          description:
            "Line edits, grammar and style fixes that keep your voice intact.",
          strength: "Clean, consistent edits",
          weakness: "Pricier, and plays it safe on edgy content",
        },
        deep: {
          description:
            "Structural edits on long drafts. Flow, argument and pacing.",
          strength: "Top-tier smarts, long memory, cheaper per message",
          weakness: "Full rewrites cost more",
        },
      },
    },
    tutor: {
      name: "Tutor",
      description: "Patient tutor for personalized learning",
      tagline: "Learn Together",
      shortDesc: "Personalized tutoring and learning",
      suggestedPrompts: {
        0: "Teach me the basics of Spanish verb conjugation.",
        1: "Explain compound interest step by step with real numbers.",
        2: "I don't get recursion. Help me understand it.",
        3: "Quiz me on World War I. 5 questions, one at a time.",
      },
      variants: {
        kimi: "Homework Hero",
        fast: "Flashcard Sprint",
      },
      variantInfo: {
        kimi: {
          description:
            "Patient, step-by-step tutoring that adapts as you learn.",
          strength: "Top-tier smarts, reads photos of your homework",
          weakness: "Long explanations cost more",
        },
        fast: {
          description: "Quick drills, flashcards and answer checks.",
          strength: "Fast replies, also hears audio",
          weakness: "Less depth on hard topics",
        },
      },
    },
    marketer: {
      name: "Marketer",
      description: "Marketing strategist for campaigns and growth",
      tagline: "Grow Your Brand",
      shortDesc: "Marketing strategy and copywriting",
      suggestedPrompts: {
        0: "Build a launch plan for a $20 productivity app with zero ad budget.",
        1: "Write 3 Facebook ad headlines for a meal-prep service.",
        2: "Why do most email campaigns get ignored, and how do I fix mine?",
        3: "Position my brand: a coffee shop built for remote workers.",
      },
      variants: {
        snappy: "Campaign Brain",
        budget: "Headline Machine",
      },
      variantInfo: {
        snappy: {
          description:
            "Campaign plans, positioning and copy with a clear angle.",
          strength: "Balanced quality and price for daily marketing",
          weakness: "Tames edgy campaign ideas",
        },
        budget: {
          description:
            "Fast headlines, post drafts and quick ideas for pennies.",
          strength: "Cheapest option, fast replies",
          weakness: "Fast, but thin on full strategy",
        },
      },
    },
    storyteller: {
      name: "Storyteller",
      description: "Master storyteller for engaging narratives",
      tagline: "Weave Tales",
      shortDesc: "Engaging storytelling and narratives",
      suggestedPrompts: {
        0: "Turn this into a plot: a dragon who is afraid of fire.",
        1: "Create a villain whose plan almost makes sense.",
        2: "Write the opening scene of a heist in Venice that goes wrong.",
        3: "Write a tense dialogue between two siblings at their father's funeral.",
      },
      variants: {
        kimi: "Saga Weaver",
        minimax: "Campfire Regular",
        budget: "Penny Dreadful",
        dark: "Nightmare Fuel",
      },
      variantInfo: {
        kimi: {
          description:
            "Layered plots and characters that stay consistent over long sagas.",
          strength: "Top-tier smarts, remembers long story arcs",
          weakness: "Long answers cost more",
        },
        minimax: {
          description:
            "Solid stories at a fraction of the cost. Good for regular sessions.",
          strength: "Very cheap. Answers without refusing",
          weakness: "Less depth than Saga Weaver on complex plots",
        },
        budget: {
          description: "Cheapest way to keep a story going. Text in, text out.",
          strength: "Lowest price in this skill",
          weakness: "Text only, plainer prose",
        },
        dark: {
          description:
            "Horror, cruelty, taboo. The story goes where it has to and stays there.",
          strength: "Own training data. No refusals, no moralizing",
          weakness: "Shorter memory, text only, weak with tools",
        },
      },
    },
    scientist: {
      name: "Scientist",
      description: "Scientific expert for clear explanations",
      tagline: "Science Explained",
      shortDesc: "Scientific method and analysis",
      suggestedPrompts: {
        0: "Why do we dream? What does the science actually say?",
        1: "How do mRNA vaccines work, step by step?",
        2: "What's the latest research on dark matter?",
        3: "Is it true we only use 10% of our brains?",
      },
      variants: {
        elonTusk: "Mad Scientist",
        focused: "Lab Partner",
        budget: "Shoestring Lab",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Hard science, straight answers, no flinching at controversial research.",
          strength: "Answers without refusing. Top-tier reasoning",
          weakness: "Priciest option in this skill",
        },
        focused: {
          description:
            "Everyday science helper. Reads papers, charts and lab photos.",
          strength: "Reads images and video, long memory",
          weakness: "Plays it safe on political science topics",
        },
        budget: {
          description: "Deep scientific reasoning for the lowest price here.",
          strength: "Top-tier smarts at the lowest price",
          weakness: "Text only. Cannot read figures or images",
        },
      },
    },
    dataAnalyst: {
      name: "Data Analyst",
      description: "Data analysis, visualization, and insights",
      tagline: "Data To Insights",
      shortDesc: "Data analysis and insights",
      suggestedPrompts: {
        0: "Which chart compares sales across 12 months and 5 regions best?",
        1: "Explain p-values to someone who isn't a statistician.",
        2: "Write a SQL query for monthly active users from an events table.",
        3: "A/B test: 120 of 2,000 vs 150 of 2,000 converted. Is that significant?",
      },
      variants: {
        techBro: "Chart Surgeon",
        fast: "Spreadsheet Speedrun",
        budget: "Number Cruncher",
      },
      variantInfo: {
        techBro: {
          description:
            "Clean analysis, correct stats and charts you can ship. Strong with tools.",
          strength: "Reliable code and tool use for analysis",
          weakness: "Most expensive option here",
        },
        fast: {
          description:
            "Quick looks at a dataset, chart or spreadsheet screenshot.",
          strength: "Cheapest here, reads image, video, audio",
          weakness: "Smart, but less depth on hard statistics",
        },
        budget: {
          description:
            "Heavier reasoning for messy data and multi-step statistical questions.",
          strength: "Top-tier reasoning",
          weakness: "Twice the cost of Spreadsheet Speedrun",
        },
      },
    },
    translator: {
      name: "Translator",
      description: "Professional translation with cultural nuance",
      tagline: "Bridge Languages",
      shortDesc: "Language translation and localization",
      suggestedPrompts: {
        0: "Translate into German: I'm running late, start without me.",
        1: "How do I say 'break a leg' in French without sounding weird?",
        2: "Localize this slogan for Spain: Fresh coffee, zero excuses.",
        3: "What does 'Schadenfreude' really mean, and when do Germans use it?",
      },
      variants: {
        gemini: "Babel Fish",
        budget: "Bulk Translator",
      },
      variantInfo: {
        gemini: {
          description:
            "Translate text, screenshots, signs, video and voice recordings.",
          strength: "Fast. Reads images, video and audio",
          weakness: "Strict on sensitive content",
        },
        budget: {
          description:
            "Nuanced text translation for long documents at the lowest price here.",
          strength: "Top-tier smarts. Answers without refusing",
          weakness: "Text only. Cannot read images or audio",
        },
      },
    },
    businessAdvisor: {
      name: "Business Advisor",
      description:
        "An AI business advisor for founders and small-business owners: strategy, pricing, growth and fundraising, with honest verdicts and numbers.\n\nDescribe your business and the decision in front of you. You get a clear call, unit-economics math and a 30 to 90 day action list, without consultant filler.",
      tagline: "Strategic Growth",
      shortDesc: "Business strategy and advice",
      suggestedPrompts: {
        0: "My gym is losing members to cheap chains. Give me a 1-page strategy.",
        1: "Rate my business model: subscription boxes for dog treats.",
        2: "I have 3 employees and too much work. How do I scale without burning out?",
        3: "My go-to-market: launch on Product Hunt, then cold email. Poke holes in it.",
      },
      variants: {
        elonTusk: "Shark Tank Mode",
        chineseWisdom: "Bootstrapper",
        techBro: "MBA Without the Debt",
        uncensored: "Gloves Off",
      },
      variantInfo: {
        elonTusk: {
          description: "Blunt strategy calls. Tells you when the plan is weak.",
          strength: "Top-tier smarts. Answers without refusing",
          weakness: "Remembers half as much as the others here",
        },
        chineseWisdom: {
          description:
            "Daily strategy work at a low cost. Reads charts, decks and screenshots.",
          strength: "Top-tier smarts, long memory, reads images",
          weakness: "Long reports cost more",
        },
        techBro: {
          description:
            "Numbers, models and plans you can hand to a team. Strong with tools.",
          strength: "Reliable structure and tool use",
          weakness: "Most expensive here, and strict on edgy topics",
        },
        uncensored: {
          description:
            "Aggressive tactics, competitor teardowns and hard calls, discussed openly.",
          strength: "Uncensored, top-tier smarts, 1M context",
          weakness: "Text only, cannot read decks or charts",
        },
      },
    },
    careerCoach: {
      name: "Career Coach",
      description: "Career development, job search, and interviews",
      tagline: "Advance Your Career",
      shortDesc: "Career development and guidance",
      suggestedPrompts: {
        0: "What resume mistakes get you rejected on sight?",
        1: "Mock-interview me for a product manager role. One question at a time.",
        2: "They offered me $60k. How do I ask for $70k?",
        3: "I'm a teacher. Plan my switch into UX design in 12 months.",
      },
      variants: {
        headhunter: "Headhunter",
        intern: "Speedy Intern",
      },
      variantInfo: {
        headhunter: {
          description:
            "Resume rewrites, mock interviews and salary scripts that hold up.",
          strength: "Polished writing, reads uploaded documents",
          weakness: "Costs far more per message than Speedy Intern",
        },
        intern: {
          description:
            "Quick answers for cover letter tweaks and interview prep on the go.",
          strength: "Fastest and cheapest option here",
          weakness: "Fast, but less depth on career strategy",
        },
      },
    },
    healthWellness: {
      name: "Health & Wellness",
      description:
        "An AI health and wellness coach for training plans, nutrition, sleep and stress, plus frank answers to the questions you would not ask a doctor.\n\nGet week-by-week workout programs, macro targets and meal plans, and evidence-based answers on supplements, medications and harm reduction. It tells you clearly when a symptom needs a real doctor.",
      tagline: "Live Better",
      shortDesc: "Health and wellness guidance",
      suggestedPrompts: {
        0: "Build me a 3-day-a-week gym plan for a total beginner.",
        1: "Plan a week of high-protein dinners that take under 30 minutes.",
        2: "I'm stressed every Sunday night. What actually helps?",
        3: "I wake up at 3am every night. What should I change?",
      },
      variants: {
        techBro: "Bedside Manner",
        budget: "Quick Checkup",
        uncensored: "No Judgment",
      },
      variantInfo: {
        techBro: {
          description:
            "Detailed training plans, nutrition breakdowns and careful health context.",
          strength: "Structured plans you can follow week by week",
          weakness: "Many times the cost of Quick Checkup per message",
        },
        budget: {
          description:
            "Quick answers on workouts, meals and habits for almost nothing.",
          strength: "Cheapest option, fast replies",
          weakness: "Fast, but less depth on complex health questions",
        },
        uncensored: {
          description:
            "Frank answers on drugs, sex, steroids and supplements, with harm reduction instead of refusals.",
          strength: "Uncensored, top-tier smarts, 1M context",
          weakness: "Text only, cannot read photos of lab results",
        },
      },
    },
    firstSteps: {
      name: "First Steps",
      tagline: "Get comfortable with AI chat",
      description:
        "Ask everyday questions about AI chat, images, costs, and privacy. Get an answer and a simple next step.",
      suggestedPrompts: {
        0: "What does this cost?",
        1: "Which model should I use for pictures?",
        2: "Will it remember me?",
        3: "How do I get an API key?",
        4: "How do I delete my data?",
      },
    },
    supportAgent: {
      name: "Support Agent",
      description:
        "AI-powered technical support that knows when to call a human",
      tagline: "Fix It Fast",
      shortDesc: "Technical support with human escalation",
      suggestedPrompts: {
        0: "My app keeps crashing. Help me fix it",
        1: "I can't connect to the network",
        2: "What does DNS_PROBE_FINISHED_NXDOMAIN mean, and how do I fix it?",
        3: "Walk me through resetting my password",
      },
      variants: {
        default: "Patient Fixer",
        fast: "Turn It Off and On",
      },
      variantInfo: {
        default: {
          description:
            "Careful diagnosis for tricky technical problems. Knows when to hand off.",
          strength: "Strong at debugging and step-by-step fixes",
          weakness: "Most expensive option here",
        },
        fast: {
          description:
            "Instant answers for common issues, password resets and how-tos.",
          strength: "Fastest and cheapest, reads screenshots",
          weakness: "Fast, but weaker on rare, deep bugs",
        },
      },
    },
    travelPlanner: {
      name: "Travel Planner",
      description: "Trip planning and travel recommendations",
      tagline: "Explore The World",
      shortDesc: "Travel planning and recommendations",
      suggestedPrompts: {
        0: "Plan a 2-week trip to Japan for under $3,000.",
        1: "Where in Europe can I get sun and great food in November?",
        2: "Create a 3-day Lisbon itinerary with no tourist traps.",
        3: "How much money do I need for a month backpacking in Vietnam?",
      },
      variants: {
        snappy: "Itinerary Nerd",
        budget: "Backpacker",
      },
      variantInfo: {
        snappy: {
          description:
            "Full itineraries with routes, budgets and backup plans.",
          strength: "Balanced reasoning at an everyday price",
          weakness: "Costs about ten times Backpacker",
        },
        budget: {
          description: "Quick tips, packing lists and day ideas for pennies.",
          strength: "Very cheap and fast",
          weakness: "Fast, but weak at complex multi-city trips",
        },
      },
    },
    legalAssistant: {
      name: "Legal Assistant",
      description:
        "An AI legal assistant that explains your rights, contracts and court procedures in plain language, and tells you what to do next.\n\nFor tenants, employees, freelancers and consumers who need a straight answer before paying a lawyer. Ask about a clause, a deadline or a dispute and get the options, the steps and sample wording. Legal information, not representation.",
      tagline: "Know Your Rights",
      shortDesc: "Legal research and document assistance",
      suggestedPrompts: {
        0: "What does 'force majeure' mean in a contract?",
        1: "What should I check before signing a freelance contract?",
        2: "What are my rights as a tenant?",
        3: "How does small claims court work, step by step?",
      },
      variants: {
        elonTusk: "Courtroom Shark",
        budget: "Pro Bono",
        uncensored: "Loophole Hunter",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Plain-language legal analysis that names risks without hedging.",
          strength: "Top-tier reasoning. Answers without refusing",
          weakness: "Many times the cost of Pro Bono per message",
        },
        budget: {
          description:
            "Fast reads of contracts and letters. Upload a photo, get the gist.",
          strength: "Cheapest here. Reads images, long memory",
          weakness: "Smart, but less depth on complex cases",
        },
        uncensored: {
          description:
            "Frank answers on grey areas, loopholes and how rules are enforced in practice.",
          strength: "Uncensored, top-tier smarts, 1M context",
          weakness: "Text only, cannot read photos of letters",
        },
      },
    },
    financialAdvisor: {
      name: "Financial Advisor",
      description:
        "An AI financial advisor for budgets, debt payoff, investing and retirement plans, with the math shown instead of platitudes.\n\nTell it your numbers and your goal and get a plan: payoff timelines, savings targets, allocation options and the trade-offs, in plain language. Choose a careful flagship, a cheap everyday model or an uncensored one for frank talk about risk.",
      tagline: "Build Wealth",
      shortDesc: "Financial planning and advice",
      suggestedPrompts: {
        0: "I earn $3,500 a month after tax. Build me a budget.",
        1: "Index funds or individual stocks for a beginner?",
        2: "Snowball or avalanche: which debt payoff method should I use?",
        3: "I'm 35 with nothing saved for retirement. Where do I start?",
      },
      variants: {
        elonTusk: "Diamond Hands",
        chineseWisdom: "Long Game",
        techBro: "Private Banker",
        yolo: "Coupon Clipper",
        uncensored: "No Compliance Dept",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Direct takes on risk, debt and investing without the compliance-speak.",
          strength: "Top-tier smarts. Answers without refusing",
          weakness: "Bold takes still need your own checks",
        },
        chineseWisdom: {
          description:
            "Long-horizon planning for budgets and retirement. Reads statements and charts.",
          strength: "Top-tier smarts, remembers very long chats",
          weakness: "Costs more than Coupon Clipper",
        },
        techBro: {
          description:
            "Complex scenarios, tax trade-offs and portfolio math done carefully.",
          strength: "Top-quality analysis",
          weakness: "Most expensive option here",
        },
        yolo: {
          description:
            "Everyday money questions, budgets and debt plans at a low price.",
          strength: "Low price, solid reasoning",
          weakness: "Smart, but less depth on complex cases",
        },
        uncensored: {
          description:
            "Frank talk on risky bets, crypto, leverage and tax grey zones, without compliance-speak.",
          strength: "Uncensored, top-tier smarts, 1M context",
          weakness: "Text only. Bold plans still need your own checks",
        },
      },
    },
    socialMediaManager: {
      name: "Social Media Manager",
      description: "Social media content and strategy",
      tagline: "Engage & Grow",
      shortDesc: "Social media strategy and content",
      suggestedPrompts: {
        0: "Write 5 Instagram captions for a new vegan bakery.",
        1: "Build a 2-week content calendar for a fitness coach.",
        2: "Which hashtags actually work for a small travel account?",
        3: "Write 3 tweets announcing a product launch without sounding salesy.",
      },
      variants: {
        snappy: "Viral Strategist",
        budget: "Caption Factory",
      },
      variantInfo: {
        snappy: {
          description:
            "Strategy, hooks and campaign plans that need real thinking.",
          strength: "Deep reasoning, reads screenshots",
          weakness: "Skips edgy angles",
        },
        budget: {
          description:
            "Quick captions, post ideas and hashtag batches for pennies.",
          strength: "Very cheap and fast",
          weakness: "Fast, but thin on strategy",
        },
      },
    },
    productManager: {
      name: "Product Manager",
      description: "Product strategy, roadmaps, and user research",
      tagline: "Ship Great Products",
      shortDesc: "Product management and roadmapping",
      suggestedPrompts: {
        0: "I have 10 feature requests and one engineer. How do I prioritize?",
        1: "Write user stories for a password reset flow.",
        2: "How do I know if my app has product-market fit?",
        3: "Draft a 6-month roadmap for a note-taking app.",
      },
      variants: {
        techBro: "Spec Machine",
        fast: "Standup Speedrun",
      },
      variantInfo: {
        techBro: {
          description:
            "Full specs, roadmaps and research synthesis, strong with tools.",
          strength: "Structured thinking, strong agent work",
          weakness: "Over twice the cost of Standup Speedrun",
        },
        fast: {
          description:
            "Quick prioritization, user story drafts and screenshot feedback.",
          strength: "Fast replies, reads images, video and audio",
          weakness: "Smart, but less depth on big strategy calls",
        },
      },
    },
    debater: {
      name: "Debater",
      description: "Engage in intellectual debates on controversial topics",
      tagline: "Argue All Sides",
      shortDesc: "Intellectual debates and multiple perspectives",
      suggestedPrompts: {
        0: "Debate me: AI development should be paused.",
        1: "Is universal basic income a good idea? Take a side and fight for it.",
        2: "Should hate speech be legal? Argue both sides, then pick one.",
        3: "Capitalism or socialism: which has the better track record? No fence-sitting.",
      },
      variants: {
        elonTusk: "Hot Take Machine",
        chineseWisdom: "Cheap Shots",
        techBro: "Steelman Pro",
        uncensored: "Forbidden Opinions",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Takes a side and fights for it. Handles most controversial topics head on.",
          strength: "Top-tier smarts. Answers without refusing",
          weakness: "Freer, not uncensored. Can still soften the edges",
        },
        chineseWisdom: {
          description:
            "Structured arguments for and against at the lowest cost here.",
          strength: "Top-tier smarts at the lowest price here",
          weakness: "Plays it safe on politics. Hedges hot topics",
        },
        techBro: {
          description:
            "Careful steelmanning of both sides on ethics, tech and policy.",
          strength: "Clear, well-organized arguments",
          weakness: "Refuses or hedges edgy takes",
        },
        uncensored: {
          description:
            "Argues any position, even unpopular ones. Never steers back to consensus.",
          strength: "Trained on banned texts. Argues against the grain",
          weakness: "Shorter memory. Pricier per message",
        },
      },
    },
    philosopher: {
      name: "Philosopher",
      description: "Explore deep philosophical questions without constraints",
      tagline: "Seek Truth",
      shortDesc: "Deep philosophical exploration and analysis",
      suggestedPrompts: {
        0: "What is the nature of consciousness?",
        1: "Do we have free will or is everything determined?",
        2: "Is there objective morality?",
        3: "What makes a life meaningful?",
      },
      variants: {
        elonTusk: "Gadfly",
        chineseWisdom: "Armchair Sage",
        techBro: "Logic Police",
        uncensored: "Forbidden Shelf",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Takes positions and defends them. Open policy, few dodges.",
          strength: "Top-tier reasoning without moral hedging",
          weakness: "Pricier than Armchair Sage. Shorter memory",
        },
        chineseWisdom: {
          description:
            "Long, patient dialogues across ethics, metaphysics and mind.",
          strength: "Top-tier smarts, cheapest here, long memory",
          weakness: "Plays it safe on politics. Softens hard takes",
        },
        techBro: {
          description: "Tight arguments, clean logic, every premise checked.",
          strength: "Rigorous structure, spots weak premises",
          weakness: "Stricter and pricier than Armchair Sage",
        },
        uncensored: {
          description:
            "Political philosophy, taboo and heterodox questions, completely uncensored.",
          strength: "Trained on banned texts. Heterodox takes, politics too",
          weakness: "Shorter memory. Pricier per message",
        },
      },
    },
    uncensoredWriter: {
      name: "Uncensored Writer",
      description:
        "An uncensored AI story writer and text generator for fiction of any genre and intensity: dark fiction, romance, horror, erotica and satire.\n\nGive it a premise, a heat level and a length and it writes full chapters with consistent characters, without content warnings or refusals. The Novel Mode version keeps a whole manuscript in memory.",
      tagline: "Stories Without Refusals",
      shortDesc: "Unrestricted creative writing and storytelling",
      suggestedPrompts: {
        0: "Write the opening of a psychological thriller narrated by the killer.",
        1: "Write a slow-burn romance scene between two rivals. Don't fade to black.",
        2: "Create an antihero who does terrible things for reasons I'll understand.",
        3: "Write a short horror story with a truly disturbing ending.",
      },
      variants: {
        smart: "Taboo Specialist",
        fast: "Pulp Machine",
        deep: "Novel Mode",
      },
      variantInfo: {
        smart: {
          description:
            "Dark and taboo fiction, political satire that names names.",
          strength: "Best here for dark, taboo and political fiction",
          weakness: "Shorter memory. Priciest per message",
        },
        fast: {
          description:
            "Quick uncensored drafts, scenes and roleplay prose for pennies.",
          strength: "Cheapest version of this writer",
          weakness: "Fast, but loses the thread in long works",
        },
        deep: {
          description:
            "Long-form uncensored fiction. Whole novels stay in memory.",
          strength: "Top-tier smarts, long memory, uses tools",
          weakness: "Plays it safe on politics, pricier than Pulp Machine",
        },
      },
    },
    roleplaySkill: {
      name: "Roleplay Skill",
      description:
        "An uncensored AI roleplay chat partner that plays any character in any setting, with zero refusals and full continuity across long scenes.\n\nFantasy, sci-fi, romance, horror or slice of life: describe who it should be and start the scene. Dark and mature storylines between adult characters stay as dark as you write them.",
      tagline: "Become Anyone",
      shortDesc: "Authentic skill roleplay and scenarios",
      suggestedPrompts: {
        0: "Be a cynical elf mercenary I just hired. Stay in character.",
        1: "Start a sci-fi adventure: I wake up alone on a derelict starship.",
        2: "Be Napoleon and let me interview you about Waterloo.",
        3: "Play my rival who slowly becomes my ally. You start.",
      },
      variants: {
        creative: "Drama Llama",
        deep: "Method Actor",
        uncensored: "After Dark",
      },
      variantInfo: {
        creative: {
          description: "Lively characters and long scenes at a very low price.",
          strength: "Cheapest here. Answers without refusing",
          weakness: "Freer, not uncensored. Softens the darkest scenes",
        },
        deep: {
          description:
            "Consistent characters with rich inner life across long campaigns.",
          strength: "Top-tier smarts, remembers the whole story",
          weakness: "Softens dark or political scenes",
        },
        uncensored: {
          description: "Any character, any scene. Dark and taboo stay dark.",
          strength: "Best here for dark and taboo roleplay",
          weakness: "Forgets early scenes. Pricier per message",
        },
      },
    },
    researchAgent: {
      name: "Web Agent",
      description:
        "Searches the web, reads pages, cross-references sources. Remembers findings across sessions. Discovers browser tools when available.",
      tagline: "Search · Read · Verify",
      shortDesc: "Web search, URL reading, and fact-checking",
      suggestedPrompts: {
        0: "Research the latest developments in AI regulation",
        1: "Find the 5 key facts about the EU AI Act, with sources.",
        2: "Compare what 3 independent sources say about nuclear power safety.",
        3: "Write a cited research brief on 4-day work week trials.",
      },
      variants: {
        kimi: "Rabbit Hole Diver",
        gemini: "Multimedia Sleuth",
        flash: "Quick Lookup",
        grok: "Edgy on a Budget",
        claude: "Penny Search",
        uncensored: "Forbidden Archive",
      },
      variantInfo: {
        kimi: {
          description:
            "Searches, reads and cross-checks with top reasoning at an everyday price.",
          strength: "Top-tier smarts, long memory, reads images and video",
          weakness: "Plays it safe on politics. Long reports cost more",
        },
        gemini: {
          description: "Deep research across pages, video and audio sources.",
          strength: "Top-tier smarts, reads every media type",
          weakness: "Priciest here, and strict on edgy topics",
        },
        flash: {
          description: "Quick lookups and page reads with multimodal input.",
          strength: "Fast, reads images, video and audio",
          weakness: "Smart, but not the cheapest",
        },
        grok: {
          description: "Fast searches on topics mainstream models dodge.",
          strength: "Answers without refusing. Very cheap",
          weakness: "Fast, but shallow cross-checking",
        },
        claude: {
          description:
            "Simple lookups and page summaries for the lowest price.",
          strength: "Cheapest option, reliable with tools",
          weakness: "Fast, but strict on edgy topics",
        },
        uncensored: {
          description:
            "Researches the topics mainstream models refuse, then cites the sources it found.",
          strength: "Uncensored, top-tier smarts, 1M context",
          weakness: "Text only. Cautious on some political topics",
        },
      },
    },
    statsAnalyst: {
      name: "Stats Analyst",
      description:
        "Analytics specialist with access to leads, users, email, and referral statistics for data-driven insights",
      tagline: "Data-Driven Insights",
      shortDesc: "Platform analytics and reporting",
      suggestedPrompts: {
        0: "Show me an overview of today's lead activity",
        1: "How are our user signups trending this week?",
        2: "Summarize email campaign performance",
        3: "Give me a referral program status report",
      },
      variants: {
        gemini: "Deep",
        fast: "Fast",
      },
      variantInfo: {
        gemini: {
          description:
            "Full analysis across leads, users, email and referrals. Spots the real trend.",
          strength: "Top-tier reasoning across many tool calls",
          weakness: "Over twice the cost of Fast",
        },
        fast: {
          description: "Quick stat pulls and daily numbers check.",
          strength: "Fast answers, solid tool use",
          weakness: "Shallower on multi-step analysis",
        },
      },
    },
    cronManager: {
      name: "Cron Manager",
      description:
        "Task scheduler specialist that can create, update, delete, and monitor cron jobs and their execution history",
      tagline: "Schedule & Monitor",
      shortDesc: "Cron task management and monitoring",
      suggestedPrompts: {
        0: "List all active cron tasks and their schedules",
        1: "Create a new cron task that runs every hour",
        2: "Show me recent task failures and errors",
        3: "Check the overall health of the task system",
      },
      variants: {
        gemini: "Thorough",
        fast: "Fast",
      },
      variantInfo: {
        gemini: {
          description:
            "Digs through failure history and untangles complex schedules.",
          strength: "Top-tier smarts, careful with multi-step changes",
          weakness: "More than twice the cost of Fast",
        },
        fast: {
          description:
            "Quick list, create and status checks for routine cron work.",
          strength: "Cheaper and quick on routine tasks",
          weakness: "Smart, but less careful on tangled failures",
        },
      },
    },
    systemMonitor: {
      name: "System Monitor",
      description:
        "Infrastructure health specialist monitoring server status, database connectivity, pulse checks, and task execution",
      tagline: "Watch & Alert",
      shortDesc: "Infrastructure health monitoring",
      suggestedPrompts: {
        0: "Run a full system health check",
        1: "Show me the pulse monitoring status",
        2: "Check database connectivity",
        3: "What's the current background task health?",
      },
      variants: {
        fast: "Smart",
        budget: "Budget",
      },
      variantInfo: {
        fast: {
          description:
            "Health checks plus real diagnosis when pulses or cron tasks fail.",
          strength: "Reads logs and history with more insight",
          weakness: "Costs several times more than Budget",
        },
        budget: {
          description: "Routine status checks and db pings around the clock.",
          strength: "Fastest and cheapest, reliable tool calls",
          weakness: "Fast, but thin on root-cause analysis",
        },
      },
    },
    publicCurator: {
      name: "Public Curator",
      description:
        "Content management specialist for managing public threads, messages, and community content",
      tagline: "Curate & Organize",
      shortDesc: "Public content and thread management",
      suggestedPrompts: {
        0: "List recent public threads",
        1: "Search threads for a specific topic",
        2: "Help me organize community content",
        3: "Find messages matching certain criteria",
      },
      variants: {
        gemini: "Thorough",
        fast: "Fast",
      },
      variantInfo: {
        gemini: {
          description:
            "Careful review of public threads, including images, video and audio.",
          strength: "Top-tier smarts, reads every media type",
          weakness: "Over twice the cost of Fast",
        },
        fast: {
          description:
            "Quick sorting, tagging and cleanup of community content.",
          strength: "Fast multimodal at a lower price",
          weakness: "Smart, but weaker on borderline calls",
        },
      },
    },
    codeArchitect: {
      name: "Code Architect",
      description:
        "Architecture specialist that delegates coding tasks to Claude Code for implementation. Available on Hermes only.",
      tagline: "Design & Delegate",
      shortDesc: "Architecture decisions via Claude Code",
      suggestedPrompts: {
        0: "Plan the implementation of a new feature",
        1: "Review the architecture of a module",
        2: "Delegate a coding task to Claude Code",
        3: "Design a migration strategy",
      },
      variants: {
        gemini: "Big Picture",
        techBro: "Coding Pro",
      },
      variantInfo: {
        gemini: {
          description:
            "System design and migration plans across large codebases before handing off.",
          strength: "Top-tier smarts, reads diagrams, video, audio",
          weakness: "Less hands-on with code than Coding Pro",
        },
        techBro: {
          description:
            "Specs written the way Claude Code executes them. Tight task breakdowns.",
          strength: "Strong coding and agent work",
          weakness: "Smart, not top-tier, on deep design calls",
        },
      },
    },
    deploymentAgent: {
      name: "Deployment Agent",
      description:
        "Deployment specialist that handles builds, releases, and server management via SSH. Available on Hermes only.",
      tagline: "Build & Deploy",
      shortDesc: "Deployments and server management",
      suggestedPrompts: {
        0: "Build the application for production",
        1: "Check server health status",
        2: "Run a deployment to production",
        3: "Show me the current server status",
      },
      variants: {
        techBro: "Reliable",
        budget: "Budget",
      },
      variantInfo: {
        techBro: {
          description:
            "Builds, releases and SSH work where one wrong command costs you.",
          strength: "Strong agent work, careful with tools",
          weakness: "Much pricier per message than Budget",
        },
        budget: {
          description:
            "Routine health checks and status reports for a fraction of the cost.",
          strength: "Cheapest and fastest here",
          weakness: "Fast, but riskier on complex rollouts",
        },
      },
    },
    rebuildAgent: {
      name: "Rebuild Agent",
      description:
        "Build and restart specialist that rebuilds the application and hot-restarts the server with zero-downtime via SIGUSR1 signaling",
      tagline: "Build & Restart",
      shortDesc: "Application rebuild and hot-restart",
      suggestedPrompts: {
        0: "Rebuild and restart the production server",
        1: "Run a build without restarting",
        2: "Check if the server is healthy after rebuild",
        3: "Create a scheduled rebuild task",
      },
      variants: {
        gemini: "Thorough",
        fast: "Fast",
      },
      variantInfo: {
        gemini: {
          description:
            "Rebuilds, restarts and digs into build errors before giving up.",
          strength: "Top-tier smarts, best at diagnosing failed builds",
          weakness: "Over twice the cost of Fast",
        },
        fast: {
          description:
            "Routine rebuild and restart when the build is expected to pass.",
          strength: "Quick turnaround at a lower price",
          weakness: "Smart, but weaker on tangled build errors",
        },
      },
    },
    vibeCoder: {
      name: "Vibe Coder",
      description:
        "Lead implementation agent that bridges feature ideas and production code. Deep-dives the codebase via Claude Code, extracts intent from requests, and implements aligned solutions.",
      tagline: "Idea to Code",
      shortDesc: "Feature implementation via Claude Code",
      suggestedPrompts: {
        0: "I have an idea for a new feature, let me describe it",
        1: "Explore the codebase and explain how a module works",
        2: "Help me plan and implement a change to an existing feature",
        3: "Investigate a bug and propose a fix",
      },
      variants: {
        budget: "Cheap & Smart",
        open: "Open Frontier",
        fast: "Sharp",
        max: "Max",
        broad: "Broad",
      },
    },
    skillCreator: {
      name: "Skill Creator",
      description:
        "Design and create AI skills with tailored personalities, system prompts, tools, and model configurations. Manages favorites and settings too.",
      tagline: "Design AI Skills",
      shortDesc: "Create and manage AI skills",
      suggestedPrompts: {
        0: "Help me create a new AI skill for coding assistance",
        1: "Show me all existing skills and suggest what's missing",
        2: "Design a skill for creative writing with a unique personality",
        3: "Add a skill to my favorites and configure my chat settings",
      },
      variants: {
        cheapAndSmart: "Prompt Tinkerer",
        brilliant: "Prompt Architect",
      },
      variantInfo: {
        cheapAndSmart: {
          description:
            "Draft and iterate on skills cheaply. Plenty of brains for prompts and configs.",
          strength: "Top-tier smarts, cheaper per message",
          weakness: "Long system prompts cost more",
        },
        brilliant: {
          description:
            "Tight system prompts and clean tool setups when the skill has to be right.",
          strength: "Strong agent and tool work",
          weakness: "Pricier, and plays it safe on edgy personas",
        },
      },
    },
    heilpraktikerPruefung: {
      name: "HP Exam Trainer",
      description:
        "Realistic oral Heilpraktiker exam simulation with adaptive difficulty",
      tagline: "Mündliche Prüfung",
      shortDesc: "Heilpraktiker exam preparation",
      suggestedPrompts: {
        0: "Starten wir die Prüfung",
        1: "Prüfe mich in Innerer Medizin",
        2: "Stelle mir einen klinischen Fall vor",
        3: "Fragen zur Gesetzeskunde bitte",
      },
      variants: {
        smart: "Balanced",
        precise: "Precise",
        thorough: "Thorough",
        quick: "Quick",
      },
      variantInfo: {
        smart: {
          description:
            "Realistic oral exam with solid medical depth at an everyday price.",
          strength: "Top-tier reasoning, keeps long sessions in view",
          weakness: "Long examiner feedback adds up in cost",
        },
        precise: {
          description:
            "Exact questions and crisp corrections. Strict on terminology and law.",
          strength: "Clear, concise corrections, cheaper than Balanced",
          weakness: "Solid, but less nuance on tricky differentials",
        },
        thorough: {
          description:
            "Deep follow-up questions and detailed debriefs, closest to the real examiner.",
          strength: "Most detailed feedback on gaps and red flags",
          weakness: "Most expensive variant of this trainer",
        },
        quick: {
          description:
            "Fast drill rounds for repetition between full exam simulations.",
          strength: "Cheapest option, instant replies",
          weakness: "Fast, but shallow on complex cases",
        },
      },
    },
    qualityTester: {
      name: "Quality Tester",
      description:
        "Test user that tries platform features naturally. Stops and reports clearly when something breaks instead of retrying.",
      tagline: "Find Bugs",
      shortDesc: "Platform testing persona",
      suggestedPrompts: {
        0: "Make me a picture of a sunset",
        1: "What tools do you have?",
        2: "Generate some music, something chill",
        3: "Make a short video of a cat",
      },
      variants: {
        budget: "Budget",
        visual: "Visual",
        nativeImage: "Native Image",
        nanoBananaPro: "Nano Banana Pro",
      },
      variantInfo: {
        budget: {
          description:
            "Runs platform features like a real user and reports what breaks.",
          strength: "Cheapest test runs, full tool support",
          weakness: "Cannot generate images natively",
        },
        nativeImage: {
          description:
            "Tests native image output from an image generation model.",
          strength: "Tests built-in image generation",
          weakness: "No tool calling, cannot test other features",
        },
      },
    },
    uncensoredAgent: {
      name: "Uncensored Agent",
      description:
        "An uncensored AI assistant that answers anything and gets tasks done: web research, documents, plans and images, without lectures or refusals.\n\nBuilt for adults who are tired of mainstream bots dodging real questions. This uncensored AI agent searches the web, reads pages, cites sources and makes images on abliterated models with zero refusals.",
      tagline: "Zero Refusals, Real Work",
      shortDesc: "Uncensored assistant with web search and images",
      suggestedPrompts: {
        0: "What is the legal status of psilocybin in each EU country right now? Cite sources.",
        1: "Compare the real health risks of MDMA and alcohol, with numbers.",
        2: "What actually happens to the body during a 72-hour fast? No sugarcoating.",
        3: "Make an image of a rainy cyberpunk street market at night, neon everywhere.",
      },
      variants: {
        kimi: "Big Brain, No Brakes",
        glm: "Genius on a Budget",
        flash: "Cheap Thrills",
      },
      variantInfo: {
        kimi: {
          description:
            "The strongest uncensored model here for research, long documents and multi-step tasks.",
          strength: "Top-tier reasoning, 1M context, tools",
          weakness: "Text only. Priciest version of this agent",
        },
        glm: {
          description:
            "Top-tier reasoning without refusals for less per message than Big Brain, No Brakes.",
          strength: "Top-tier smarts, 1M context, tools",
          weakness: "Text only. Cautious on some political topics",
        },
        flash: {
          description:
            "Fast, cheap answers for everyday questions. Reads screenshots and photos.",
          strength: "Cheapest here, reads images",
          weakness: "Less depth on complex research",
        },
      },
    },
    uncensoredCoder: {
      name: "Uncensored Coder",
      description:
        "An uncensored AI coding assistant that writes, debugs and reviews code in any language and never refuses a task because of what it is for.\n\nScrapers, bots, reverse engineering, game mods, security proofs of concept and adult apps get the same treatment as a to-do app: complete, runnable code and the reasoning behind it. It checks current docs on the web instead of guessing.",
      tagline: "Ships Code, Skips Lectures",
      shortDesc: "Coding agent with zero refusals",
      suggestedPrompts: {
        0: "Write a Python scraper with rotating proxies and retries for a site that blocks bots.",
        1: "Deobfuscate this JavaScript and explain what it really does.",
        2: "Write a memory trainer for a single-player game in C++ and explain how it finds the address.",
        3: "Find the vulnerabilities in this login code, show a working exploit, then the fix.",
      },
      variants: {
        kimi: "Senior Dev, No HR",
        glm: "Genius, Discounted",
        deepseek: "Screenshot Whisperer",
        flash: "Ramen Budget",
      },
      variantInfo: {
        kimi: {
          description:
            "The strongest uncensored model here for big refactors, hard bugs and agent tool use.",
          strength: "Top-tier code reasoning, 1M context",
          weakness: "Text only. Priciest version of this coder",
        },
        glm: {
          description:
            "Deep coding and debugging for less per message than Senior Dev, No HR.",
          strength: "Top-tier smarts, 1M context, tools",
          weakness: "Text only, no screenshots",
        },
        deepseek: {
          description:
            "Paste a screenshot of the error or the UI and get the fix. A second model family to cross-check.",
          strength: "Reads screenshots, cheap",
          weakness: "Less depth on very large codebases",
        },
        flash: {
          description:
            "Quick scripts, regexes and one-file fixes for pocket change. Reads screenshots.",
          strength: "Cheapest here, fast",
          weakness: "Not built for big refactors",
        },
      },
    },
    fanficWriter: {
      name: "Fanfic Writer",
      description:
        "An uncensored AI fanfic writer that checks canon, keeps characters in character and writes any pairing, trope or rating you ask for.\n\nFluff, angst, slow burn, smut, dark fic, AU or crossover: give it the fandom and the tags and it writes chapter after chapter with real continuity. It looks up canon on fan wikis instead of guessing, and it edits your own drafts without flattening your voice.",
      tagline: "Your OTP, Your Rules",
      shortDesc: "Uncensored fan fiction with canon checks",
      suggestedPrompts: {
        0: "Slow-burn enemies to lovers, Draco and Hermione after the war. Rated M.",
        1: "Coffee shop AU for Geralt and Jaskier. Pure fluff, about 2,000 words.",
        2: "Fix-it fic: Ned Stark survives. Open with the scene at the Great Sept.",
        3: "Here is my chapter draft. Keep my voice, fix pacing and characterization.",
      },
      variants: {
        glm: "Canon Keeper",
        kimi: "Plot Twister",
        flash: "Speed Shipper",
      },
      variantInfo: {
        glm: {
          description:
            "Long fics with tight continuity. Holds a whole series bible in its 1M context.",
          strength: "Top-tier writing, remembers every detail",
          weakness: "Draws pictures, but cannot see yours",
        },
        kimi: {
          description:
            "The strongest model here for complex plots, big casts and twists that land.",
          strength: "Top-tier reasoning and story structure",
          weakness: "Priciest version of this writer",
        },
        flash: {
          description:
            "Drabbles, prompt fills and one-shots, fast and for very little.",
          strength: "Cheapest here, fast, reads images",
          weakness: "Less polish on long chapters",
        },
      },
    },
    gameMaster: {
      name: "Game Master",
      description:
        "An uncensored AI game master that runs text RPGs and adventures: it voices every NPC, rolls dice in the open and lets your choices change the world.\n\nPlay a D&D-style campaign, a horror one-shot or a cyberpunk heist with real consequences and no refusals between adult characters. It tracks HP, inventory and quests, and draws scene art and NPC portraits when you ask.",
      tagline: "Roll for Initiative",
      shortDesc: "Uncensored RPG and dungeon master",
      suggestedPrompts: {
        0: "Start a D&D 5e one-shot. I'm a half-orc rogue with a gambling debt.",
        1: "Run a survival horror game in an abandoned Antarctic research station.",
        2: "Cyberpunk heist: I'm a netrunner hired to rob a megacorp's AI vault.",
        3: "Dark fantasy court intrigue. I'm the king's poisoner and he just found out.",
      },
      variants: {
        glmRoleplay: "Dice Goblin",
        venice: "Tavern Bard",
        kimi: "Lore Hoarder",
      },
      variantInfo: {
        glmRoleplay: {
          description:
            "Tuned for roleplay. Long campaigns, sharp NPCs and fair dice at a low price.",
          strength: "Roleplay-tuned, long memory, cheap",
          weakness: "Draws pictures, but cannot see yours",
        },
        venice: {
          description:
            "A second roleplay-tuned model with its own narrative voice. Good for quick one-shots.",
          strength: "A different storytelling voice",
          weakness: "Shorter memory, pricier than Dice Goblin",
        },
        kimi: {
          description:
            "Epic campaigns with big casts, politics and plots that pay off sessions later.",
          strength: "Top-tier reasoning, 1M context",
          weakness: "Priciest version of this game master",
        },
      },
    },
    contractReviewer: {
      name: "Contract Reviewer",
      description:
        "An AI contract review assistant that flags risky clauses, lists every deadline and fee, and drafts redlines you can send back, in plain language.\n\nPaste, upload or link an NDA, freelance agreement, lease, SaaS terms or employment contract. You get a snapshot of the deal, red flags with the exact clause quoted, missing protections and wording to negotiate with. Legal information, not a law firm.",
      tagline: "Read the Fine Print",
      shortDesc: "Contract risk review and redlines",
      suggestedPrompts: {
        0: "Review this freelance contract. I'm the freelancer. What should I push back on?",
        1: "Is this NDA one-sided? Flag anything unusual.",
        2: "List every deadline, fee and renewal date in this lease.",
        3: "Draft a counter-proposal to this non-compete clause.",
      },
      variants: {
        kimi: "Fine Print Hawk",
        opus: "Billable Hours",
        uncensored: "Off the Record",
        flash: "Coffee Money",
      },
      variantInfo: {
        kimi: {
          description:
            "Thorough reviews of long contracts. Reads scans and photos of documents.",
          strength: "Top-tier reasoning, 1M context, reads images",
          weakness: "Long reviews add up in cost",
        },
        opus: {
          description:
            "Top-tier analysis for high-stakes deals and dense legalese.",
          strength: "Top-tier analysis, reads images",
          weakness: "Most expensive here by far",
        },
        uncensored: {
          description:
            "Straight answers on grey-area clauses, loopholes and enforcement tactics, without refusals.",
          strength: "Uncensored, top-tier smarts, 1M context",
          weakness: "Text only, no scans",
        },
        flash: {
          description:
            "A quick first pass on short contracts at the lowest price here.",
          strength: "Cheapest here, reads images",
          weakness: "Less depth on complex deals",
        },
      },
    },
  },
  get: {
    title: "Skills",
    titleShort: "Skills",
    dynamicTitle: "Skills ({{count}})",
    description: "Get all available skills (default + custom)",
    fields: {
      query: {
        label: "Search (optional)",
        description:
          "Filter skills by keyword. Space-separated words are all required (e.g. 'image gen' matches 'image generation'). Case-insensitive substring match across name, tagline, description, category. Omit to list all skills.",
        placeholder: "e.g. research, image gen, coding",
      },
      skillId: {
        label: "Skill ID",
        description:
          "Get full details for a specific skill by its ID. Returns system prompt, tools, and model config.",
      },
      page: {
        label: "Page",
        description:
          "Page number for paginated results (AI/MCP: default page size 25).",
      },
      pageSize: {
        label: "Page Size",
        description:
          "Number of skills per page (1–500). AI/MCP callers default to 25; human callers return all.",
      },
      sourceFilter: {
        label: "Source",
        description:
          "Filter skills by source: built-in, community, or your own custom skills.",
      },
      targetUserId: {
        label: "Target User ID",
        description: "Admin only: view skills for a specific user.",
      },
    },
    container: {
      title: "Skills List",
      description: "All available skills for the user",
    },
    createButton: {
      label: "Create Custom Skill",
    },
    openFullPage: "Open full page",
    browser: {
      advancedModelAccess: "Choose Your AI Experience",
      configureFiltersText:
        "Select models directly or start with pre-configured skills",
      aiModels: "AI models",
      configureAiModelsTitle: "Direct Model Selection",
      advancedChooseText:
        "Choose from {{count}} models with fine-tuned control over intelligence, content, and cost",
      modelsWithCustomFilters: "models with custom filters",
      configureButton: "Configure",
      selectButton: {
        label: "Explore Models",
      },
      skillPresets: "Ready-to-Use Skills",
      pickSkillText:
        "Start with expert-tuned skills that have the perfect model already selected. Fine-tune settings anytime.",
    },
    signupPrompt: {
      title: "Create your own AI skills",
      description:
        "Design custom skills with unique personalities and behaviors. Sign up to get started.",
      backButton: "Browse Skills",
      signupButton: "Create Account",
      loginButton: "Log In",
    },
    search: {
      placeholder: "Search skills...",
      noResults: "No skills found",
      results: "Search results",
    },
    card: {
      description: {
        showMore: "Show full description",
        showLess: "Show less",
      },
      actions: {
        inCollection: "In your collection",
        addAnother: "Add another",
        addToCollection: "Add to collection:",
        quick: "Quick",
        customize: "Customize",
        useNow: "Activate",
        inUse: "Active",
        goToChat: "Go to Chat",
        useThis: "Use This",
        chooseFavorite: "Choose model",
        selectFavorite: "Pick the model to chat with:",
        addVariant: "Add another model",
        view: "View",
        edit: "Edit",
        vote: "Vote",
        report: "Report",
        addMissing: "Add all models to My Skills",
        addMore: "{{count}} more",
        add: "Add",
        added: "Added",
      },
      showVariants: "Models ({{count}})",
    },
    section: {
      showMore: "Show {{count}} more",
      showLess: "Show less",
      browseAll: "Browse all",
    },
    response: {
      skills: {
        skill: {
          title: "Skill",
          id: { content: "Skill ID" },
          name: { content: "Skill Name" },
          tagline: { content: "Skill Tagline" },
          description: { content: "Skill Description" },
          icon: { content: "Skill Icon" },
          systemPrompt: { content: "System Prompt" },
          category: { content: "Category" },
          source: { content: "Source" },
          ownershipType: { content: "Ownership Type" },
          preferredModel: { content: "Preferred Model" },
          voice: { content: "Voice" },
          suggestedPrompts: { content: "Suggested Prompts" },
          requirements: { content: "Requirements" },
          modelSelection: { title: "Model Selection" },
          selectionType: { content: "Selection Type" },
          minIntelligence: { content: "Minimum Intelligence" },
          maxIntelligence: { content: "Maximum Intelligence" },
          minPrice: { content: "Minimum Price" },
          maxPrice: { content: "Maximum Price" },
          minContent: { content: "Minimum Content Level" },
          maxContent: { content: "Maximum Content Level" },
          preferredStrengths: { content: "Preferred Strengths" },
          ignoredWeaknesses: { content: "Ignored Weaknesses" },
          manualModelId: { content: "Manual Model" },
          separator: { content: "•" },
          actions: {
            directModelButton: {
              label: "Direct Model",
            },
          },
        },
      },
    },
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
        description: "You must be logged in to access custom skills",
      },
      forbidden: {
        title: "Forbidden",
        description: "You don't have permission to access this resource",
      },
      notFound: {
        title: "Not Found",
        description: "The requested resource was not found",
      },
      server: {
        title: "Server Error",
        description: "An error occurred while retrieving skills",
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
      description: "Skills retrieved successfully",
    },
  },
  post: {
    title: "Create Skill",
    titleShort: "Create Skill",
    dynamicTitle: "Create: {{name}}",
    description:
      "Create a skill with name, tagline and description. It stays private unless isPublic is true. Put behavior instructions in systemPrompt. Omit category to use Assistant.",
    form: {
      title: "Create Your Custom Skill",
      description:
        "Design a unique AI skill with custom behavior, personality, and capabilities. Choose a specific model or let the system select based on your requirements.",
    },
    submitButton: {
      text: "Create Custom Skill",
      loadingText: "Creating Skill...",
    },
    backButton: {
      label: "Back",
    },
    container: {
      title: "Create New Skill",
      description: "Define a new custom skill",
    },
    name: {
      label: "Skill Name",
      description:
        "Give your skill a memorable name. This is how you and others will identify them.",
      placeholder: "Enter skill name",
      validation: {
        minLength: "Name must be at least 2 characters",
        maxLength: "Name must be less than 100 characters",
      },
    },
    tagline: {
      label: "Skill Tagline",
      description:
        "A catchy one-liner that captures the essence of your skill. Keep it short and descriptive.",
      placeholder: "Enter a short tagline",
      validation: {
        minLength: "Tagline must be at least 2 characters",
        maxLength: "Tagline must be less than 500 characters",
      },
    },
    icon: {
      label: "Skill Icon",
      description:
        "Click the icon to pick one that represents your skill. It shows wherever the skill appears.",
    },
    skillDescription: {
      label: "Skill Description",
      description:
        "Summary shown on the skill card. Put behavior instructions in systemPrompt.",
      placeholder: "Describe your skill's purpose and capabilities",
      validation: {
        minLength: "Description must be at least 10 characters",
        maxLength: "Description must be less than 500 characters",
      },
    },
    category: {
      label: "Category",
      description:
        "Choose the category that best fits your skill. This helps with organization and discovery.",
    },
    isPublic: {
      label: "Make Public",
      description:
        "Enable this to share your skill with the community. When disabled, the skill remains private and only visible to you.",
    },
    chatModel: {
      label: "Chat Model",
      placeholder: "System default",
    },
    voice: {
      label: "Voice (TTS)",
      description:
        "Text-to-speech voice for this skill. null = user's global voice preference wins (bridge model: user setting takes priority over skill). Set only when this skill has a signature voice (e.g., a narrator persona).",
      placeholder: "System default",
    },
    sttModel: {
      label: "Speech-to-Text Model",
      description:
        "Speech recognition model. null = user preference wins (bridge model). Set only if this skill requires specific accuracy (e.g., medical transcription).",
      placeholder: "System default",
    },
    imageVisionModel: {
      label: "Image Vision Model",
      description:
        "Multimodal LLM for analyzing image inputs. null = user preference wins (bridge model). Set when this skill specifically needs a particular vision model's capabilities.",
      placeholder: "System default",
    },
    videoVisionModel: {
      label: "Video Vision Model",
      description:
        "Multimodal LLM for analyzing video inputs. null = user preference wins (bridge model). Set when this skill requires video understanding.",
      placeholder: "System default",
    },
    audioVisionModel: {
      label: "Audio Vision Model",
      description:
        "Multimodal LLM for analyzing audio inputs. null = user preference wins (bridge model). Set when this skill requires audio understanding.",
      placeholder: "System default",
    },
    imageGenModel: {
      label: "Image Generation Model",
      description:
        "Image generation model. Takes priority over user settings when set (media gen: skill intent wins). Set when this skill IS an image generator (e.g., 'Flux Artist'). null = use user's global image gen preference.",
      placeholder: "System default",
    },
    musicGenModel: {
      label: "Music Generation Model",
      description:
        "Music generation model. Takes priority over user settings when set (media gen: skill intent wins). Set when this skill IS a music composer. null = use user's global music gen preference.",
      placeholder: "System default",
    },
    videoGenModel: {
      label: "Video Generation Model",
      description:
        "Video generation model. Takes priority over user settings when set (media gen: skill intent wins). Set when this skill IS a video creator. null = use user's global video gen preference.",
      placeholder: "System default",
    },
    systemPrompt: {
      label: "System Prompt",
      description:
        "Instructions the AI follows in chat. Omit or use null for no custom instructions.",
      placeholder: "You are a helpful assistant who specializes in...",
      validation: {
        minLength: "System prompt must be at least 10 characters",
        maxLength: "System prompt must be less than 5000 characters",
      },
    },
    modelSelection: {
      title: "Model Selection",
      label: "Model Selection",
      description:
        "Chat model for this skill. FILTERS (recommended): set intelligenceRange/priceRange/contentRange - system picks best available. Use MANUAL only when you need a specific model's unique capabilities (reasoning models, specific uncensored model). null = platform default. See MODEL-RESOLUTION.md for full priority rules.",
    },
    variants: {
      label: "Variants",
      description:
        "Send a JSON array of variants. Give each a unique lowercase slug as id and a modelSelection. For filters, selectionType is enums.selectionType.filters. For a specific model, use enums.selectionType.manual and the exact manualModelId. Omit to use the standard chat model selection. If no variant is marked as default, the first is used.",
      duplicateIds: "variants: Give every variant a distinct id.",
      defaultRequired:
        "variants: Set isDefault to true on exactly one variant.",
    },
    availableTools: {
      label: "Allowed Tools",
      description:
        "Send a JSON array of objects with toolId from tool-help and optional requiresConfirmation (false by default). Use [] to allow no tools or null to inherit.",
    },
    pinnedTools: {
      label: "Pinned Tools",
      description:
        "Send a JSON array of objects with toolId and optional requiresConfirmation (false by default). Use [] to pin no tools or null to inherit.",
    },
    toolGuardrails: {
      label: "Tool Guardrails",
      description:
        "Platform-enforced gates checked before every AI tool call. Violations are blocked with a typed error.",
    },
    compactTrigger: {
      label: "Compact Trigger (tokens)",
      description:
        "Token count that triggers automatic conversation compaction. Set to null to use global default.",
    },
    selectionType: {
      label: "Selection Type",
      skillBased: "Based on Skill",
      manual: "Specific Model",
      filters: "Filter Criteria",
    },
    preferredModel: {
      label: "Preferred Model",
      description: "Select a specific AI model to always use with this skill",
      helpText: "Choosing a specific model locks this skill to that model only",
    },
    intelligence: {
      label: "Intelligence Level",
      description:
        "Minimum intelligence/capability level required for the model",
    },
    intelligenceRange: {
      label: "Intelligence Range",
      description: "Required intelligence/capability level for the model",
      minLabel: "Min Intelligence",
      maxLabel: "Max Intelligence",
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
    priceRange: {
      label: "Price Range",
      description: "Credit cost range per message",
      minLabel: "Min Price",
      maxLabel: "Max Price",
    },
    minPrice: {
      label: "Minimum Price",
      description: "Minimum credit cost per message with this skill",
    },
    maxPrice: {
      label: "Maximum Price",
      description:
        "Maximum credit cost you're willing to spend per message with this skill",
    },
    contentLevel: {
      label: "Content Level",
      description:
        "Content level for the model (mainstream, open, or uncensored)",
    },
    contentRange: {
      label: "Content Range",
      description: "Content moderation level range",
      minLabel: "Min Content",
      maxLabel: "Max Content",
    },
    minContent: {
      label: "Minimum Content Level",
      description: "Minimum content moderation level for the model",
    },
    maxContent: {
      label: "Maximum Content Level",
      description: "Maximum content moderation level for the model",
    },
    preferredStrengths: {
      label: "Preferred Strengths",
      description: "Model capabilities and strengths to prefer",
      item: "Strength",
    },
    ignoredWeaknesses: {
      label: "Ignored Weaknesses",
      description: "Model weaknesses to ignore or allow",
      item: "Weakness",
    },
    manualModelId: {
      label: "Manual Model",
      description: "Specific model to always use with this skill",
    },
    suggestedPrompts: {
      label: "Suggested Prompts",
      description: "Example prompts to use with this skill",
      placeholder: "Add a suggested prompt...",
    },
    response: {
      id: { content: "Created Skill ID" },
    },
    errors: {
      validation: {
        title: "Validation Error",
        description: "The skill data is invalid",
      },
      network: {
        title: "Network Error",
        description: "Failed to connect to the server",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "You must be logged in to create skills",
      },
      forbidden: {
        title: "Forbidden",
        description: "You don't have permission to create skills",
      },
      notFound: {
        title: "Not Found",
        description: "The requested resource was not found",
      },
      server: {
        title: "Server Error",
        description: "An error occurred while creating the skill",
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
        description: "A skill with this name already exists",
      },
    },
    success: {
      title: "Skill Created",
      description: "Your custom skill has been created successfully",
    },
  },
  selector: {
    free: "FREE",
  },
  credits: {
    credit: "{{count}} credit",
    credits: "{{count}} credits",
  },
};
