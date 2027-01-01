export const translations = {
  meta: {
    title: "{{name}}: software for the whole business. The AI builds the rest.",
    description:
      "{{count}} apps for invoices, purchasing, stock, projects and staff. Missing one? Describe it in a sentence and the AI adds it. One price for everyone.",
    category: "Software for businesses and public offices",
  },
  nav: {
    label: "Main menu",
    apps: "Apps",
    industries: "Industries",
    prices: "Prices",
    contact: "Get a quote",
    home: "Go to the start page",
    toContent: "Skip to content",
    language: "Choose language",
    account: "Account",
  },
  hero: {
    title: "One program\nfor the whole business.",
    text: "Invoices, stock, purchasing and hours in one place. For trades, offices and town halls. If something is missing, say so, and the AI adds it.",
    action: "Ask for a quote",
    price: "One price for everyone, not per person",
  },
  day: {
    title: "This usually gets left.",
    label: "Moments from a working day",
    letter: "Here is the reminder:",
    approve: "Looks good, send it",
    moments: {
      remind: {
        title: "Dr Vogel's practice hasn't paid.",
        text: "The AI writes the reminder. You read it over and approve it.",
      },
      stock: {
        title: "The cable is running low.",
        text: "See what is left, what is reserved and what is already on order.",
      },
      tasks: {
        title: "Who is going to Monika Berger?",
        text: "Every task has a name, a date and its hours.",
      },
    },
  },
  jobs: {
    title: "What you get done with it",
    names: {
      money: "Money",
      customers: "Customers",
      stock: "Stock and purchasing",
      people: "People",
      projects: "Projects",
    },
    all: "See all {{count}} apps",
  },
  trust: {
    title: "You can count\non this.",
    promises: {
      data: {
        title: "Your data belongs to you.",
        text: "Every business gets its own system. On our server in Germany or on yours.",
      },
      ask: {
        title: "You have the last word.",
        text: "You decide where it has to ask. It never sees more than the person it works for.",
      },
      leave: {
        title: "You are not tied to us.",
        text: "The source code is open. With your database, everything keeps running without us.",
      },
    },
    who: {
      title: "Who is behind it",
      text: "{{name}} is run by {{operator}}. Our AI assistant Thea reads your enquiry too. The answer comes by email.",
      imprint: "Name and address",
      source: "View the source code",
    },
  },
  /** The free place in the wall. */
  place: {
    name: "Your app",
    example: "I want to know who has which trailer right now.",
    examples: "For example:",
    empty: "Write in a few words what you are missing.",
  },
  questions: {
    title: "Seven o'clock.\nThe first questions are already here.",
    label: "Questions",
    open: "More about {{app}}",
  },
  sample: {
    note: "Example with sample data",
    scheduleQuestion: "What runs automatically here?",
    scheduleAnswer:
      "Just one: “Open tasks in the morning”, every day at 7. The last run had no errors.",
    schedule: "Open tasks in the morning",
    invoiceQuestion: "Which invoices are still open?",
    invoiceAnswer:
      "Three invoices are open. Only one is overdue: {{invoice}}, {{customer}}, {{amount}}.",
  },
  yours: {
    title: "Something missing?\nJust say so.",
    text: "No spec, no project. One sentence will do. What the AI builds looks like the rest and follows the same permissions.",
    pick: "Choose your field",
    say: "You say",
    asksBack: "The AI asks back",
    get: "The AI builds",
    checked:
      "Every app is checked automatically before you get it. If the check finds an error, the AI fixes it.",
  },
  talk: {
    title: "The AI does the work.\nYou sign it off.",
    label: "Ways to use the AI",
    tabs: {
      ask: "Approve",
      chat: "Ask",
      schedule: "On a schedule",
      interface: "Other software",
    },
    notes: {
      ask: "The AI writes, you read. Only then does it go out. Try it.",
      chat: "You ask, the AI looks it up and answers.",
      schedule: "Every morning at 7, even when nobody thinks of it.",
      interface:
        "Your online shop can create orders by itself. Nobody retypes them. We build the connection within your setup hours.",
    },
    message: "{{customer}} has not paid yet. Send a friendly reminder.",
    confirmed:
      "The reminder to {{customer}} is out, with the invoice attached.",
    again: "Try again",
    reminder:
      "Hello,\n\nour invoice {{invoice}} for {{amount}} was due on {{due}}. It probably just slipped through. Please transfer the amount by {{until}}.\n\nKind regards\n{{company}}",
    denied: "All right, I sent nothing.",
  },
  tools: {
    tag: "Example",
    save: "Save",
    note: "Try it. Your entry is gone when you reload the page.",
    added: "Saved. Your entry is now in the list.",
    pickDay: "Pick a day",
    saved: "Saved.",
    failed: "That did not work.",
    keys: {
      list: "Keys handed out",
      until: "back by {{date}}",
      paid: "{{amount}} deposit",
      entries: {
        first: { key: "Town hall, side entrance" },
        second: { key: "Youth room", holder: "Music club" },
      },
      title: "Hand out a key",
      key: "Key",
      holder: "Given to",
      back: "Back by",
      deposit: "Deposit in euros",
      sample: { key: "Gym, main entrance", holder: "Sports club" },
    },
    siteReport: {
      list: "Reports this week",
      worked: "{{hours}} hours",
      missing: "still missing: {{what}}",
      entries: {
        first: {
          site: "Pension Huber, heating",
          material: "3 radiators",
          open: "one thermostat",
        },
        second: {
          site: "Autohaus Lindner, workshop",
          material: "8 LED lights",
          open: "sign-off",
        },
      },
      title: "Daily report",
      site: "Site",
      hours: "Hours",
      material: "Material fitted",
      open: "Still missing",
      sample: {
        site: "Berger family, wall charger",
        material: "12 m cable",
        open: "the cover",
      },
    },
    matter: {
      list: "Current matters",
      against: "against {{name}}",
      expires: "expires on {{date}}",
      entries: {
        first: { area: "Building law" },
        second: { area: "Tenancy law" },
      },
      title: "New matter",
      client: "Client",
      opponent: "Other side",
      area: "Area of law",
      limitation: "Claim expires on",
      sample: { area: "Sales law" },
    },
    weakness: {
      list: "Open vulnerabilities",
      until: "fix by {{date}}",
      entries: {
        first: {
          system: "Directory service",
          what: "Old administrator accounts",
        },
        second: { system: "Web server", what: "Certificate about to expire" },
      },
      title: "Record a vulnerability",
      system: "System",
      severity: "Severity",
      what: "Description",
      due: "Fix by",
      levels: { high: "High", medium: "Medium", low: "Low" },
      sample: { system: "Mail server", what: "Port 8080 is open" },
    },
  },
  control: {
    title: "Your data. Your server.\nYour last word.",
    items: {
      server: {
        title: "Server",
        text: "With us, every business gets its own installation. Or you use your own server, with Docker and PostgreSQL.",
      },
      rights: {
        title: "Permissions",
        text: "You decide who may do what. The AI never has more rights than the person it works for.",
      },
      ask: {
        title: "Approvals",
        text: "You decide where the AI has to ask first.",
      },
      budgets: {
        title: "Budgets",
        text: "A limit per day, week or month. The same for everyone or a different one per person.",
      },
      models: {
        title: "Models",
        text: "You choose which ones are allowed. The provider gets the question and what the AI reads for it.",
      },
      exit: {
        title: "Leaving",
        text: "The source code is open. It keeps running without us.",
      },
    },
    contract:
      "Before we receive any of your data, we sign a data processing agreement with you.",
  },
  duties: {
    title: "E-invoicing? Yes.\nDATEV? Not yet.",
    items: {
      eInvoice: {
        title: "E-invoicing",
        state: "Yes",
        text: "Your invoices go out as a ZUGFeRD PDF or as an XRechnung file. You read in your suppliers' invoices in both formats, also from an email attachment. Sending through Peppol is not there yet.",
      },
      datev: {
        title: "DATEV",
        state: "Not yet",
        text: "The SKR03 and SKR04 charts of accounts are in, the DATEV interface is not. Your accountant gets the journal as a CSV file.",
      },
      elster: {
        title: "ELSTER",
        state: "In part",
        text: "{{name}} works out the German VAT return with its box numbers. You file it in ELSTER yourself.",
      },
      gobd: {
        title: "GoBD",
        state: "In part",
        text: "Invoice numbers run without gaps. Nobody can change an issued invoice, only cancel it. We have no audit certificate and no ready-made procedure documentation.",
      },
      till: {
        title: "Till with TSE",
        state: "Not yet",
        text: "The till has no TSE security module yet, so you may not take payments with it in Germany. Quotes and invoices are not affected.",
      },
      move: {
        title: "Moving your data",
        state: "Yes",
        text: "Customers, suppliers and products come in from lexoffice, sevdesk or an Excel list. You see every row before anything is saved, and you can take the import back. Account balances and bank statements come in as files too.",
      },
    },
  },
  wish: {
    title: "Something missing?\nSay it in one sentence.",
    label: "Examples from four fields",
    builds: "The AI turns it into",
    own: "Write your sentence",
  },
  cost: {
    title: "One price.\nHowever many you are.",
    monthly: "a month, net, on our server",
    setup: "once, net, to get started. For that you get:",
    includes: {
      install: "Your own system, set up and ready",
      access: "Sign-ins and permissions for your people",
      hours:
        "{{hours}} hours for your wishes, such as moving your data or the first app of your own",
    },
    usage: "You pay for the AI by what you use, up to the budget you set.",
    all: "All prices",
    compare: {
      title: "{{people}} people, per month",
      ours: "{{name}}, on our server",
      source: "Price list",
      note: "The makers' list prices on {{date}}, net, paid yearly, without setup and AI usage. Odoo costs {{first}} in the first year. The scope is not the same everywhere: both can do things {{name}} can't, and the other way round.",
    },
  },
  prices: {
    metaTitle: "{{name}} prices",
    title: "{{price}} a month.\nFor all of you.",
    text: "Three people or thirty, one app or all {{count}}: the price stays the same.",
    once: "Plus {{price}} once for the setup, with {{hours}} hours for your wishes. You pay for the AI by what you use. All prices are net.",
    all: "All prices",
    perMonth: "a month",
    perMonthNet: "a month, net",
    cloud: {
      name: "On our server",
      text: "Your own installation at yourname.{{domain}}. We set it up personally and keep it running.",
      cta: "Get a quote",
      enquiry: "We want to run {{name}} on your server.",
    },
    server: {
      name: "On your server",
      text: "Everything runs in your building, we set it up and maintain it. Only what the AI needs for an answer goes to the model provider.",
      cta: "Get a quote",
      enquiry: "We want to run {{name}} on our own server.",
    },
    self: {
      name: "On your own",
      text: "With next-vibe, the open software behind {{name}}. You set it up and run it yourself.",
      cta: "View the source code",
    },
    setup: "Setup, once",
    firstYear: "First year, without AI",
    detailsTitle: "Questions about the price?",
    details: {
      setup: {
        title: "What does the setup include?",
        text: "{{hours}} hours for what you are missing: your own apps, importing your data, connecting other software.",
      },
      hour: {
        title: "What if the hours run out?",
        text: "Each further one costs {{price}} net. Only if you order it.",
      },
      usage: {
        title: "What does the AI cost?",
        text: "You pay for what you use, up to the budget you set.",
      },
      pay: {
        title: "How do you pay?",
        text: "By bank transfer on invoice, by card or in cryptocurrency.",
      },
      who: {
        title: "Who can become a customer?",
        text: "Businesses and public offices. We do not sell to private persons.",
      },
    },
  },
  security: {
    title: "Security Pack",
    text: "If you test your own systems, you need answers, not lectures. That is what the uncensored models are for. Your administrators decide who may use them. Each of those people then switches them on.",
    cta: "Ask about the Security Pack",
    enquiry: "We want to use the Security Pack to test our own systems.",
  },
  contact: {
    title: "And what are you missing?",
    text: "Describe it in a few sentences. This is what happens next:",
    steps: {
      first: "We read what you are missing.",
      second: "You get our questions by e-mail, or a quote right away.",
      third: "Once you say yes, we set everything up and build your first app.",
    },
    direct: "Prefer e-mail?",
    arrived: "Your sentence is here. Just add your name and e-mail address.",
    hint: "Helpful for a quote: how many people will use it, and whether the server should be with you or with us.",
    fields: {
      message: "What is it about?",
      name: "Your name",
      email: "Your e-mail address",
    },
    problems: {
      message: "Please say in at least one sentence what you are missing.",
      name: "Please enter your name.",
      email: "Please enter a valid e-mail address so that we can answer.",
    },
    send: "Send enquiry",
    failed:
      "Your enquiry did not arrive. Please try again or write to the address in the legal notice.",
    sent: {
      title: "Your enquiry has arrived.",
      text: "We read it and answer you by e-mail.",
    },
  },
  footer: {
    imprint: "Legal notice",
    privacy: "Privacy",
    source: "Source code",
  },
  imprint: {
    title: "Legal notice",
    description: "Provider details of {{name}}.",
    provider: "Provider",
    contact: "Contact",
    responsible: "Responsible for the content",
    relation: "{{name}} and unbottled.ai have the same operator.",
  },
  privacy: {
    title: "Privacy",
    description: "Which data this website processes, and why.",
    controller: {
      title: "Controller",
    },
    visit: {
      title: "When you visit the page",
      text: "On your first visit our server creates a record: a random browser ID, your IP address and the country it belongs to, your browser, device and language, and the page you came from. We use it to protect the website from attacks and the form from abuse, and to see how visitors find us. That is our legitimate interest (Art. 6(1)(f) GDPR). We use no third-party analytics.",
    },
    cookies: {
      title: "Cookies",
      text: "Two cookies hold the browser ID and stay for up to ten years. One protects forms from forged requests and expires after a day. Others remember your language and country. There are no advertising cookies here.",
    },
    form: {
      title: "When you write to us",
      text: "We store your name, e-mail address and message, the time, and the page you sent the form from. We need this to answer you and prepare a quote (Art. 6(1)(b) GDPR).",
    },
    readers: {
      title: "Who reads your enquiry",
      text: "Your enquiry is stored in our database and goes by e-mail to two mailboxes on our mail server. One belongs to the operator, the other to our AI assistant Thea. When Thea reads it, the content goes to the provider of her language model in the USA, Anthropic or OpenAI.",
    },
    hosting: {
      title: "Where the data is kept",
      text: "We rent our servers from Hostinger in data centres in Germany. Our mail server is at hosttech in Switzerland, which is covered by an EU adequacy decision.",
    },
    storage: {
      title: "How long we keep it",
      text: "We delete error logs after 180 days. We delete visitor records after twelve months without a visit, and your enquiry as soon as you ask us to.",
    },
    rights: {
      title: "Your rights",
      text: "You can ask for access, correction, deletion, restriction and transfer of your data and object to its processing. You can complain to the Bavarian data protection authority (BayLDA) in Ansbach.",
    },
  },
};
