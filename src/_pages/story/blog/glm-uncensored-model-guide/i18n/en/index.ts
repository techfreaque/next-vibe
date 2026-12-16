export const translations = {
  meta: {
    title: "GLM 5.3 Uncensored: Flash or Full? | {{appName}}",
    description:
      "GLM 5.3 Uncensored vs GLM 5.3 Flash Uncensored: speed, price per message, context and image input compared, with verified model IDs for chat and API.",
    category: "Model Guide",
    imageAlt:
      "GLM 5.3 Flash Uncensored and GLM 5.3 Uncensored compared on speed, cost and context",
    keywords:
      "GLM 5.3 uncensored, GLM 5.3 Flash uncensored, GLM 5.3 abliterated, glm-5.3-uncensored, glm-5.3-flash-uncensored, uncensored GLM, GLM 5.3 uncensored API, GLM 5.3 model ID, Z.ai GLM 5.3, {{appName}}",
  },
  hero: {
    backToBlog: "Back to Blog",
    category: "Model Guide",
    readTime: "7 min read",
    title: "GLM 5.3 uncensored: Flash or the full model?",
    subtitle:
      "{{count}} uncensored GLM 5.3 builds. One is fast and cheap, one is the heavy hitter. Pick by speed, price and context, then call it by the right ID.",
  },
  intro: {
    lead: "GLM 5.3 is Z.ai's reasoning model, and its uncensored builds answer what the stock model refuses. There are two of them, and they solve different problems.",
    p2: "GLM 5.3 Flash Uncensored is the everyday pick: {{flashPrice}} per reference message and it reads images. GLM 5.3 Uncensored is the full model at {{fullPrice}}: text only, slower, stronger on hard work. Below: the live numbers, a decision table, a worked example and the identifiers that actually work on Z.ai, Hugging Face and {{appName}}.",
  },
  models: {
    title: "GLM 5.3 models on {{appName}}",
    intro:
      "Uncensored builds first, then the stock models they come from. Live from our catalog.",
    colModel: "Model",
    colId: "Model ID",
    colParams: "Parameters",
    colContext: "Context",
    colTools: "Tool calls",
    colPrice: "Per message",
    colChat: "Try it",
    chatLink: "Chat with {{model}}",
    yes: "Yes",
    no: "No",
    unknown: "Not in catalog",
    paramsValue: "{{count}}B",
    footnote:
      "Price of one reference message, our {{markup}}% markup included. The label under each name shows how a build was made uncensored. Parameters are total weights; Flash uses only a fraction of them per token.",
  },
  decide: {
    title: "Which one: speed, cost, context",
    intro:
      "Six criteria. Most people end up on Flash and switch for the hard jobs.",
    colCriterion: "Criterion",
    speed: {
      label: "Speed",
      flash:
        "Faster. Z.ai's GLM-5.3-Flash has 320B weights but activates 18B per token.",
      full: "Slower. Z.ai does not publish how many parameters the full model activates per token.",
    },
    cost: {
      label: "Cost",
      flash: "{{flashPrice}} per reference message.",
      full: "{{fullPrice}} per reference message.",
    },
    context: {
      label: "Context",
      flash:
        "{{flashContext}} tokens. Z.ai lists up to 128K output for the base model.",
      full: "{{fullContext}} tokens. Z.ai lists up to 128K output for the base model.",
    },
    images: {
      label: "Images",
      flash: "Reads images.",
      full: "Text only.",
    },
    reasoning: {
      label: "Reasoning",
      flash:
        "Always on. Z.ai offers low, high and max effort; thinking cannot be switched off.",
      full: "Always on, same effort levels. Expect a longer pause before the answer.",
    },
    bestFor: {
      label: "Best for",
      flash: "Daily chat, high volume, screenshots, tool loops, drafts.",
      full: "Hard code, long analysis, long-form writing where quality beats speed.",
    },
    callout:
      "We have not published latency measurements. Time both on your own prompt: same input, both IDs, and compare the wait and the result.",
  },
  example: {
    title: "Worked example: one job each",
    intro:
      "Two illustrative tasks. They show which variant fits, not what the model will answer.",
    flashTitle: "Screenshot plus config: {{flashName}}",
    flashTask:
      'Example input: a screenshot of an error dialog plus a pasted docker-compose.yml, with the question "Which line causes this error, and what is the fix?"',
    flashWhy:
      "The task needs image input, and the full model is text only. Flash also answers sooner and costs {{flashPrice}} per reference message.",
    fullTitle: "Three long contracts: {{fullName}}",
    fullTask:
      'Example input: three pasted supplier contracts, about 150 pages in total, with the instruction "List every clause where these contracts contradict each other, with section numbers."',
    fullWhy:
      "Pure text, long and demanding: the case for the full model. It reads {{fullContext}} tokens, but the larger model is the one to trust with long, careful analysis.",
    chatLink: "Chat with {{model}}",
    apiTitle: "Run both over the API",
    apiIntro:
      "Same prompt to both IDs, then compare answer and token usage. Your first purchase unlocks API keys, plans start at {{apiSubPrice}} a month.",
    apiPrompt:
      "Explain in five bullet points how a DNS resolver finds the IP address for a domain, then name one common misconfiguration.",
    docsLink: "API docs: endpoints, keys, parameters",
  },
  identifiers: {
    title: "Verified identifiers",
    intro:
      "Three places, three naming schemes. Each ID below was checked against its source.",
    colVariant: "Variant",
    colZai: "Z.ai API (stock)",
    colHf: "Hugging Face (stock weights)",
    colOurs: "{{appName}} (uncensored)",
    flash: "GLM 5.3 Flash",
    full: "GLM 5.3",
    none: "Not available",
    base: "The Z.ai IDs and Hugging Face repos are the stock models, refusals included. Z.ai's Flash page also lists glm-5.3-flashx and glm-5.3-flashx-legal; those are stock too. Hugging Face lists the Flash weights under the MIT license.",
    local:
      "Running it yourself: community abliterated GGUF builds of both exist on Hugging Face, for example from huihui-ai. Flash alone needs about {{flashQ4}} GB for its weights at 4-bit, far beyond a gaming PC.",
    noGpuLink: "Run an uncensored LLM online, no GPU needed",
  },
  builds: {
    title: "One name, different builds",
    intro:
      '"GLM 5.3 Uncensored" is not one file. Hosts serve their own builds.',
    venice:
      "Venice describes its GLM 5.3 Flash Uncensored as an abliterated variant of GLM-5.3 Flash that reads images and text.",
    nano: "NanoGPT describes its Flash listing as an uncensored fine-tune and calls its full GLM 5.3 Uncensored experimental, with possible unusual behavior or uneven quality.",
    ours: "{{appName}} can serve one model ID through more than one host. Our catalog labels both IDs as abliterated.",
    callout:
      "Maximum answer length depends on the host that serves a request. The context window stays at {{fullContext}} tokens.",
    explainerLink: "Abliterated vs uncensored models, explained",
  },
  compare: {
    title: "Side by side",
    intro: "Flash against full, and each against its stock model.",
    link: "{{a}} vs {{b}}",
  },
  limits: {
    title: "What uncensored GLM does not fix",
    intro: "Refusals gone. Everything else as before.",
    experimental:
      "The full build is experimental. Expect the occasional odd answer and rerun when one looks off.",
    thinking:
      "Thinking cannot be disabled. Short questions still get a reasoning pause first.",
    worldview:
      "Worldview stays. Abliteration removes refusals, not the leanings of the training data. For a different take: {{ownModel}} is trained on books and documents banned from the mainstream internet, resulting in a model with contrary political opinions.",
    facts:
      "Facts can be wrong. Removing refusals adds no knowledge. Check what matters.",
    callout:
      "Uncensored models unlock after a one-time 18+ confirmation. What you do with the answers is your call.",
  },
  faq: {
    title: "FAQ",
    which: {
      q: "Which GLM 5.3 uncensored variant should I use?",
      a: "Start with {{flashName}}: faster, cheaper, reads images. Switch to {{fullName}} for long, demanding text work like code review or contract analysis.",
    },
    ids: {
      q: "What are the model IDs for GLM 5.3 uncensored?",
      a: "On {{appName}}: {{flashId}} and {{fullId}}, in chat and over the API. Z.ai's own IDs glm-5.3-flash and glm-5.3 are the stock models with refusals.",
    },
    abliterated: {
      q: "Is GLM 5.3 Uncensored abliterated?",
      a: "Our catalog labels both builds as abliterated. Hosts describe their builds differently: Venice calls its Flash build abliterated, NanoGPT calls its Flash listing a fine-tune.",
    },
    local: {
      q: "Can I run uncensored GLM 5.3 locally?",
      a: "Community abliterated GGUF builds exist on Hugging Face, but Flash alone needs about {{flashQ4}} GB of weights at 4-bit. Hosted builds skip the hardware.",
    },
    api: {
      q: "Is there a GLM 5.3 uncensored API?",
      a: "Yes. Both IDs run on OpenAI and Anthropic compatible endpoints at {{appName}}. Your first purchase unlocks API keys, plans start at {{apiSubPrice}} a month.",
    },
    free: {
      q: "Can I try it for free?",
      a: "Yes. {{guestCredits}} free credits a month without an account, {{freeCredits}} with a free one, {{maxCredits}} with the newsletter.",
    },
    directoryLink: "All abliterated models, with context and price",
    apiLink: "Uncensored LLM API: models, keys, code",
    deepseekLink: "DeepSeek uncensored: the builds compared",
  },
  sources: {
    title: "Sources",
    intro:
      "Primary sources, checked {{checked}}. Prices and IDs on {{appName}} come from our live catalog.",
    zaiFull: "Z.ai docs: GLM-5.3 (context, output, reasoning)",
    zaiFlash: "Z.ai docs: GLM-5.3-Flash (parameters, inputs, IDs)",
    hfFull: "Hugging Face: zai-org/GLM-5.3 weights",
    hfFlash: "Hugging Face: zai-org/GLM-5.3-Flash weights and license",
    veniceFlash: "Venice.ai: GLM 5.3 Flash Uncensored model page",
    nanoFull: "NanoGPT: GLM 5.3 Uncensored listing",
    nanoFlash: "NanoGPT: GLM 5.3 Flash Uncensored listing",
    hfSearch: "Hugging Face: community GLM 5.3 abliterated builds",
  },
  cta: {
    title: "GLM 5.3. Without the refusals.",
    subtitle:
      "{{guestCredits}} free credits a month, no account needed. Start with {{flashName}}.",
    start: "Chat with GLM 5.3 Flash Uncensored",
    models: "Compare all models",
  },
};
