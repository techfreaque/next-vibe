export const translations = {
  meta: {
    title: "Janitor AI vs SillyTavern: Setup, Cost, Privacy (2026)",
    description:
      "Janitor AI is a hosted character site. SillyTavern is a free app you run yourself plus a model API. Setup, real costs, export and privacy compared.",
    category: "Comparison",
    imageAlt:
      "Janitor AI vs SillyTavern: hosted character chat against a self-run frontend",
    keywords:
      "Janitor AI vs SillyTavern, SillyTavern vs Janitor AI, Janitor AI or SillyTavern, Janitor AI proxy, SillyTavern cost, Janitor+ price, export Janitor AI chats, SillyTavern setup, uncensored roleplay, {{appName}}",
  },
  hero: {
    backToBlog: "Back to Blog",
    category: "Comparison",
    readTime: "8 min read",
    title: "Janitor AI vs SillyTavern: rent the room or build the house",
    subtitle:
      "A hosted character site against a frontend you run yourself. Checked on both projects' own pages on {{date}}.",
  },
  intro: {
    lead: "Janitor AI and SillyTavern both put you in a chat with a character. Everything else is different: who hosts it, who pays the model, where your chats live and what happens when you want to leave.",
    p2: "Janitor AI is a website and app with millions of public bots and its own models. SillyTavern is free, open-source software (AGPL-3.0) that runs on your computer and talks to whatever model API you connect. This guide answers one question: which one fits how you want to roleplay. Every fact below comes from the projects' own pages, read on {{date}}.",
  },
  answer: {
    title: "The short answer",
    a: "Pick Janitor AI if you want to open a browser and chat today. Free accounts get unlimited chats on standard models with about 9k tokens of context. Janitor+ costs {{monthly}} a month in the App Store.",
    b: "Pick SillyTavern if you want control and your chats on your own disk. The software is free, but you pay the model provider per token or run a local model on your own hardware.",
    c: "Both can use your own API key. Janitor AI calls it a proxy, SillyTavern calls it an API connection. That key decides which model writes and what it is allowed to write.",
  },
  table: {
    title: "Side by side",
    intro:
      "As of {{date}}, from each project's own help pages, docs and store listing.",
    colTopic: "Topic",
    colA: "Janitor AI",
    colB: "SillyTavern",
    rows: {
      what: {
        label: "What it is",
        a: "Hosted site and mobile app with a public library of characters.",
        b: "Open-source frontend (AGPL-3.0) you install and run. Latest release 1.19.1.",
      },
      setup: {
        label: "Setup",
        a: "Create an account and chat. Your own model: gear icon, API Settings, add model name, proxy URL and key.",
        b: "Install Node.js and Git, clone the release branch, run Start.bat or start.sh, then connect a model API.",
      },
      models: {
        label: "Models",
        a: "Janitor's standard chat models, Janitor+ swipes with its best models, or your own key through a proxy.",
        b: "Any connected API: OpenAI, Claude, Google, Mistral, OpenRouter, DeepSeek and more, or local KoboldCpp, llama.cpp and Ollama.",
      },
      price: {
        label: "Price",
        a: "Free tier. Janitor+ {{weekly}} a week, {{monthly}} a month or {{yearly}} a year (App Store).",
        b: "Free software. You pay the model API per token, or nothing extra with a local model.",
      },
      adult: {
        label: "Adult content",
        a: "Bots with sexual or romantic themes must be marked Limitless. The mobile app starts in Safe Mode until you switch NSFW on via the website.",
        b: "No filter of its own. The model and provider you connect set the rules.",
      },
      data: {
        label: "Where chats live",
        a: "On Janitor's servers, tied to your account.",
        b: "In the data folder of your own install (data/default-user by default).",
      },
      export: {
        label: "Export",
        a: "We found no help article on exporting chats or characters. Deleting the account removes characters, personas and posts for good.",
        b: "Chats export as .jsonl (re-importable) or .txt. Characters import from file and export from the character list.",
      },
      phone: {
        label: "Phone",
        a: "Official iOS and Android app.",
        b: "No phone app. You run a server and open it in a mobile browser, with remote access set up yourself.",
      },
    },
  },
  cost: {
    title: "What it really costs",
    intro:
      "Neither side has a hidden fee. The difference is who sends you the bill.",
    a: "Janitor AI: free, or Janitor+ at {{monthly}} a month for 5x context, priority replies and monthly swipes with its best models. With your own proxy you also pay that provider.",
    b: "SillyTavern: the app costs nothing. Every reply costs what your provider charges for the tokens sent and received. The whole chat history you keep in context is sent again with each reply.",
    math: "Example math, not a measurement: a reply that sends {{contextTokens}} tokens of history and gets {{replyTokens}} back costs about {{perReply}} at Venice's list price for GLM 5.3 Flash Uncensored ({{inputPrice}} in, {{outputPrice}} out per million tokens). That is about {{perThousand}} per 1,000 replies. Longer context, pricier model, higher bill.",
  },
  example: {
    title: "Example: one character, both ways",
    intro:
      "Say you want a long slow-burn adventure with one recurring character. This is the kind of setup you would type in:",
    inputLabel: "Illustrative user input, not a model reply",
    input:
      "Captain Mara Vell, a smuggler with a debt to the harbor guild. Dry humor, never begs. Scenario: I am the new navigator who just found out the cargo is alive.",
    aTitle: "On Janitor AI",
    aOne: "Create the character on the site and pick Limited or Limitless to match the themes.",
    aTwo: "Chat on the default model, or open API Settings and add your own proxy model, URL and key.",
    aThree:
      "The character and chat live in your Janitor account. Plan your exit before the story grows: there is no documented export.",
    bTitle: "On SillyTavern",
    bOne: "Install Node.js and Git, clone the release branch and start the server.",
    bTwo: "Open API Connections and add a provider key or a local backend.",
    bThree: "Create the character or import a card file, then chat.",
    bFour:
      "Back up the data folder. Export a chat as .jsonl if you want to move it to another install.",
  },
  criteria: {
    title: "How to decide",
    aTitle: "Janitor AI fits if",
    aOne: "You want to start in a minute, on a phone, without installing anything.",
    aTwo: "You like browsing a big public library of other people's characters.",
    aThree: "You are fine with your chats living on someone else's server.",
    bTitle: "SillyTavern fits if",
    bOne: "You want chats and characters as files on your own machine.",
    bTwo: "You want to pick any model, local or cloud, and tune prompts and presets.",
    bThree: "You are comfortable running and updating a small server yourself.",
  },
  limits: {
    title: "What this comparison cannot tell you",
    intro: "We only state what the projects publish. Some things they do not.",
    one: "Janitor AI's privacy policy page did not load for us on the check date, so we make no claim about how long it keeps chats.",
    two: "Janitor AI's proxy guide uses OpenRouter as its example. Other OpenAI-compatible providers may work, but the guide does not list them.",
    three:
      "SillyTavern's own docs warn that its server is not secure enough for the open internet. Remote access is your responsibility.",
    four: "Model quality depends on the model you pick, not the frontend. Neither tool makes a weak model write better.",
  },
  us: {
    title: "Where {{appName}} fits",
    intro:
      "A third option: hosted like Janitor AI, portable like SillyTavern. {{modelCount}} models in one chat, {{uncensored}} of them uncensored.",
    cards:
      "Cards in and out: import a Character Card V1, V2 or V3 as .json or .png into your own character, and export any of your characters as a V2 PNG and JSON file for SillyTavern. Lorebooks are not imported.",
    models:
      "Models: the same uncensored models SillyTavern users connect, with no key to paste. {{veniceModels}} of our models run through Venice and {{nanoGptModels}} through NanoGPT. Uncensored models need a one-time 18+ confirmation.",
    privacy:
      "Privacy: incognito chats stay in your browser's local storage, no account needed.",
    api: "API: OpenAI-compatible endpoints, so SillyTavern can use our models as a custom source. Any purchase unlocks API access.",
    weak: "Where the others win: Janitor AI has a far bigger public character library. SillyTavern gives you extensions, presets and fully local models. We do not import lorebooks yet.",
    skillsLink: "Browse characters and skills",
    buildLink: "Build your own character",
    modelLink: "GLM 5.3 Flash Uncensored: prices and routes",
    versusLink: "{{appName}} vs Janitor AI: full comparison",
  },
  faq: {
    title: "FAQ",
    which: {
      q: "Is Janitor AI or SillyTavern better for roleplay?",
      a: "Neither writes the replies. The model does. Janitor AI is better if you want zero setup and a public bot library. SillyTavern is better if you want control, any model and chats stored on your own machine.",
    },
    free: {
      q: "Is SillyTavern free?",
      a: "Yes, the software is free and open source under AGPL-3.0. The model is not, unless you run it locally on your own hardware. Cloud APIs charge per token.",
    },
    move: {
      q: "Can I move my characters from Janitor AI to SillyTavern?",
      a: "Janitor AI documents no character or chat export. You can recreate a character in SillyTavern by copying its public description into a new card. Cards that already exist as files import directly.",
    },
    private: {
      q: "Which one is more private?",
      a: "SillyTavern with a local model: nothing leaves your machine. With a cloud API, that provider sees your prompts. Janitor AI stores chats on its servers under your account.",
    },
    phone: {
      q: "Does SillyTavern work on a phone?",
      a: "There is no app. You run SillyTavern on a computer or server and open it in the phone's browser, which needs remote access set up securely. Janitor AI has official iOS and Android apps.",
    },
  },
  sources: {
    title: "Sources",
    intro: "Primary sources only, each read on {{date}}.",
    items: {
      janitorPlus: "Janitor AI help: what Janitor+ and the free tier include.",
      janitorStore: "US App Store listing: Janitor+ prices.",
      janitorProxy: "Janitor AI help: proxy quickstart.",
      janitorLimitless: "Janitor AI help: Limited vs Limitless.",
      janitorApp: "Janitor AI help: mobile app moderation.",
      janitorDelete: "Janitor AI help: deleting your account.",
      stInstall: "SillyTavern docs: Windows install.",
      stApis: "SillyTavern docs: API connections.",
      stChats: "SillyTavern docs: chat file management and export.",
      stAdmin: "SillyTavern docs: administration and security.",
      stReleases: "SillyTavern releases: version 1.19.1.",
      veniceModels: "Venice model API: GLM 5.3 Flash Uncensored list price.",
    },
  },
  cta: {
    title: "No install. Cards that travel.",
    subtitle:
      "{{guestCredits}} free credits a month, no account and no API key needed.",
    start: "Start a roleplay",
    chat: "Open an incognito chat",
  },
};
