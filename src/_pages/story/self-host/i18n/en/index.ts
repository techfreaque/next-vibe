export const translations = {
  meta: {
    title: "Self-host AI Chat with ChatGPT, Claude & Gemini",
    description:
      "Use your ChatGPT, Claude or Google account for self-hosted AI chat, sub-agents and scheduled jobs. Connect {{appName}} for uncensored models.",
    category: "Self-Host",
    imageAlt: "Self-host {{appName}} on your own machine",
    keywords:
      "self-host, self-hosted AI chat, next-vibe, {{appName}}, open source, private AI, local AI, uncensored AI, self-hosted accounting, open source ERP, self-hosted CRM",
  },
  hero: {
    badge: "Free and open source",
    title: "Your AI plans.",
    titleHighlight: "Your own chat.",
    subtitle:
      "Host your own AI chat and connect an {{appName}} account for uncensored models. Use Codex (ChatGPT), Claude Code (Claude) or Gemini (Google) on your existing account to run chats, sub-agents and scheduled jobs with no extra per-token charge on subscription runs.",
    ctaStart: "Download the installer",
    ctaGithub: "View on GitHub",
  },
  subscriptions: {
    heroCta: "See what each account runs",
    title: "Pick the account you have",
    intro:
      "Your instance runs the app and launches the CLI on your machine. The provider account you sign in with supplies the model and its quota.",
    table: {
      account: "Account",
      models: "Model and CLI",
      work: "What it runs",
      activities: "Chat, sub-agents, coding and scheduled jobs",
      rows: {
        chatgpt: {
          account: "ChatGPT plan",
          model: "GPT-6.2 Sol",
          cli: "Codex CLI",
        },
        claude: {
          account: "Claude plan",
          model: "Claude Haiku 5.5",
          cli: "Claude Code",
        },
        google: {
          account: "Google account",
          model: "Gemini 4 Neon",
          cli: "Antigravity",
        },
      },
    },
    setup: {
      title: "Connect your CLI account",
      steps: {
        login: {
          title: "Sign in on the host",
          body: "Install the CLI and sign in as the system user running the app. Use `codex login` for ChatGPT, sign in through Claude Code for Claude, or run `agy acp --login` for Google.",
        },
        wizard: {
          title: "Finish the setup wizard",
          body: "The wizard checks whether Claude Code is installed. It does not check any CLI sign-in. If you only want CLI models, skip the account and API key step.",
        },
        pick: {
          title: "Pick a model in chat",
          body: "Open a private chat as an admin and select a Codex, Claude Code or Antigravity Gemini model.",
        },
      },
      cta: "Download and set up your instance",
    },
    usage: {
      title: "See what each answer used",
      body: "Under the owner’s answer, the footer shows the source, the cost of the run ($0 on a subscription) and the observed change in weekly quota when it can be measured.",
      alt: "Codex subscription receipt under a chat answer. Run cost is zero dollars.",
      caption: "Atlas screenshot of a recorded Codex turn played back in chat.",
      pacing:
        "Set a pace and an owner reserve for each subscription. Unused allowance stays available later in the same quota window.",
    },
    limits:
      "These chat models require an admin login. The provider’s terms and quotas apply. We verified live runs through Claude Code, Codex and Gemini in Antigravity. OpenCode and Claude in Antigravity were tested with replay.",
  },
  subscriptionGuide: {
    meta: {
      title: "Use ChatGPT, Claude or Gemini in Your Own Chat",
      description:
        "Connect a ChatGPT or Claude subscription or a Google account to self-hosted AI chat. See the CLI login steps, quota rules and model access.",
    },
    title: "Use your AI subscription in your own chat",
    intro:
      "Already have ChatGPT, Claude or Google? Sign in to the matching CLI and choose its model on your self-hosted instance.",
    link: "Read the subscription setup guide",
    cta: "Compare accounts and set up",
    faqTitle: "Using your subscription",
    framework: "See how the agent loop works",
    faq: {
      chatgpt: {
        q: "Can I use a ChatGPT subscription in my own chat app?",
        a: "Yes. Install Codex CLI on the machine running the app. Run `codex login` and sign in with ChatGPT, then pick a Codex model as an admin in a private chat.",
      },
      claude: {
        q: "How do I use my Claude subscription?",
        a: "Install Claude Code and sign in on the host. The wizard checks whether Claude Code is installed. After setup, pick a Claude Code model from the model picker.",
      },
      gemini: {
        q: "How do I use Gemini with my Google account?",
        a: "Install Antigravity CLI on the host and run `agy acp --login`. Sign in with Google, then pick Gemini in Antigravity from the model picker.",
      },
      charges: {
        q: "Do I pay again for tokens?",
        a: "A subscription run uses your provider quota. The owner’s local wallet is not charged, and the footer records $0 in cash cost for that run. It shows a weekly quota change when the app can measure it.",
      },
      access: {
        q: "Can other users run these models?",
        a: "The chat model picker and run endpoint require an admin login for these routes. The usage policy stores per-user grants. Those grants do not remove the admin requirement for these chat models.",
      },
      models: {
        q: "Can I use uncensored models in the same chat app?",
        a: "Yes. Connect an {{appName}} account and choose an uncensored model from its catalog. Codex, Claude and Gemini remain subject to their own provider’s terms and model behavior.",
      },
    },
  },
  diagram: {
    link: "One sign-in",
    instance: {
      label: "Runs on your machine",
      title: "Your instance",
      points: {
        chats: "Chats, books and customers in your own Postgres",
        files: "Uploads and generated media on your disk",
        tools: "Thea, cron jobs and every AI tool",
        admin: "Your admin, your rules.",
      },
    },
    account: {
      label: "Runs on {{appName}}",
      title: "Your account",
      points: {
        models: "{{modelCount}} models, billed to your credits",
        keys: "Zero provider keys",
      },
    },
  },
  suite: {
    eyebrow: "What you install",
    title: "Far more than a chat app.",
    intro:
      "One codebase. One database. One admin. Every module ships in the same install.",
    link: "See the full business suite",
    cards: {
      ai: {
        title: "AI chat",
        body: "{{modelCount}} models, memory, web search and incognito chats. Images, video, music and speech.",
      },
      agents: {
        title: "An agent that works",
        body: "Thea, the built-in agent, runs tasks on a schedule and uses SSH, a browser and your email as tools.",
      },
      books: {
        title: "Accounting and ERP",
        body: "Double-entry ledger, invoices, bills, purchasing, inventory and point of sale.",
      },
      customers: {
        title: "Customers",
        body: "CRM with CSV import, newsletters with double opt-in, one inbox for email, SMS, Telegram and WhatsApp.",
      },
      payments: {
        title: "Payments",
        body: "Stripe and crypto checkout for subscription plans, with webhooks and refunds.",
      },
      build: {
        title: "Your own features",
        body: "One definition file becomes a web page, a CLI command, an MCP tool and an AI tool.",
      },
    },
  },
  start: {
    eyebrow: "For developers",
    title: "Prefer the terminal?",
    intro:
      "Clone, install, run. Three commands, then the browser takes over. No config files to edit.",
    terminal: {
      eyebrow: "In the terminal",
      title: "Start your instance",
      copyAll: "Copy all",
      copy: "Copy",
      copied: "Copied",
      rows: {
        clone: "Get the code",
        install: "Open the next-vibe folder in your terminal, then install",
        dev: "Start. Database and seed data set up on their own.",
      },
      facts: {
        docker: "No Docker",
        postgres: "No Postgres install",
        config: "No .env editing",
      },
    },
    prereqs: {
      summary: "New machine? Install git and Bun first",
      body: "Once per machine. You need git and Bun 1.4. Pick your system.",
      newTerminal: "Then open a new terminal, so git and bun are on your PATH.",
    },
    browser: {
      eyebrow: "In the browser",
      title: "The setup wizard does the rest",
      recommended: "Recommended",
      steps: {
        open: {
          title: "Open {{url}}",
          body: 'A fresh instance opens the setup wizard on its own. Click "Start setup".',
        },
        admin: {
          title: "Create your admin login",
          body: "Your email, your password. It replaces the built-in default. Security keys are already generated.",
        },
        ai: {
          title: "Use an existing AI account",
          body: "For a CLI subscription, sign in on the host and skip the hosted account step. To use the {{appName}} catalog, sign in with your {{appName}} account here.",
        },
        extras: {
          title: "Extras, when you need them",
          body: "Email, Stripe payments, S3 storage. All optional. Skip and come back later.",
        },
      },
      done: "Finish setup. Start chatting.",
    },
  },
  ai: {
    eyebrow: "Connect AI",
    title: "Connect more AI providers",
    intro:
      "Connect an {{appName}} account for its model catalog, including uncensored models, or bring a provider API key.",
    account: {
      badge: "Recommended",
      title: "Your {{appName}} account",
      body: "Sign in once in the setup wizard. Every chat runs on your instance, every model call runs on {{appName}} and bills your credits.",
      points: {
        models: {
          title: "{{modelCount}} models",
          body: "Mainstream, open and uncensored. Same lineup as {{appName}}.",
        },
        local: {
          title: "History stays local",
          body: "Threads are stored in your database. Only model calls go through {{appName}}. Thread sync is off unless you turn it on.",
        },
        sync: {
          title: "Your setup follows you",
          body: "Memories, documents, skills and favorites sync by default. One switch each.",
        },
        paid: {
          title: "Any purchase unlocks it",
          body: "A subscription or any credit pack. Up to three instances per account.",
        },
      },
      cta: "Create your {{appName}} account",
      pricing: "See plans",
    },
    keys: {
      title: "Your own provider keys",
      body: "No {{appName}} account. Paste a key in the same step and pay the provider directly.",
      providers: {
        openrouter: "OpenRouter",
        venice: "Venice AI",
        nanogpt: "NanoGPT",
      },
      cta: "Get an OpenRouter key",
    },
  },
  own: {
    eyebrow: "Your server, your rules",
    title: "Own the stack. Own the filter.",
    subtitle:
      "Your Postgres, your files, your logs. You pick the models and how much filtering sits between you and them.",
    cards: {
      api: {
        title: "Your API, too",
        body: "Every module is a CLI command and an MCP tool on your instance. Script it or point your agent at it.",
      },
      filter: {
        title: "Your filtering level",
        body: "Mainstream, open or uncensored models. You decide per skill and per thread. No policy team in the loop.",
      },
      code: {
        title: "Open code, no lock-in",
        body: "Same codebase as {{appName}}, public on GitHub. Read it, change it, fork it.",
      },
    },
  },
  server: {
    eyebrow: "Going live",
    title: "Put it on a server.",
    intro:
      "Same clone and install. Then a production build instead of the dev server.",
    terminalTitle: "On your server",
    rows: {
      start: "First start: production build",
      update: "After pulling changes: zero-downtime update",
    },
    points: {
      proxy: "Point Caddy or nginx at port 3000 for HTTPS.",
      env: "Same setup wizard on first visit. Prefer env vars? Set them in your deployment and restart.",
      connect:
        "Connect your {{appName}} account from the server, exactly like on your laptop.",
      db: "Embedded Postgres (PGlite) by default. Point DATABASE_URL at your own Postgres for production.",
    },
  },
  developers: {
    title: "Want to build on it?",
    body: "Every module is plain TypeScript in the repo. Fork it, extend it, or write your own.",
    cta: "See how next-vibe works",
  },
  help: {
    title: "Stuck, or running it for a team?",
    description:
      "Setup help, team installs, custom integrations. A human reads every message.",
  },
};
