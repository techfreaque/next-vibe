export const translations = {
  meta: {
    title: "uncensored.ai Alternatives (2026): Chat, Media & API",
    description:
      "Compare uncensored.ai alternatives: {{appName}} (UncensoredLM plus abliterated models, image and video tools, free credits), Venice, NanoGPT and LM Studio.",
    category: "Comparison",
    imageAlt: "uncensored.ai alternatives compared side by side",
    keywords:
      "uncensored.ai alternatives, uncensored.ai alternative, sites like uncensored.ai, UncensoredLM alternative, uncensored AI chat, uncensored AI API, {{appName}}",
  },
  hero: {
    backToBlog: "Back to Blog",
    category: "Comparison",
    readTime: "8 min read",
    title: "uncensored.ai alternatives: more models, media and API",
    subtitle:
      "{{count}} alternatives and {{appName}}, compared on what each platform's own pricing, API and privacy pages state.",
  },
  intro: {
    lead: "uncensored.ai gives you one blunt model (UncensoredLM) with a 32K context window and a flat Pro plan. If you also want abliterated reasoning models, image or video generation, or a standard multi-model API, you outgrow a single-model app quickly.",
    p2: "Here are the real alternatives, checked against their own pages. Competitor facts as of {{date}}, uncensored.ai re-checked on {{uaiDate}}. Full disclosure: we run UncensoredLM through uncensored.ai's API inside {{appName}}, alongside {{veniceModels}} Venice models and mainstream frontier models, so we state clearly where uncensored.ai wins too.",
  },
  uai: {
    title: "What uncensored.ai gives you",
    intro:
      "From uncensored.ai's own pages and app bundles, verified on {{uaiDate}}.",
    model:
      "Model: one model (uncensored-lm) with a 32,768-token context window. No model picker for abliterated or mainstream models.",
    price:
      "Price: free tier with a daily response cap (default 3 responses per day). Pro costs {{proPrice}} a month or {{annualPrice}} a year, advertised as locked for life.",
    api: "API: OpenAI-style request body on a Supabase function endpoint at {{apiPrice}} per request ($1 = 20 credits, $5 minimum top-up), billed separately from Pro.",
    media:
      "Media: voice mode and image or document analysis inside the app. No image or video generation published.",
    privacy:
      "Privacy: states user data is never sold, rented or traded, and AI requests carry your text only without your name or email. Full retention details were not reachable on {{uaiDate}} because the legal pages require client-side rendering.",
    why: "Why people look for an alternative: they want longer context windows, stronger coding or reasoning models, image and video generation, or one standard OpenAI and Anthropic API across many models.",
  },
  criteria: {
    title: "What to compare before you switch",
    intro: "Five concrete checks decide which platform fits.",
    models:
      "Models: one own-trained model, or abliterated weights and mainstream frontier models in the same workspace?",
    context:
      "Context: 32K tokens fits short chats, but novels, codebases and long roleplay need 128K to 1M context.",
    api: "API: per-request flat pricing vs per-token billing, and standard OpenAI or Anthropic SDK compatibility.",
    media:
      "Media: whether you also need uncensored image generation, video clips, voice or audio transcription.",
    privacy:
      "Privacy: browser-local incognito storage, published retention terms, or a local runner on your own GPU.",
  },
  table: {
    title: "All of them, side by side",
  },
  us: {
    title: "{{appName}}: {{modelCount}} chat models, including UncensoredLM",
    intro:
      "Keep UncensoredLM and add abliterated models, mainstream frontier models and media tools under one balance.",
    models:
      "The current catalog has {{totalModels}} models: {{modelCount}} for chat ({{uncensored}} uncensored, {{mainstream}} mainstream, {{open}} open) and {{mediaCount}} for image and video generation, music, speech synthesis and transcription. {{ownModel}} is trained on books and documents banned from the mainstream internet, resulting in a model with contrary political opinions.",
    switch:
      "Switch models mid-thread. Ask {{ownModel}}, then verify the code or facts with Claude, GPT, Gemini or an abliterated 1M-context model.",
    media:
      "Media built in: uncensored image generation, video clips, text-to-speech, music and audio transcription from the same credit balance.",
    price:
      "Price: {{guestCredits}} free credits a month with no account, {{freeCredits}} with a free account, {{maxCredits}} with the newsletter. Plans from {{subPrice}} a month.",
    api: "API: OpenAI Chat Completions, Responses and Anthropic Messages on one key, unlocked with any plan from {{apiSubPrice}} a month.",
    weak: "Where uncensored.ai wins: if you chat heavily with only UncensoredLM every day, its {{proPrice}} flat Pro plan and native mobile voice app can cost less than per-message credits.",
    versusLink: "{{appName}} vs uncensored.ai: full side-by-side breakdown",
    ownLink: "See {{ownModel}} specs and live price",
    hubLink: "Uncensored AI: every uncensored model, with context and price",
  },
  list: {
    title: "The {{count}} alternatives, one by one",
    intro:
      "Checked on each platform's own pages as of {{date}}. Models, filter rules, privacy wording and live pricing.",
    heading: "{{number}}. {{name}}: {{kind}}",
    models: "Models:",
    filter: "Filter:",
    privacy: "Privacy:",
    price: "Price:",
    priceValue: "Free tier: {{free}}. Paid: {{plans}}.",
    pro: "Best part:",
    con: "Catch:",
    forWho: "Pick it if:",
    versusLink: "{{appName}} vs {{name}}: full comparison",
    visit: "Visit {{name}}",
  },
  privacy: {
    title: "Privacy: hosted claims vs local control",
    intro: "Check where chat history is saved and where prompts are processed.",
    uai: "uncensored.ai strips account identifiers from model requests and uses E2EE between users, while its API requires an account and paid credits.",
    us: "On {{appName}}, incognito chats stay in your browser's local storage with no sign-up required. Clear browser storage and the thread is gone.",
    transit:
      "Any hosted service sends your prompt to the server running the model. Only a local runner like LM Studio or Ollama keeps every token on your machine.",
    callout:
      "Browser-local history keeps threads off a company database, but the upstream inference server still processes the prompt to generate a reply.",
  },
  faq: {
    title: "FAQ",
    best: {
      q: "What is the best uncensored.ai alternative?",
      a: "If you want UncensoredLM plus abliterated models, mainstream AI, image and video tools, and an OpenAI/Anthropic API in one place, {{appName}} is the closest upgrade. For browser-local privacy with its own fine-tunes, pick Venice. For pay-as-you-go tokens with crypto, pick NanoGPT. For full offline control, run LM Studio.",
    },
    sameModel: {
      q: "Can I still use UncensoredLM on another platform?",
      a: "Yes. {{appName}} routes {{ownModel}} directly alongside {{uncensored}} uncensored models and {{mainstream}} mainstream ones, so you can switch models inside the same conversation without keeping two subscriptions.",
    },
    free: {
      q: "Which uncensored.ai alternative has a better free tier?",
      a: "uncensored.ai defaults to 3 free responses a day. {{appName}} gives {{guestCredits}} free credits a month with no account, {{freeCredits}} with a free account and {{maxCredits}} with the newsletter. LM Studio is completely free on your own GPU.",
    },
    api: {
      q: "Which alternative has a better uncensored API?",
      a: "uncensored.ai bills {{apiPrice}} per request for one 32K model on a custom endpoint. {{appName}}, Venice, NanoGPT and OpenRouter expose standard OpenAI-compatible APIs across dozens of models, and {{appName}} also supports the Anthropic Messages format.",
    },
    media: {
      q: "Do any uncensored.ai alternatives generate images or video?",
      a: "Yes. {{appName}}, Venice and NanoGPT all include image, video and audio generation alongside uncensored chat, whereas uncensored.ai focuses on text chat and voice mode.",
    },
    private: {
      q: "Can I try an uncensored.ai alternative without creating an account?",
      a: "Yes. {{appName}} lets you start an incognito chat immediately with {{guestCredits}} free guest credits and browser-local history. LM Studio and Ollama run locally with no account at all.",
    },
    kindsLink: "Abliterated, fine-tuned or its own worldview: the three kinds",
    apiLink: "Uncensored AI API: OpenAI and Anthropic compatible",
  },
  cta: {
    title: "Keep UncensoredLM. Add Claude, GPT and abliterated models.",
    subtitle:
      "{{guestCredits}} free credits a month, no account needed. Try {{ownModel}}, abliterated models and frontier AI in one browser tab.",
    start: "Start an incognito chat",
    models: "See all uncensored models",
  },
};
