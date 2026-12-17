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
    badge: "Open source since {{sinceYear}}",
    title: "Your own AI chat.",
    titleHighlight: "On the AI plan you already pay for.",
    subtitle:
      "Chats, agents and scheduled jobs run on your ChatGPT, Claude or Google plan at $0 per token. Uncensored models are one sign-in away.",
    ctaStart: "Download",
    ctaGithub: "View on GitHub",
    copyLink: "Copy the link for your computer",
    copied: "Copied. Open it on your computer.",
    ctaMeta:
      "Free for Windows, macOS and Linux. Ready in 5 to 15 minutes, about 5 GB.",
    noPlan:
      "No AI plan? Use an {{appName}} account with uncensored models, from {{subPrice}} a month",
    receipt: {
      caption:
        "Example owner receipt: {{cost}} in cash on your ChatGPT plan, {{value}} at API prices.",
      question:
        "Check my inbox every morning at {{time}} {{timezone}}. Flag what needs a reply and draft the answers for me.",
      answer:
        "I saved {{count}} replies in your mail Drafts folder. I’ll check again tomorrow at {{time}} {{timezone}}.",
      taskName: "Morning inbox review",
      taskPrompt:
        "Review unread mail received in the past 24 hours. Open messages when you need more context. Use the reply draft tool for messages that need an answer, and report how many drafts you saved.",
      drafts: {
        dentist: {
          subject: "Dentist appointment",
          snippet: "We need to move your appointment. Would next Tuesday work?",
          reply:
            "Thanks for letting me know. What times are available next Tuesday?",
        },
        school: {
          subject: "School trip volunteers",
          snippet:
            "Could you help on the school trip? Please let us know by Friday.",
          reply:
            "Thanks for asking. Could you tell me what hours you need volunteers for?",
        },
      },
    },
  },
  proof: {
    same: "The same code that runs {{appName}}",
    license: "MIT + GPL-3.0 (framework core)",
  },
  power: {
    eyebrow: "Pick your AI",
    title: "Bring the plan you have. Add what it lacks.",
    intro:
      "Each option works alone. Mix them on one instance and pick the model per chat.",
    shot: {
      alt: "The {{appName}} setup wizard, step 3: connect an AI provider",
      caption:
        "Setup wizard, step 3 of 3. It found Claude Code on this machine, so no API key is needed.",
    },
    plans: {
      title: "ChatGPT, Claude or Google",
      body: "The app starts the provider's own CLI on your machine. You sign in once, the CLI brings the models.",
      cli: "via {{cli}}",
      rows: {
        chatgpt: { account: "ChatGPT plan", cli: "Codex CLI" },
        claude: { account: "Claude plan", cli: "Claude Code" },
        google: {
          account: "Google account",
          cli: "Antigravity",
        },
      },
      cost: "$0 per token on these runs. Your plan's quota applies.",
      admin:
        "It runs the provider's own CLI, signed in as you. Only your admin login can use it.",
    },
    account: {
      badge: "Uncensored",
      title: "An {{appName}} account",
      body: "One sign-in in the setup wizard. Your instance gets the full catalog, uncensored models included. Model calls bill your credits.",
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
        body: "Under each answer: which plan or key paid, the cash cost and the list price.",
      },
      pace: {
        title: "Night jobs can't drain your week",
        body: "Background jobs get a daily share of each plan. What they skip today stays for later.",
      },
      reserve: {
        title: "Your own chats always have room",
        body: "Keep part of each plan for yourself. Background jobs stop before they touch it.",
      },
      override: {
        title: "Need more today? Lift the limit.",
        body: "Pause a plan, raise its daily share until midnight, or free the rest before the reset.",
      },
    },
    data: {
      title: "Your data lives on your instance.",
      body: "Your instance keeps its data in its own database, on your disk or your server.",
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
          calls:
            "Prompts and attachments you send to the model provider you choose",
          sync: "Items you choose to sync with another {{appName}} instance",
        },
      },
    },
  },
  suite: {
    eyebrow: "What you install",
    title: "A chat, an agent and the back office in one install.",
    intro:
      "One codebase, one database, one admin login. Everything below ships with the download.",
    link: "See the business suite",
    modules: { title: "Also in the install" },
    chat: {
      title: "AI chat",
      stat: "models with an {{appName}} account",
      body: "Mainstream, open and uncensored. Switch models mid-chat, the conversation stays.",
      rows: {
        memory: {
          label: "Memory and files",
          text: "Remembers across chats and can read, create and edit your files.",
        },
        browserDesktop: {
          label: "Browser and desktop",
          text: "Searches the web, drives its own browser and controls your desktop on Windows or Linux with KDE Wayland.",
        },
        media: {
          label: "Media",
          text: "Images, video and music in the same chat",
        },
      },
    },
    agent: {
      title: "Thea, the built-in agent",
      body: "Schedule recurring tasks in plain language. Thea can use your email, work over SSH and launch coding agents to edit code and run tests.",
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
      note: "Run a scheduled task here or on another instance you’ve connected. Thea reports back in chat.",
    },
    cards: {
      books: {
        title: "Accounting and ERP",
        body: "Ledger, invoices, bills, inventory and point of sale.",
      },
      customers: {
        title: "Customers",
        body: "CRM, newsletters, one inbox for email, SMS and WhatsApp.",
      },
      payments: {
        title: "Payments",
        body: "Stripe and crypto checkout, refunds included.",
      },
      build: {
        title: "Your own features",
        body: "One file becomes a page, a CLI command and an AI tool.",
      },
    },
  },
  downloadMobile:
    "The installer is a desktop app. Open this page on your computer to install.",
  start: {
    eyebrow: "For developers",
    title: "Three commands, then the browser.",
    intro:
      "Clone, install, run. The setup wizard opens at {{url}} on its own. No config files to edit.",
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
  },
  server: {
    title: "On a server",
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
      tokens: {
        q: "Do I pay again for tokens on my ChatGPT or Claude plan?",
        a: "No. A subscription run uses your plan's quota and records $0 cash cost. The receipt under the answer shows the share of your weekly quota when the CLI reports it.",
      },
      terms: {
        q: "Is it allowed to use my ChatGPT or Claude plan like this?",
        a: "The app runs the provider's own CLI (Codex, Claude Code or Antigravity), signed in with your account, as you would in a terminal. The provider's terms apply as usual. That is why only your admin login can use these plans.",
      },
      gpu: {
        q: "Do I need a GPU?",
        a: "No. The models run on the provider's servers: OpenAI, Anthropic, Google or the {{appName}} catalog. A normal laptop is enough.",
      },
      updates: {
        q: "How do I get updates?",
        a: "On your computer, the launcher has an Update button that pulls the latest code from GitHub. On a server, run `git pull`, then `vibe rebuild` for an update without downtime.",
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
    title: "Your own AI chat in 15 minutes.",
    subtitle:
      "Install it on your computer, connect your AI in the setup wizard, ask your first question.",
  },
  help: {
    title: "Stuck, or running it for a team?",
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
