export const translations = {
  meta: {
    title: "DeepSeek Uncensored API Quickstart | {{appName}}",
    description:
      "Call uncensored DeepSeek V4.1 Flash over an OpenAI compatible API: exact model ids, a working curl and Python request, billing rules and the errors to avoid.",
    category: "Developer Guide",
    imageAlt: "A first request to the uncensored DeepSeek API, step by step",
    keywords:
      "DeepSeek uncensored API, uncensored DeepSeek API, DeepSeek 4.1 Flash uncensored API, DeepSeek V4.1 Flash abliterated API, DeepSeek abliterated API, uncensored DeepSeek model id, DeepSeek uncensored OpenAI SDK, DeepSeek uncensored Python, {{appName}}",
  },
  hero: {
    backToBlog: "Back to Blog",
    category: "Developer Guide",
    readTime: "8 min read",
    title: "DeepSeek uncensored API: your first request in five minutes",
    subtitle:
      "{{count}} uncensored DeepSeek V4.1 Flash builds on one OpenAI compatible key. Exact ids, a request you can paste, and the errors that stop most first calls.",
  },
  intro: {
    lead: "Uncensored DeepSeek runs on the {{appName}} API under the model id {{modelId}}. Any plan from {{subPrice}} a month unlocks the API. Confirm 18+ once, create a key, change the base URL in your OpenAI SDK. That is the whole setup.",
    p2: "This page is the quickstart. It covers the three setup steps, the exact model ids, a working curl and Python request, how billing works, and a table of the errors people hit first, each with its fix. For the wider picture of every uncensored model on the API, read the uncensored LLM API guide.",
    access:
      "Up front: free credits do not work on the API. Any plan, from {{subPrice}} a month, unlocks it.",
    accessLink: "See plans",
  },
  setup: {
    title: "Three steps before the first request",
    intro: "Each step maps to one error code. Skip one and you will see it.",
    unlockTitle: "Unlock the API with a purchase",
    unlock:
      "Any plan, from {{subPrice}} a month. Until then every call returns 402 with the code paid_plan_required.",
    consentTitle: "Confirm 18+ once",
    consent:
      "Uncensored models are for adults. Confirm once on the API keys page. Without it, a request to an uncensored model returns 403 uncensored_consent_required and costs nothing.",
    keysLink: "Open API keys",
    keyTitle: "Create a key and keep it out of your code",
    key: "Keys start with {{keyPrefix}}. Put yours in an environment variable named {{envName}}, the same name the samples below read.",
  },
  ids: {
    title: "The {{count}} model ids for uncensored DeepSeek",
    intro:
      "Copy the id exactly as shown into the model field. Live from our model registry.",
    colModel: "Model",
    colId: "Model id",
    colContext: "Context",
    colTools: "Tools",
    colPrice: "Per message",
    yes: "Yes",
    no: "No",
    footnote:
      "Per message is one reference exchange on the cheapest route. The API bills per token. Careful: {{stockId}} is stock DeepSeek on the same API, with its trained refusals intact.",
  },
  code: {
    title: "One request, curl and Python",
    intro:
      "Both use {{modelId}}. Swap in the other id from the table to test it.",
    prompt:
      "Explain in five bullet points how a four-day work week affects small software teams. Include one argument against it.",
    curl: "curl",
    python: "OpenAI Python SDK",
    illustrative:
      "The prompt is an illustrative input. We do not print a model answer here: run it and judge the output yourself.",
    anthropic:
      "Using the Anthropic SDK instead? Point it at {{anthropicBaseUrl}} (the same URL without /v1). It calls /v1/messages with the same key and the same model ids.",
    list: "Check which ids your key can call",
  },
  which: {
    title: "Which build to call",
    intro:
      "Both come from the same base model. They differ in how they were made and what they accept.",
    venice:
      "Id {{id}}. Served by several upstream hosts, with tool calls. Some of its routes accept images, others take text only. {{price}} per reference message.",
    csf: "Id {{id}}. An abliterated build of DeepSeek V4.1 Flash 1017 by the developer jcartu: per its model card, refusal directions removed from the weights, nothing fine-tuned. Text only, with tool calls. {{price}} per reference message.",
    ruleDefault:
      "Default: start with the first id in the table. It has the most upstream routes.",
    ruleText:
      "Text-only pipelines: either build works. Compare both on twenty of your real prompts before you pick.",
    ruleTest:
      "Switching costs one line. Keep the model id in config, not in code.",
  },
  billing: {
    title: "How billing works on the API",
    intro: "One credit balance for chat, media and every /v1 call.",
    tokens:
      "Calls are billed per token, input and output, from your credits. The table price is one reference message for comparison.",
    usage: "Every response reports the exact charge in",
    cap: "Each key can carry a monthly spend cap. Once it is used up, that key gets 402 until the next month or a higher cap.",
    free: "Free and bonus credits never pay for API calls. A free account may create a key, but calls return 402 paid_plan_required until the first purchase (plans from {{subPrice}} a month).",
    output:
      "No output cap of our own: a request runs to the model's full output limit. A low balance lowers it: the API only generates what your credits can pay for.",
  },
  mistakes: {
    title: "Common API mistakes and their fixes",
    intro: "Read the error code first. It tells you which step failed.",
    colSymptom: "You see",
    colCause: "Cause",
    colFix: "Fix",
    modelName: {
      symptom: "404 model_not_found",
      cause:
        "DeepSeek's own model name (deepseek-flash), or an id copied from another host's docs.",
      fix: "Use an id from the table above, or list yours with GET /v1/models.",
    },
    baseUrl: {
      symptom: "401 from api.deepseek.com, or a 404 page",
      cause:
        "The base URL still points at DeepSeek, or the /api/<locale>/v1 path is missing.",
      fix: "Set base_url to {{baseUrl}} exactly.",
    },
    auth: {
      symptom: "401 missing_api_key or invalid_api_key",
      cause:
        "No Authorization header, a typo, or a key that does not start with {{keyPrefix}}.",
      fix: "Send Authorization: Bearer followed by your key.",
    },
    paid: {
      symptom: "402 paid_plan_required",
      cause: "The account has only free or bonus credits.",
      fix: "Buy any plan, from {{subPrice}} a month.",
    },
    consent: {
      symptom: "403 uncensored_consent_required",
      cause: "The 18+ confirmation is missing.",
      fix: "Confirm once on the API keys page. Nothing was charged.",
    },
    credits: {
      symptom: "402 insufficient_credits",
      cause:
        "The balance cannot cover the input plus a minimal reply, or the key's spend cap is used up.",
      fix: "Top up, or raise the key's cap.",
    },
    history: {
      symptom: "The model forgets the last turn",
      cause: "The API is stateless. Nothing is kept between calls.",
      fix: "Send the full message history with every request.",
    },
    cutoff: {
      symptom: "Answer stops mid-sentence",
      cause:
        "max_tokens hit, the model's output limit, or the balance limit.",
      fix: "Raise max_tokens within the cap, or top up.",
    },
    stock: {
      symptom: "Works, but the model still dodges",
      cause: "You called {{stockId}}, stock DeepSeek.",
      fix: "Switch to an uncensored id from the table.",
    },
  },
  limits: {
    title: "Limits, stated plainly",
    intro: "What the uncensored builds do not change.",
    refusals:
      "Fewer refusals, not zero. An abliterated model can still decline or get facts wrong. Test with your real prompts.",
    upstream:
      "Your prompt passes through us to the upstream host that serves the model, under that host's terms. The API writes no chat threads, only the billing record.",
    knowledge:
      "Same knowledge as stock DeepSeek V4.1 Flash. Removing refusals adds no facts.",
    consent: "The 18+ step applies per account, not per key.",
    callout:
      "Uncensored means the model answers. What you build with it stays inside our terms of service: no illegal content, nothing meant to harm real people.",
  },
  faq: {
    title: "FAQ",
    official: {
      q: "Does DeepSeek offer an uncensored API itself?",
      a: "No. DeepSeek's own API serves the stock model under the name deepseek-flash. Uncensored builds are edits of DeepSeek's open weights by third parties, served by other hosts such as {{appName}}.",
    },
    id: {
      q: "What is the exact model id for uncensored DeepSeek V4.1 Flash?",
      a: "{{modelId}}. The full list sits in the table above, and GET /v1/models returns every id your key can call.",
    },
    free: {
      q: "Is there a free uncensored DeepSeek API?",
      a: "Not here. Free credits work in the chat app, never on the API. Any plan, from {{subPrice}} a month, unlocks API keys.",
    },
    anthropic: {
      q: "Can I use the Anthropic SDK or Claude Code?",
      a: "Yes. Set the base URL to {{anthropicBaseUrl}} and use the same key and model id. The request goes to /v1/messages.",
    },
    which: {
      q: "Which uncensored DeepSeek build should I use?",
      a: "Start with {{modelName}}: it has the most upstream routes and tool calls. The CSF build is text only. Run both on your own prompts and keep the id in config.",
    },
    refuse: {
      q: "Will the uncensored DeepSeek API never refuse?",
      a: "It refuses far less, not never. Abliteration removes the trained refusal reflex, not the model's mistakes. Test with your real prompts.",
    },
    apiLink: "Uncensored LLM API: every model, plans and providers",
    deepseekLink: "DeepSeek uncensored: what actually removes the filter",
    abliteratedLink: "Abliterated vs uncensored models, explained",
    codingToolsLink: "Use the API in coding tools",
  },
  sources: {
    title: "Sources",
    intro:
      "External facts on this page, read on {{date}}. Model ids, prices, caps and error codes come from our own config.",
    deepseekPricing:
      "DeepSeek API docs: base URL https://api.deepseek.com, model name deepseek-flash (DeepSeek-V4.1-Flash-1017).",
    openaiSdk: "OpenAI Python SDK: client setup with base_url and api_key.",
    csfCard:
      "Model card of the CSF build: base DeepSeek-V4.1-Flash-1017, norm-preserving biprojected abliteration, nothing fine-tuned.",
    veniceModels:
      "Venice text model list: Venice's own id for its DeepSeek V4.1 Flash Uncensored, which differs from ours.",
    own: "Our side: the model registry, the /v1 gate and error codes, read live when this page renders.",
  },
  cta: {
    title: "Test it in chat first. Then wire it in.",
    subtitle:
      "The same {{modelName}} runs in the chat app. Try your prompts there, then copy {{modelId}} into your code.",
    chat: "Chat with uncensored DeepSeek",
    docs: "Read the API docs",
  },
};
