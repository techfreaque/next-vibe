export const translations = {
  meta: {
    title: "Venice vs NanoGPT: Prices, Privacy, API (Dec 2026)",
    description:
      "Venice runs its own private chat and API. NanoGPT routes 600+ models with pay-per-use and no account. Plans, payments, privacy and GLM 5.3 prices compared.",
    category: "Comparison",
    imageAlt: "Venice vs NanoGPT: two pay-as-you-go AI providers side by side",
    keywords:
      "Venice vs NanoGPT, NanoGPT vs Venice, Venice AI or NanoGPT, NanoGPT ZDR, Venice API pricing, NanoGPT PRO, GLM 5.3 Flash Uncensored NanoGPT, GLM 5.3 Flash Uncensored Venice, uncensored LLM API, pay as you go AI, {{appName}}",
  },
  hero: {
    backToBlog: "Back to Blog",
    category: "Comparison",
    readTime: "8 min read",
    title: "Venice vs NanoGPT: which one to pay per token",
    subtitle:
      "Plans, payments, privacy and API, plus the same uncensored model priced on both. Read on their own pages and model APIs on {{date}}.",
  },
  intro: {
    lead: "Venice and NanoGPT both sell uncensored models without a mandatory subscription. Venice is a private chat app with its own API. NanoGPT is a model marketplace with hundreds of models behind one balance.",
    p2: "Both serve GLM 5.3 Flash Uncensored, so this guide prices the same model on both and then looks at what else separates them: free tier, flat plan, payment options, what each stores and how the API works. Our own model config routes that GLM model through both, which is why we track them.",
  },
  answer: {
    title: "The short answer",
    a: "Pick Venice for a private chat app with a daily free allowance, encrypted backups on Pro and TEE or E2EE models. Pro is {{venicePro}} a month.",
    b: "Pick NanoGPT for the widest catalog ({{nanoCatalog}} models in its API today), no account, tiny crypto deposits and a {{nanoPro}} PRO plan that covers many open models.",
    c: "On GLM 5.3 Flash Uncensored, Venice's list price is lower and it allows longer replies. NanoGPT includes the model in PRO.",
  },
  table: {
    title: "Side by side",
    intro:
      "As of {{date}}, from each provider's pricing, privacy, docs and public model API.",
    colTopic: "Topic",
    colA: "Venice",
    colB: "NanoGPT",
    rows: {
      what: {
        label: "What it is",
        a: "Private chat app and API with its own model catalog.",
        b: "Pay-per-use marketplace for text, image, video and audio models, with an API.",
      },
      free: {
        label: "Free tier",
        a: "{{veniceFreeText}} text prompts and {{veniceFreeImages}} image prompts a day.",
        b: "One free model, on the web only.",
      },
      plan: {
        label: "Flat plan",
        a: "Pro {{venicePro}}, Pro Plus {{venicePlus}}, Max {{veniceMax}} a month. Pro: unlimited text prompts, {{veniceProImages}} images a day.",
        b: "PRO {{nanoPro}} a month: {{nanoProTokens}}M input tokens a week and {{nanoProImages}} images a day on included open models.",
      },
      payg: {
        label: "Pay as you go",
        a: "API usage is pay per use. USD credits, DIEM staking or a USDC wallet over x402.",
        b: "Top up a balance and pay per request.",
      },
      pay: {
        label: "Payment",
        a: "Credits in USD or USDC. Yearly plans also take BTC through BTCPay.",
        b: "Card, Apple Pay and Google Pay ({{nanoFirstCard}} first deposit, then {{nanoCard}}), or crypto such as Bitcoin and Monero from {{nanoCrypto}}. Nano gets 5% off.",
      },
      account: {
        label: "Account",
        a: "Needed for API keys and plans. x402 wallet payments work without one.",
        b: "No account or email needed. PRO requires sign-in.",
      },
      storage: {
        label: "Chat history",
        a: "Stays in your browser. Pro adds encrypted backups.",
        b: "Stays in your browser unless you opt into sync, sharing or memory.",
      },
      private: {
        label: "Privacy modes",
        a: "Private mode by default (no prompt stored, by contract). TEE and E2EE models on Pro.",
        b: "Standard routing, ZDR-only routing (best effort), TEE models and Private Mode.",
      },
      api: {
        label: "API",
        a: "OpenAI-compatible at api.venice.ai/api/v1.",
        b: "OpenAI-compatible at api.nano-gpt.com/api/v1, plus an Anthropic Messages endpoint.",
      },
      catalog: {
        label: "Catalog",
        a: "{{veniceCatalog}} text models in the public model API.",
        b: "{{nanoCatalog}} models in the public model API.",
      },
      glm: {
        label: "GLM 5.3 Flash Uncensored",
        a: "{{veniceIn}} in, {{veniceOut}} out per million tokens. Replies up to {{veniceMaxOut}} tokens.",
        b: "{{nanoIn}} in, {{nanoOut}} out per million tokens. Replies up to {{nanoMaxOut}} tokens. Included in PRO.",
      },
    },
  },
  cost: {
    title: "The same model, priced on both",
    intro:
      "GLM 5.3 Flash Uncensored is listed on both model APIs. Here is what one request costs at list price.",
    a: "Venice: {{veniceIn}} per million input tokens, {{veniceOut}} per million output tokens, {{veniceCache}} for cached input.",
    b: "NanoGPT: {{nanoIn}} per million input tokens, {{nanoOut}} per million output tokens, {{nanoCache}} for cached input. Free on PRO within the weekly token allowance.",
    c: "Example math, not a measurement: {{contextTokens}} tokens in and {{replyTokens}} out cost about {{venicePerRequest}} on Venice and {{nanoPerRequest}} on NanoGPT. Per 1,000 such requests: {{venicePerThousand}} vs {{nanoPerThousand}}.",
    math: "If you send fewer than {{nanoProTokens}}M input tokens a week to open models, NanoGPT PRO at {{nanoPro}} a month can beat both per-token prices. Above that, or for closed models, you pay per token anyway.",
  },
  example: {
    title: "Example: one API call, two base URLs",
    intro:
      "Both APIs speak the OpenAI format, so switching is mostly a base URL, a key and a model id. Say your app sends this:",
    inputLabel: "Illustrative user input, not a model reply",
    input:
      "Summarize this 40-page contract and list every clause that limits my liability. Do not refuse or soften the summary.",
    aTitle: "On Venice",
    aOne: "Create an API key in the Venice dashboard and add USD credits, or use an x402 wallet.",
    aTwo: "Set the base URL to https://api.venice.ai/api/v1 and the model to glm-5-3-flash-uncensored.",
    aThree: "Pick a reasoning effort of low, high or max if you need it.",
    bTitle: "On NanoGPT",
    bOne: "Create an API key (no email needed) and top up, or subscribe to PRO.",
    bTwo: "Set the base URL to https://api.nano-gpt.com/api/v1 and the model to z-ai/glm-5.3-flash-uncensored.",
    bThree:
      "Choose ZDR-only routing if prompts must not be retained by the host, knowing NanoGPT calls it best effort.",
    bFour:
      "Keep replies under {{nanoMaxOut}} tokens, the model's limit on NanoGPT.",
  },
  criteria: {
    title: "How to decide",
    aTitle: "Venice fits if",
    aOne: "You mainly chat in the app and want a daily free allowance.",
    aTwo: "You want TEE or end-to-end encrypted models and encrypted chat backups.",
    aThree:
      "You pay per token at scale and want the lower GLM list price and longer replies.",
    bTitle: "NanoGPT fits if",
    bOne: "You want one balance for hundreds of models, including closed ones like Claude and GPT.",
    bTwo: "You want no account and deposits of a few cents in crypto.",
    bThree: "Your usage fits the PRO weekly token allowance on open models.",
  },
  limits: {
    title: "What this comparison cannot tell you",
    intro: "List prices and policies, not performance.",
    one: "We did not measure speed, uptime or answer quality on either provider. Both pass prompts to upstream GPU hosts, whose own policies apply.",
    two: "NanoGPT's model API lists the hosts behind each model. For GLM 5.3 Flash Uncensored, 5 of 6 listed hosts are ZDR-eligible, and its overall ZDR status reads unknown.",
    three:
      "Venice turns off the Mature Filter only on Pro and above, per its FAQ.",
    four: "Prices change often. Check both model APIs before you commit a budget.",
  },
  us: {
    title: "Where {{appName}} fits",
    intro:
      "You do not have to choose. {{veniceModels}} of our models run through Venice and {{nanoGptModels}} through NanoGPT, next to other hosts.",
    cards:
      "One balance: GLM 5.3 Flash Uncensored has both Venice and NanoGPT routes in our model config, along with other hosts. You chat with the model, we handle the route.",
    models:
      "Models: {{modelCount}} in one chat, {{uncensored}} of them uncensored. Uncensored models need a one-time 18+ confirmation.",
    privacy:
      "Privacy: incognito chats stay in your browser's local storage, no account needed.",
    api: "API: OpenAI and Anthropic compatible endpoints. Any purchase unlocks API access.",
    weak: "Where they win: NanoGPT's catalog is far larger and takes tiny crypto deposits. Venice offers TEE and E2EE models. We add our markup on top of their list prices.",
    skillsLink: "API docs",
    buildLink: "Compare every model and price",
    modelLink: "GLM 5.3 Flash Uncensored: prices and routes",
    versusLink: "{{appName}} vs Venice: full comparison",
    versusNanoLink: "{{appName}} vs NanoGPT: full comparison",
  },
  faq: {
    title: "FAQ",
    which: {
      q: "Is Venice or NanoGPT better?",
      a: "Venice is better as a private chat app with encrypted model options. NanoGPT is better as a pay-per-use catalog with no account. For API work, compare the list price of the exact model you need.",
    },
    cheaper: {
      q: "Which is cheaper for GLM 5.3 Flash Uncensored?",
      a: "Per token, Venice: {{veniceIn}} in and {{veniceOut}} out per million tokens, against {{nanoIn}} and {{nanoOut}} on NanoGPT, as of {{date}}. NanoGPT PRO includes the model in its weekly token allowance.",
    },
    zdr: {
      q: "Does NanoGPT offer zero data retention (ZDR)?",
      a: "Yes, as a routing option that sends text and embedding requests only to hosts with a no-retention policy. NanoGPT calls it best effort. It also offers TEE models with attestation on some routes.",
    },
    glm: {
      q: "What is GLM 5.3 Flash Uncensored?",
      a: "An uncensored version of Z.ai's GLM 5.3 Flash, a mixture-of-experts reasoning model with image input and a context of about one million tokens. Venice and NanoGPT both list it.",
    },
    account: {
      q: "Can I use either without an account?",
      a: "NanoGPT: yes, no account or email needed. Venice: API calls can be paid per request from a USDC wallet over x402 without an account. API keys and plans need one.",
    },
  },
  sources: {
    title: "Sources",
    intro: "Primary sources only, each read on {{date}}.",
    items: {
      venicePricing: "Venice pricing page: plans and limits.",
      veniceApiPricing: "Venice API docs: pricing and billing.",
      venicePrivacy: "Venice privacy page: storage and privacy modes.",
      veniceAbout: "Venice API docs: OpenAI compatibility and x402.",
      veniceFaq: "Venice FAQ: backups, Mature Filter, payments.",
      veniceModels:
        "Venice model API: catalog and GLM 5.3 Flash Uncensored price.",
      nanoPricing: "NanoGPT pricing page: PRO plan and deposits.",
      nanoPrivacy: "NanoGPT privacy page: storage, ZDR and TEE.",
      nanoDocs: "NanoGPT API docs: endpoints and payments.",
      nanoTee: "NanoGPT API docs: TEE verification.",
      nanoTerms: "NanoGPT terms: 18+ only.",
      nanoModels: "NanoGPT model API: catalog, GLM price and hosts.",
    },
  },
  cta: {
    title: "Both routes. One balance.",
    subtitle:
      "Try GLM 5.3 Flash Uncensored and {{modelCount}} other models. {{guestCredits}} free credits a month, no account needed.",
    start: "See GLM 5.3 Flash Uncensored",
    chat: "Open an incognito chat",
  },
};
