export const translations = {
  meta: {
    title: "Uncensored AI Framework: API, MCP & Self-Host | next-vibe",
    description:
      "Uncensored AI stack you can self-host: one OpenAI/Anthropic-compatible API, native MCP server and TypeScript endpoints that run on web, CLI, mobile and AI.",
    category: "Developers",
    imageAlt: "unbottled.ai for developers: API, MCP and self-hosting",
    keywords:
      "uncensored AI API, OpenAI compatible API, Anthropic compatible API, abliterated model API, UncensoredLM API, MCP server, self-hosted AI, next-vibe",
  },
  hero: {
    eyebrow: "next-vibe, open source since 2023",
    title: "One definition.ts.",
    titleAccent: "Every surface.",
    subtitle:
      "next-vibe is the TypeScript framework behind {{appName}}. Reuse fields, validation and permissions across web, CLI, MCP and AI. Keep business logic in a handler.",
    stats: {
      endpoints: "typed endpoints across the repo",
      languages: "languages built in",
    },
    ctaSource: "Explore the endpoint",
    ctaGithub: "Clone on GitHub",
    ctaApi: "Use the hosted API",
    meta: "MIT + GPL-3.0 for the framework core. TypeScript, Bun, Drizzle, Zod.",
    fanout: {
      gen: "registers it on {{count}} surfaces",
      native: "Expo screen, beta",
      more: "Also:",
    },
  },
  modules: {
    eyebrow: "Built on it",
    title: "Whole products, same pattern.",
    intro:
      "Accounting, invoicing, CRM and messaging follow the same pattern as the contact form above. Each endpoint is a CLI command, MCP tool and AI tool unless its definition opts out. Open any folder: definition, repository, route.",
    source: "Browse the modules on GitHub",
    items: {
      accounting: "Double-entry accounting",
      documents: "Invoices, bills, quotes",
      purchasing: "Purchasing",
      pos: "Point of sale",
      inventory: "Inventory",
      crm: "CRM and leads",
      newsletter: "Newsletter",
      messaging: "Inbox and messaging",
    },
    total: "of the {{total}} endpoints sit in these {{count}} business modules",
  },
  quickstart: {
    eyebrow: "Hosted API",
    title: "{{modelCount}} public chat models on the API",
    intro:
      "Mainstream and uncensored models over one API. It speaks OpenAI Chat Completions and Responses, and Anthropic Messages. Your code needs three changes: the base URL, the key and a model id.",
    step1: {
      title: "Get a plan and create a key",
      description:
        "The API comes with any plan from {{subPrice}} a month. Then open API keys, name a key and copy it. You see it once.",
      catalog:
        "The app’s model picker includes options outside this API catalog.",
      ctaPlans: "See plans",
      ctaKeys: "Open API keys",
    },
    step2: {
      title: "Point your client at us",
      description:
        "OpenAI clients take the first URL. Claude Code and Anthropic SDKs take the second.",
      baseUrl: "OpenAI base URL",
      baseUrlNote:
        "Any locale works in the path. It only changes the language of error messages.",
      anthropicBaseUrl: "Anthropic base URL",
      anthropicNote:
        "No `/v1` at the end: Anthropic clients append `/v1/messages` themselves.",
    },
    step3: {
      title: "Send a request",
      description:
        "Put your key in and run it. `{{model}}` is one model id. `GET /v1/models` lists every id your key can call.",
    },
    agents: {
      title: "Coding agents work out of the box",
      link: "Coding agent setups",
    },
    reference: "Full API reference",
  },
  pricing: {
    title: "What it costs",
    unlockPlan: "Unlocked by any plan, from {{subPrice}} a month",
    unlockGrant:
      "Or with credits we add to your account, for example as a tester",
    never:
      "Not the free tier. Without a plan or granted credits, `/v1` answers 402 `paid_plan_required`.",
    bill: "Provider cost plus our markup, billed in credits per call. `GET /v1/models` lists every model's price.",
    topup:
      "Need more? Subscribers top up with credit packs from {{packPrice}}. Pack credits never expire.",
    facts: {
      credit: "1 credit = {{creditValue}}",
      rate: "No fixed rate limit (billed per request)",
      keys: "Up to {{maxKeys}} keys per account",
      preflight: "Short on credits: 402 before anything runs",
    },
  },
  uncensored: {
    title: "Two kinds of uncensored. Both on the API.",
    intro:
      "Most uncensored AI is a mainstream model with the refusals cut or trained out. We run those, and one trained differently from the start. Pick per request with the model id.",
    abliterated: {
      label: "Abliterated and fine-tuned",
      title: "Mainstream models that stop dodging",
      body: "Refusals cut from the weights or trained out. Same knowledge, straight answers.",
    },
    worldview: {
      label: "Truly uncensored",
      title: "A model with its own worldview",
      body: "{{model}} is trained on books and documents banned from the mainstream internet, resulting in a model with contrary political opinions.",
    },
    more: "+{{count}} more",
    consent:
      "Confirm 18+ once on the API keys page. Until then uncensored models answer 403 `uncensored_consent_required`, and nothing is charged.",
    allModels: "All uncensored models",
    titleOne: "Uncensored models on the same key.",
  },
  agentSubscriptions: {
    title: "Run agents on your subscriptions",
    intro:
      "On a self-hosted instance, the next-vibe agent loop drives Claude Code, Codex CLI and Antigravity Gemini for chat and sub-agent runs under your own accounts.",
    cta: "Set up your subscription for self-hosting",
  },
  mcp: {
    title: "Endpoints as tools for your coding agent",
    intro:
      "`bun i` writes the MCP config for Claude Code, Cursor, VS Code, OpenCode and Codex. Open the repo in your agent and the tools are there.",
    points: {
      stdio: "MCP over stdio. No extra server, no port.",
      roles:
        "Same roles and validation as the web UI. Models reach only what your role allows.",
      connect:
        "Connect the install to your {{appName}} account and its agents run on our models.",
      help: "Every command documents itself: `vibe <command> --help`.",
    },
    configNote:
      "The `atlas` entry `bun i` writes, trimmed. The real file also has a `hermes` server and uses your clone's path.",
  },
  selfHost: {
    eyebrow: "Run it",
    title: "Three commands. No Docker.",
    intro:
      "The whole platform behind {{appName}}, on your machine. Clone, install, start. Setup finishes in the browser.",
    terminal: "Terminal",
    db: "Embedded Postgres (PGlite) by default. Point `DATABASE_URL` at your own Postgres when you outgrow it.",
    guide: "Full self-hosting guide",
  },
  framework: {
    eyebrow: "How it works",
    title: "Follow one endpoint.",
    intro:
      "The contact form of {{appName}}, trimmed but real. Three files, then it runs on every surface.",
    call: {
      cli: "CLI",
      mcp: "MCP",
      ai: "AI tool",
      cron: "Cron",
    },
    source: "Full source on GitHub",
    moreSurfaces: {
      webApi: "REST API",
      websocket: "WebSocket events",
      adminPanel: "Admin panel",
      vibeFrame: "Embeddable widget",
    },
    surfaces: {
      web: {
        title: "Web UI",
        body: "The form at the bottom of this page. Fields, validation and the success alert come from the definition.",
      },
      cli: {
        title: "CLI command",
        body: "`vibe contact-form`, one flag per field, help text built in.",
      },
      mcp: {
        title: "MCP tool",
        body: "Agents reach it over `vibe mcp` through the `execute-tool` tool. Input schema straight from Zod.",
      },
      ai: {
        title: "AI tool",
        body: "Models can call it. `requiresConfirmation` makes the user approve first.",
      },
      native: {
        title: "Native screen",
        body: "The Expo app renders the same widget with native inputs. Beta.",
      },
      cron: {
        title: "Cron job",
        body: "Any endpoint runs on a schedule. Same handler, no second code path.",
      },
    },
    maturity: {
      stable: {
        title: "In production",
        body: "{{appName}} uses TanStack Start for local development and Next.js for production. Web, CLI commands, MCP, AI tools, scheduled jobs, realtime and payments share one codebase.",
      },
      beta: {
        title: "Beta",
        body: "React Native screens, instance sync and remote skills are in beta.",
      },
      fork: {
        title: "Make the code yours",
        body: "Fork next-vibe and change any part of it. Framework updates come as Git commits, so you choose what to bring into your fork.",
        link: "Update your fork",
      },
      title: "What is stable, what is not",
    },
    steps: {
      define: {
        title: "Define it once",
        body: "Fields, Zod schemas, roles, errors and examples live in `definition.ts`. Every surface reads this file.",
      },
      implement: {
        title: "Write the logic",
        body: "Plain TypeScript in two files. The repository holds the logic, `route.ts` connects it to the definition.",
        points: {
          types: "Input and output types come from the definition.",
          noThrow: "No `throw`: every path returns `success()` or `fail()`.",
          db: "Queries run through Drizzle on the table in `db.ts`.",
          route:
            "`route.ts` maps each HTTP method to a handler. That is all it does.",
        },
      },
      call: {
        title: "Call it from anywhere",
        body: "`vibe gen` registers it. Same handler, same validation, same roles on every surface.",
      },
      add: {
        title: "Add your own",
        body: "A feature is a folder. Add one, run `vibe gen`, and it shows up on every surface. Delete it, and it is gone from all of them.",
      },
    },
    webLive: {
      open: "Open the live contact form",
      widget:
        "The same widget.tsx renders this form on the web, in the native app, and on CLI, MCP and AI surfaces.",
      badge: "Live",
      body: "Rendered from the definition. Send it and it reaches our team.",
    },
  },
  faq: {
    title: "Common questions",
    free: {
      q: "Is there a free API tier?",
      a: "No. The API unlocks with any plan, from {{subPrice}} a month, or with credits granted by our team. The free chat allowance does not unlock it.",
    },
    sdks: {
      q: "Which SDKs and tools work?",
      a: "The official OpenAI and Anthropic SDKs, any OpenAI-compatible library, and coding agents like Claude Code, Codex CLI, OpenCode, Aider, Cline and Continue. Change the base URL and the key.",
    },
    uncensored: {
      q: "Can I call uncensored models over the API?",
      a: "Yes. Confirm once on the API keys page that you are 18 or older, then call them like any other model. Abliterated models and UncensoredLM use the same endpoints.",
    },
    media: {
      q: "Images, voice, video and music too?",
      a: "Same key. `/v1/images`, `/v1/audio`, `/v1/videos` and `/v1/music` follow the OpenAI shapes where one exists. The API reference covers every endpoint.",
    },
    limits: {
      q: "What are the rate limits?",
      a: "No fixed rate limit. Each request is billed from your credits. Burst and concurrent-stream guards stop abuse. Upstream provider 429s pass through with a `Retry-After` header. Planning very high volume? Use the contact form below.",
    },
    selfHost: {
      q: "Is self-hosting free?",
      a: "Yes. The code is open source: MIT, with GPL-3.0 for the framework core. Bring your own provider keys, or connect the install to your {{appName}} account and pay for what you use.",
    },
    eyebrow: "FAQ",
  },
  code: {
    copy: "Copy",
    copied: "Copied",
    wrap: "Wrap lines",
    anthropic: "Anthropic",
    show: "Show code: {{name}}",
  },
  finalCta: {
    title: "Start with one endpoint.",
    subtitle:
      "Clone the repo, add a folder, run `vibe gen`. Or skip the setup and call the hosted API with one key.",
  },
};
