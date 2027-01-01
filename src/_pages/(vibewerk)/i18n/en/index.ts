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
    morning: "Today at work",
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
      text: "{{name}} is a software business based in {{place}}, {{country}}. The operator and our AI assistant Thea read your enquiry. The answer comes by email.",
      imprint: "Legal notice",
      source: "View the source code",
      technology: "The technical details",
    },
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
    say: "You say",
    asksBack: "The AI asks back",
    get: "The AI builds",
  },
  talk: {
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
  /** For the one who runs the servers. */
  technology: {
    metaTitle: "The technology behind {{name}}",
    title: "For the person\nwho looks after the IT.",
    text: "What runs where, what leaves the building, and how you get out again.",
    items: {
      server: {
        title: "Server",
        text: "Every business gets its own installation with its own database. It runs in Docker with PostgreSQL, on our server in Germany or on yours.",
      },
      models: {
        title: "What goes to the AI",
        text: "The models run at their providers. A provider gets the question and what the AI reads for it. You choose which models are allowed.",
      },
      rights: {
        title: "Permissions",
        text: "You decide who may do what. The AI never has more rights than the person it works for.",
      },
      ask: {
        title: "Approvals",
        text: "For every action you decide whether the AI has to ask first.",
      },
      budgets: {
        title: "Budgets",
        text: "A limit per day, week or month. The same for everyone or a different one per person.",
      },
      export: {
        title: "Other software",
        text: "Whatever works in the program also works through its interface. Your online shop can create orders, for example. We build the connection in your setup hours.",
      },
      exit: {
        title: "Leaving",
        text: "The database is yours and the source code is open (GPL-3.0 for the core, MIT for the rest). With both, the system keeps running without us.",
      },
      contract: {
        title: "Data processing",
        text: "Before we receive any of your data, we sign a data processing agreement with you.",
      },
    },
  },
  duties: {
    title: "What your accountant\nwill ask.",
    items: {
      eInvoice: {
        title: "E-invoicing",
        state: "Yes",
        text: "Your invoices go out as a ZUGFeRD PDF or as an XRechnung file. You read in your suppliers' invoices in both formats, also from an email attachment. Sending through Peppol is not there yet.",
      },
      datev: {
        title: "DATEV",
        state: "Yes",
        text: "The SKR03 and SKR04 charts of accounts are in. Your accountant gets entries, customers, suppliers and documents as files in DATEV format. You read their closing entries back in. Test the first handover together.",
      },
      elster: {
        title: "ELSTER",
        state: "Yes",
        text: "{{name}} works out the German VAT return with its box numbers. You get a file to upload in Mein ELSTER, and you send it from there yourself. For the yearly return you get the figures to enter.",
      },
      gobd: {
        title: "GoBD",
        state: "In part",
        text: "Invoice numbers run in sequence. Nobody can change an issued invoice, only cancel it. For a tax audit you hand over a whole year as files, with a draft of the procedure documentation. We have no audit certificate.",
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
    perHead: {
      title: "What that is per head, per month",
      people: "{{people}} people",
      note: "The business always pays {{price}}. AI usage comes on top.",
    },
  },
  prices: {
    metaTitle: "{{name}} prices",
    title: "{{price}} a month.\nFor all of you.",
    text: "Three people or thirty, one app or all {{count}}: the price stays the same.",
    start: "{{price}} to start.\nFor that you get:",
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
      text: "You have IT people of your own? Then you can also set up and run the open software behind {{name}} yourself, free of charge.",
      cta: "See the source code",
    },
    setup: "Setup, once",
    firstYear: "First year, without AI",
    detailsTitle: "Questions about the price?",
    details: {
      hour: {
        title: "What if the {{hours}} hours are not enough?",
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
    title: "Tell us about\nyour business.",
    text: "Your name and email address are enough. This is what happens next:",
    steps: {
      first: "We read what you need.",
      second: "You get our questions by e-mail, or a quote right away.",
      third: "Once you say yes, we set everything up and build your first app.",
    },
    direct: "Prefer e-mail?",
    arrived: "Your sentence is here. Just add your name and e-mail address.",
    hint: "Helps us with the quote: how many people will use it, and what takes most of your time today.",
    plain: "I'm interested in {{name}}. Please get in touch.",
    fields: {
      message: "What should the program do for you? (optional)",
      name: "Your name",
      email: "Your e-mail address",
    },
    problems: {
      message: "The text is too long. Please shorten it.",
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
    technology: "Technology",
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
