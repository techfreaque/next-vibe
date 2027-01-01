export const translations = {
  meta: {
    title: "{{name}}: say what you need. The AI builds the tool.",
    description:
      "AI platform for town halls, trades businesses, law firms and security teams. Build your own tools in your own words, on your server or ours. No price per user.",
    category: "Software for businesses and public offices",
  },
  nav: {
    label: "Main menu",
    places: "How it works",
    control: "For IT",
    prices: "Prices",
    contact: "Get in touch",
    home: "Go to the start page",
    toContent: "Skip to content",
    signIn: "Sign in",
    account: "Account",
  },
  hero: {
    title: "Say what you need.\nIt becomes your software.",
    text: "{{name}} is the AI platform for town halls, trades businesses, law firms and security teams. You describe a job in your own words, and the AI builds the tool for it.",
    cta: "Plan your first tool",
    note: "No price per user. The source code is open.",
  },
  ask: {
    caption: "The AI prepares. You approve.",
    sample: "Example with sample data",
    message: "“{{task}}” is finished. Mark the task as done.",
    confirmed: "Done. The task “{{task}}” is closed.",
    again: "Try again",
    denied: "All right, I changed nothing. The task stays open.",
  },
  places: {
    title: "In the browser, in the chat or all by itself",
    text: "Tasks, quotes, contracts and invoices come with {{name}}. Need something else? Just describe it. You can use every tool in four ways, shown here with the task list.",
    tabs: {
      browser: "In the browser",
      chat: "In the chat",
      schedule: "On a schedule",
      interface: "For other software",
    },
    notes: {
      browser: "Everyone sees the same list: who does what, and by when.",
      chat: "You ask, the AI uses the tool and answers.",
      schedule: "Every morning at 7, even when nobody thinks of it.",
      interface:
        "Your other software calls the tool directly, with its own login.",
    },
  },
  sample: {
    question: "Which tasks are still open?",
    answer:
      "Three tasks are open. The most urgent is “{{task}}”: Petra Lang is on it, due on Wednesday.",
    scheduleQuestion: "What runs automatically here?",
    scheduleAnswer:
      "One tool: “Open tasks in the morning”, every day at 7. Today it ran without an error.",
    schedule: "Open tasks in the morning",
  },
  cases: {
    pick: "Choose your field",
    say: "You say:",
    asksBack: "The AI asks back:",
    get: "The AI builds:",
    toSecurity: "See the Security Pack",
    groups: {
      office: {
        name: "Town hall",
        hook: "Who has which key?",
        sentence: "“I want to know who has which key and when it comes back.”",
        question: "“Should I record the deposit too?”",
        reply: "“Yes, in euros.”",
        tasks: {
          first: {
            title: "Bleed the heating in the kindergarten",
            project: "Buildings",
          },
          second: {
            title: "Fill the pothole in Station Road",
            project: "Roads",
          },
          third: {
            title: "Replace the lamp at the playground",
            project: "Parks",
          },
        },
        first: {
          title: "The minutes become a task list.",
          text: "Every decision gets a deadline and a name. Before the next meeting you see what is still open.",
        },
        second: {
          title: "On Monday the inbox is already sorted.",
          text: "Urgent mail is at the top, and every request has a draft reply. Nothing goes out until you send it.",
        },
      },
      trade: {
        name: "Trades",
        hook: "The daily report from the site",
        sentence:
          "“In the evening my people should enter where they were, for how long and what they fitted.”",
        question: "“Should they also report what is still missing?”",
        reply: "“Yes, then I can order it right away.”",
        tasks: {
          first: {
            title: "Connect the wall charger at the Bergers",
            project: "Electrics",
          },
          second: {
            title: "Replace radiators at Pension Huber",
            project: "Heating",
          },
          third: {
            title: "Order cable for Autohaus Lindner",
            project: "Purchasing",
          },
        },
        first: {
          title: "The quote is written on site.",
          text: "A photo and a voice message are enough for the draft. You check the prices and send it.",
        },
        second: {
          title: "Hours go straight to the job.",
          text: "“Two hours of fitting at the Bergers.” Your people do not have to write more than that.",
        },
      },
      firm: {
        name: "Law firm",
        hook: "New matters, properly recorded",
        sentence:
          "“For every new matter I need the client, the other side and the area of law.”",
        question: "“Should I also record when the claim expires?”",
        reply: "“Yes, always.”",
        tasks: {
          first: {
            title: "File the claim for Autohaus Lindner",
            project: "Sales law",
          },
          second: {
            title: "Request the file in the Huber case",
            project: "Building law",
          },
          third: {
            title: "Send the invoice to Monika Berger",
            project: "Billing",
          },
        },
        first: {
          title: "No notice period slips by.",
          text: "Every contract shows the last day to cancel, when it ends and what it costs a month.",
        },
        second: {
          title: "Ask your own files.",
          text: "The AI searches your documents and points to the passage that answers you.",
        },
      },
      security: {
        name: "Security team",
        hook: "Every vulnerability with a deadline",
        sentence:
          "“For every vulnerability: which system, how severe and what exactly.”",
        question: "“Should I add a deadline to each one?”",
        reply: "“Yes, or nobody gets to it.”",
        tasks: {
          first: {
            title: "Close the open port on the mail server",
            project: "January report",
          },
          second: {
            title: "Lock old administrator accounts",
            project: "January report",
          },
          third: {
            title: "Test restoring the database",
            project: "Emergency plan",
          },
        },
        first: {
          title: "No vulnerability is forgotten.",
          text: "You see what is open, who is working on it and what is already fixed. The history stays on record.",
        },
        second: {
          title: "Answers where other models refuse.",
          text: "For testing your own systems there is the Security Pack with uncensored models.",
        },
      },
    },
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
  check: {
    title: "The AI builds.\n{{name}} checks.",
    text: "When an AI writes software, it soon grows into a mess nobody can maintain. {{name}} prevents that.",
    steps: {
      build: {
        title: "Every tool is built the same way",
        text: "Know one and you find your way around them all.",
      },
      test: {
        title: "Checked automatically",
        text: "If the AI breaks a rule, it gets the error back and corrects it.",
      },
      run: {
        title: "Only then does it go live",
        text: "Nobody ever sees a tool that failed.",
      },
    },
  },
  control: {
    title: "IT has the last word",
    items: {
      rights: {
        title: "Permissions",
        text: "You decide who may use which tool. The AI never has more rights than the person it works for.",
      },
      budgets: {
        title: "Budgets",
        text: "You decide how much may be used per day, week or month, for everyone together or per person.",
      },
      ask: {
        title: "Approvals",
        text: "You decide for which tools the AI has to ask first, for example before it changes data.",
      },
      models: {
        title: "Models",
        text: "You choose which models are allowed, and you can limit them to processing in the EU. The model provider receives the question and what the AI reads to answer it.",
      },
      server: {
        title: "Server and data",
        text: "Our server is in Germany. Or you use your own, with Docker and PostgreSQL. You get the data processing agreement from us.",
      },
      exit: {
        title: "No lock-in",
        text: "The source code is open. You can keep running everything without us.",
      },
    },
  },
  security: {
    title: "Security Pack: for security teams only",
    text: "If you test your own systems, you need answers, not lectures. The Security Pack adds uncensored models. It is off by default, and only your administrators can switch it on.",
    cta: "Ask about the Security Pack",
    enquiry: "We want to use the Security Pack to test our own systems.",
  },
  prices: {
    title: "What it costs",
    net: "No VAT is added (§ 19 of the German VAT Act).",
    monthly: "{{price}} a month",
    once: "{{price}} once",
    firstYear: "First year, without AI usage",
    setup: "Setup, including {{hours}} hours for your adjustments",
    cloud: {
      name: "{{name}} Cloud",
      text: "Your own installation on our server, at yourname.{{domain}}. We set it up personally and write to you when it is ready.",
      monthly: "Operation and maintenance",
      cta: "Order {{name}} Cloud",
    },
    server: {
      name: "{{name}} on your server",
      text: "Platform and database run in your building, we set up and maintain them. Only what the AI needs for an answer goes to the model provider.",
      monthly: "Maintenance by us",
      cta: "Ask for a quote",
      enquiry: "We want to run {{name}} on our own server.",
    },
    self: {
      name: "Run it yourself",
      text: "With next-vibe, the open software behind {{name}}.",
      label: "You set up and run everything yourself",
      price: "free",
      cta: "View the source code",
    },
    usage:
      "AI usage comes on top: you pay for what you use, within your budgets.",
    pay: "You pay by bank transfer on invoice, by card or in cryptocurrency.",
    hour: "A simple tool is often built in half an hour. Further hours cost {{price}} each, only if you order them.",
  },
  contact: {
    title: "What takes your people the most time?",
    text: "Describe it in a few sentences. This is what happens next:",
    steps: {
      first: "A person reads your description.",
      second: "You get our questions by e-mail, or a quote right away.",
      third:
        "Once you say yes, we set everything up and build your first tool.",
    },
    direct: "Prefer e-mail?",
    hint: "Helpful for a quote: how many people will use it, and whether the server should be with you or with us.",
    fields: {
      message: "What is it about?",
      name: "Your name",
      email: "Your e-mail address",
    },
    problems: {
      message: "Please describe the work in at least one sentence.",
      name: "Please enter your name.",
      email: "Please enter a valid e-mail address so that we can answer.",
    },
    send: "Send enquiry",
    failed:
      "Your enquiry did not arrive. Please try again or write to the address in the legal notice.",
    sent: {
      title: "Your enquiry has arrived.",
      text: "A person reads it and answers you by e-mail.",
    },
  },
  footer: {
    imprint: "Legal notice",
    privacy: "Privacy",
    source: "Source code",
    language: "Language",
  },
  imprint: {
    title: "Legal notice",
    description: "Provider details of {{name}}.",
    provider: "Provider",
    contact: "Contact",
    responsible: "Responsible for the content",
    vat: "VAT",
    vatText: "No VAT is charged under § 19 of the German VAT Act (UStG).",
    relation: "{{name}} and unbottled.ai have the same operator.",
  },
  privacy: {
    title: "Privacy",
    description: "Which data this website processes, and why.",
    draft: "Draft. This text is reviewed before it is published.",
    controller: {
      title: "Controller",
    },
    visit: {
      title: "When you visit the page",
      text: "Our server processes your IP address to send you the page and to fend off attacks. It sets a cookie with a random browser ID and notes which page brought you here. We use no third-party analytics. The legal basis is our legitimate interest in a secure website (Art. 6(1)(f) GDPR).",
    },
    form: {
      title: "When you write to us",
      text: "We store your name, e-mail address and message to answer you and prepare a quote (Art. 6(1)(b) GDPR).",
    },
    hosting: {
      title: "Where the data is kept",
      text: "We rent our servers from Hostinger in data centres in Germany. Our mail server is in Switzerland, which is covered by an EU adequacy decision.",
    },
    rights: {
      title: "Your rights",
      text: "You can ask for access, correction, deletion, restriction and transfer of your data and object to its processing. You can complain to the Bavarian data protection authority (BayLDA) in Ansbach.",
    },
  },
};
