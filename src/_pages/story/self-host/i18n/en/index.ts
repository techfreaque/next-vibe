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
    title: "Your own AI chat.",
    titleHighlight: "On the AI plan you already pay for.",
    subtitle:
      "Chats, agents and scheduled jobs run on your ChatGPT, Claude or Google plan at $0 per token, on your laptop or server. Uncensored models from {{subPrice}} a month.",
    ctaStart: "Download the installer",
    ctaGithub: "View on GitHub",
    copyLink: "Copy the link for your computer",
    copied: "Copied. Open it on your computer.",
    ctaMeta: "Windows, macOS and Linux. Ready in 5 to 15 minutes, about 5 GB.",
    facts: {
      free: "Free to install",
      noKey: "No API key needed",
      uncensored: "Uncensored models, one sign-in away",
      data: "Chats stay in your own database",
    },
    receipt: {
      caption:
        "The grey line is the receipt only you see: $0 paid on your ChatGPT plan, {{value}} at API prices.",
      question:
        "My Postgres container restarts every night at 3:00 and the log says out of memory. The box has 4 GB. Where do I start?",
      answer:
        "3:00 points at a scheduled job, not at normal traffic. Check in this order:\n\n1. **What runs at 3:00.** `crontab -l` and `systemctl list-timers`. Backups and `VACUUM` jobs are the usual suspects.\n2. **Postgres memory settings.** With 4 GB, keep `shared_buffers` near 1 GB and `maintenance_work_mem` at 256 MB or less.\n3. **The container limit.** Without `mem_limit`, the kernel picks a victim. Set one so the job fails instead of the database.\n\nSend me the crontab and I'll find the job.",
    },
  },
  proof: {
    since: "Open source since {{sinceYear}} (next-vibe)",
    same: "The same code that runs {{appName}}",
    license: "MIT + GPL-3.0 (framework core)",
  },
  power: {
    ctaNote: "Install first, pick your AI in the setup wizard",
    eyebrow: "Pick your AI",
    title: "Bring the plan you have. Add what it lacks.",
    intro:
      "Each option works alone. Mix them on one instance and pick the model per chat.",
    plans: {
      title: "ChatGPT, Claude or Google",
      body: "The app starts the provider's own CLI on your machine. You sign in once, the CLI brings the models.",
      cli: "via {{cli}}",
      modelCount: "{{count}} models",
      signIn: "Sign in on the host",
      rows: {
        chatgpt: { account: "ChatGPT plan", cli: "Codex CLI" },
        claude: { account: "Claude plan", cli: "Claude Code" },
        google: {
          account: "Google account",
          cli: "Antigravity",
          note: "Antigravity also runs Claude models on your Google quota.",
        },
      },
      cost: "$0 per token on these runs. Your plan's quota applies.",
      admin:
        "Only your admin login can use these plans. The provider's terms apply.",
    },
    account: {
      badge: "Uncensored",
      title: "An {{appName}} account",
      body: "One sign-in in the setup wizard. Your instance gets the full catalog, uncensored models included. Model calls bill your credits.",
      points: {
        models: "Mainstream, open and uncensored models in one catalog",
        local: "Chats stay in your database. Chat sync is off by default.",
        sync: "Memories, documents, skills and favorites sync. One switch each.",
        paid: "Unlocks with any {{appName}} subscription or credit pack. Up to {{maxConnections}} instances per account.",
      },
      cta: "Get uncensored models from {{subPrice}}",
    },
    keys: {
      title: "Your own API keys",
      body: "No account with us. Paste a key in the wizard and pay the provider directly.",
      providers: {
        openrouter: "OpenRouter",
        venice: "Venice AI",
        nanogpt: "NanoGPT",
      },
    },
  },
  control: {
    eyebrow: "Stay in control",
    title: "Set the limits once. See the cost of every answer.",
    intro:
      "A plan's weekly quota runs out fast when agents work at night. Four controls keep it in check.",
    cards: {
      receipt: {
        title: "Every answer shows its cost",
        body: "Under each answer: which plan or key paid, the cash cost and the list price. Plus the share of your weekly quota, when the CLI reports it.",
      },
      pace: {
        title: "Night jobs can't drain your week",
        body: "Give background jobs a daily share of each plan. What they don't use today stays available until the reset.",
      },
      reserve: {
        title: "Your own chats always have room",
        body: "Keep part of each plan for yourself. Background jobs stop before they reach it.",
      },
      override: {
        title: "Need more today? Lift the limit.",
        body: "Pause a plan, raise the daily share until midnight, or let jobs use the rest before the reset.",
      },
    },
    data: {
      title: "What leaves your machine",
      local: {
        label: "Stays on your machine",
        points: {
          chats: "Chats, memories and uploads",
          books: "Books, customers and invoices",
          logs: "Logs, jobs and settings",
        },
      },
      remote: {
        label: "Goes out",
        points: {
          calls: "The prompt of each model call, to the provider you picked",
          sync: "Synced items, if you connect an {{appName}} account",
        },
      },
    },
  },
  suite: {
    eyebrow: "What you install",
    title: "A chat, an agent and the back office in one install.",
    intro:
      "One codebase, one database, one admin login. Everything below ships with the download.",
    link: "See the full business suite",
    chat: {
      title: "AI chat",
      stat: "models with an {{appName}} account",
      body: "Mainstream, open and uncensored. Switch models mid-chat, the conversation stays.",
      rows: {
        memory: {
          label: "Memory",
          text: "Remembers what you told it, across chats",
        },
        search: { label: "Web search", text: "Answers with current sources" },
        media: {
          label: "Media",
          text: "Images, video and music in the same chat",
        },
      },
    },
    agent: {
      title: "Thea, the built-in agent",
      body: "Give Thea a task and a schedule. Thea works with SSH, a browser and your email, then reports back in the chat.",
      jobs: {
        inbox: {
          when: "Daily 07:00",
          task: "Sort the inbox, draft the replies",
        },
        server: {
          when: "Nightly 03:30",
          task: "Check disk space and backups over SSH",
        },
        prices: {
          when: "Mon 09:00",
          task: "Compare competitor prices in the browser",
        },
      },
      note: "Examples. You write the task in plain words and pick the time.",
    },
    cards: {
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
        body: "Stripe and crypto checkout for what you sell, with webhooks and refunds.",
      },
      build: {
        title: "Your own features",
        body: "One definition file becomes a web page, a CLI command, an MCP tool and an AI tool.",
      },
    },
  },
  downloadMobile:
    "The installer is a desktop app. Open this page on your computer to install.",
  start: {
    eyebrow: "For developers",
    title: "Three commands, then the browser.",
    intro:
      "Clone, install, run. The setup wizard opens on its own. No config files to edit. On a server, swap the last command for a production build.",
    local: "On your laptop",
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
          title: "Connect your AI",
          body: "Using a CLI plan? Sign in on the host and skip this step. For uncensored models, sign in with your {{appName}} account here.",
        },
        extras: {
          title: "Extras, when you need them",
          body: "Email, Stripe payments, S3 storage. All optional. Skip and come back later.",
        },
      },
      done: "Finish setup. Start chatting.",
    },
  },
  server: {
    title: "Put it on a server",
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
  faq: {
    eyebrow: "Questions",
    title: "Before you install",
    items: {
      free: {
        q: "Is it really free?",
        a: "Yes. The code is public on GitHub: MIT, with GPL-3.0 for the framework core. You pay only for the AI you use: your ChatGPT, Claude or Google plan, your own API keys or {{appName}} credits.",
      },
      tokens: {
        q: "Do I pay again for tokens on my ChatGPT or Claude plan?",
        a: "No. A subscription run uses your plan's quota and records $0 cash cost. The receipt under the answer shows the share of your weekly quota when the CLI reports it.",
      },
      team: {
        q: "Can other users on my instance use my plan?",
        a: "Not in chat. The subscription models need an admin login. Other users chat with {{appName}} models or your API keys and pay with credits on your instance.",
      },
      uncensored: {
        q: "How do I get uncensored models?",
        a: "Connect an {{appName}} account in the setup wizard. Any {{appName}} subscription or credit pack unlocks the full catalog of {{modelCount}} models on your instance.",
      },
      requirements: {
        q: "What does it need to run?",
        a: "Windows 10 or 11, macOS or Linux with about 5 GB of disk. The installer fetches git, Bun and the app. Postgres is built in.",
      },
    },
  },
  final: {
    title: "Your own AI chat is one download away.",
    subtitle:
      "Download, connect your AI in the setup wizard, ask your first question. Your chats stay in your own database.",
  },
  help: {
    title: "Stuck, or running it for a team?",
    description:
      "Setup help, team installs, custom integrations. A human reads every message.",
    cta: "Write to us",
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
        a: "Yes. Install Codex CLI on the machine running the app. Run `codex login` and sign in with ChatGPT, then pick {{models}} as an admin in a private chat.",
      },
      claude: {
        q: "How do I use my Claude subscription?",
        a: "Install Claude Code and sign in on the host. The wizard checks whether Claude Code is installed. After setup, pick {{models}} from the model picker.",
      },
      google: {
        q: "How do I use my Google account with Antigravity?",
        a: "Install Antigravity CLI on the host and run `agy acp --login`. Sign in with Google, then pick {{models}} from the model picker.",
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
};
