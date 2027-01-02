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
    account: "Account",
  },
  hero: {
    title: "Go home\nwith a clear desk.",
    text: "Invoices, hours, stock, staff: Vibewerk is one program for the whole business. Pick up a note.",
    action: "Ask for a quote",
    price: "One price for everyone, not per person",
  },
  /** An evening at the sample company. Each note opens the real app. */
  desk: {
    sample:
      "An evening at Whitfield Electric, 12 people. Example with sample data.",
    left: "{{count}} notes left.",
    lastOne: "One note left.",
    clear: "The desk is clear.",
    again: "Put the notes back",
    back: "Put the note back",
    yours: "And what is on yours?",
    notes: {
      reminder: {
        text: "Dr Marsh's practice hasn't paid.",
        done: "The reminder is out.",
      },
      payment: {
        text: "Harbour Guest House has paid. But which invoice?",
        done: "Bank and invoice agree.",
      },
      cable: {
        text: "The cable is running out.",
        done: "The draft order is ready.",
      },
      leave: {
        text: "Lena wants time off.",
        done: "Lena's leave is approved.",
      },
    },
  },
  wall: {
    title: "{{count}} apps are already here.\nThe next one is yours.",
    text: "All are included in the price. Switch off what you don't need.",
    yours: { name: "Your app", question: "What else do you need?" },
  },
  day: {
    letter: "Here is the reminder:",
    approve: "Looks good, send it",
    decline: "No, don't send it",
  },
  jobs: {
    names: {
      money: "Money",
      customers: "Customers",
      stock: "Stock and purchasing",
      people: "People",
      projects: "Projects and office",
    },
    all: "See all {{count}} apps",
  },
  trust: {
    title: "Everything stays\nin your hands.",
    promises: {
      data: {
        title: "Your data belongs to you.",
        text: "Every business has its own server with its own database. We provide it in Germany, or you use yours.",
      },
      ask: {
        title: "You have the last word.",
        text: "You decide what the AI needs your yes for. What an employee may not see, the AI does not show them either.",
      },
      leave: {
        title: "You can switch any month.",
        text: "You cancel to the end of the month. Ask, and you take everything with you: the database and all files. We keep them for another 90 days.",
      },
    },
    who: {
      title: "Who is behind it",
      text: "{{name}} is a small software business in {{place}}, {{country}}. The owner and our AI assistant Thea read your enquiry. The answer comes by e-mail.",
      without:
        "And if we are gone one day? Your program keeps running. The source code is open, your business has its own server, and the data belongs to you. Any IT company can take over.",
      imprint: "Legal notice",
      technology: "The technical details",
    },
  },
  sample: {
    note: "Example with sample data",
    scheduleQuestion: "What do you do every day without being asked?",
    scheduleAnswer:
      "Every morning at 7 I go through your open tasks. This morning everything worked.",
    schedule: "Open tasks in the morning",
    contractQuestion: "By when can we cancel the phone contract?",
    contractAnswer: "By {{date}}. After that the contract renews.",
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
      "Hello,\n\nOur invoice {{invoice}} for {{amount}} was due on {{due}}. It probably just slipped through. Please transfer the amount by {{until}}.\n\nKind regards\n{{company}}",
    denied: "All right, I sent nothing.",
    finding: {
      message: "Remind {{name}} about the administrator accounts.",
      letter:
        "Hello {{name}},\n\none item from the audit report is still open: {{task}}. It is due on {{due}}. Can you get it done by then?",
      confirmed: "The reminder to {{name}} is out.",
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
      sample: { key: "Gym", holder: "Sports club" },
    },
    siteReport: {
      list: "Reports this week",
      worked: "{{hours}} hours",
      missing: "still missing: {{what}}",
      entries: {
        first: {
          site: "Harbour Guest House",
          material: "3 radiators",
          open: "one thermostat",
        },
        second: {
          site: "Lindley Motors",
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
        site: "Bennett family",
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
      sample: { system: "Mail server", what: "Open port" },
    },
  },
  /** For the one who runs the servers. */
  technology: {
    metaTitle: "The technology behind {{name}}",
    title: "For your IT.",
    text: "What runs where, what leaves the building, and how you get out again.",
    source: "Read the source code on GitHub",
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
        text: "The database is yours and the source code is open (GPL-3.0 for the core, MIT for the rest), under the name next-vibe. With both, the system keeps running without us.",
      },
      contract: {
        title: "Data processing",
        text: "Before we receive any of your data, we sign a data processing agreement with you.",
      },
    },
  },
  duties: {
    title: "E-invoices, tax\nand moving in.",
    /** Under the title: which country the answers are for. */
    country: {
      own: "This is how it stands for: {{country}}.",
      general:
        "{{country}}: we have no tax rules made for it yet. This works today.",
      other:
        "{{country}}: we have no tax rules made for it yet. Below is how it stands for: {{shown}}.",
      open: "Choose your country at the top, and you see what works there.",
      list: "Made for so far: {{countries}}.",
    },
    items: {
      eInvoice: {
        DE: {
          title: "E-invoicing",
          state: "Yes",
          text: "Your invoices go out as a ZUGFeRD PDF or as an XRechnung file. You read in your suppliers' invoices in both formats, also from an e-mail attachment. Sending through Peppol is not there yet.",
        },
        AT: {
          title: "E-invoicing",
          state: "Yes",
          text: "Your invoices go out as a PDF that carries the invoice data inside (ZUGFeRD), or as a Peppol file. You read in your suppliers' e-invoices too, also from an e-mail attachment. You pass the files on yourself: sending through Peppol is not there yet.",
        },
        SK: {
          title: "eFaktúra",
          state: "In part",
          text: "VAT payers in Slovakia have to send each other e-invoices from {{from}}. {{name}} writes the file for it and reads in the ones you receive. It does not deliver them: for that you still need a certified delivery service.",
        },
        XX: {
          title: "E-invoicing",
          state: "In part",
          text: "Your invoices go out as a PDF that carries the invoice data inside (Factur-X), or as a Peppol file. {{name}} reports nothing to a government platform such as KSeF in Poland or SdI in Italy. If your country demands that, tell us in your enquiry.",
        },
      },
      books: {
        DE_HGB: {
          title: "DATEV",
          state: "Yes",
          text: "The SKR03 and SKR04 charts of accounts are in. Your accountant gets entries, customers, suppliers and documents as files in DATEV format. You import their closing entries afterwards. Check the first handover with your accountant.",
        },
        AT_UGB: {
          title: "Bookkeeping",
          state: "In part",
          text: "An Austrian chart of accounts is in, and balance sheet and profit and loss follow the layout of the UGB. Your accountant gets the ledger as a CSV file. There is no export in BMD format. Go through the first annual accounts together.",
        },
        SK_MUJ: {
          title: "Bookkeeping",
          state: "Yes",
          text: "The Slovak chart of accounts is in, with the closing of the year and the statements for small businesses. Received invoices come in from a POHODA export. Go through the first annual accounts with your accountant.",
        },
        IFRS: {
          title: "Bookkeeping",
          state: "In part",
          text: "You start with a general chart of accounts and change it to suit your country. Balance sheet and profit and loss come from it, your accountant gets them as CSV files. An official chart for your country is not in yet.",
        },
      },
      vat: {
        DE_USTVA: {
          title: "ELSTER",
          state: "Yes",
          text: "{{name}} works out the German VAT return with its box numbers. You get a file to upload in Mein ELSTER, and you send it from there yourself. For the yearly return you get the figures to enter.",
        },
        AT_UVA: {
          title: "VAT return (UVA)",
          state: "In part",
          text: "{{name}} works out the figures for form U30 with their box numbers. You type them into FinanzOnline yourself: there is no file to upload yet.",
        },
        SK_DPH: {
          title: "VAT return (DPH)",
          state: "Yes",
          text: "{{name}} works out the lines of the VAT return, and you copy them into the form. The control statement is a file checked against the official schema. You upload it to the tax office yourself.",
        },
        GENERIC: {
          title: "VAT return",
          state: "In part",
          text: "You enter the tax rates of your country. {{name}} adds up what you charged and what you paid, for each rate and any period. You carry the figures into the form of your tax office yourself. Sales tax by state and city, as in the USA, is not worked out.",
        },
      },
      audit: {
        GDPDU: {
          title: "GoBD",
          state: "In part",
          text: "Invoice numbers run in sequence. Nobody can change an issued invoice, only cancel it. For a tax audit you hand over a whole year as files, with a draft of the procedure documentation. We have no audit certificate.",
        },
        NONE: {
          title: "Tax audit",
          state: "In part",
          text: "Invoice numbers run in sequence. Nobody can change an issued invoice, only cancel it. For an audit you hand over the ledger as a CSV file and the documents as PDFs. An export in the format of your tax office is not there yet, and we have no audit certificate.",
        },
      },
      people: {
        RATES: {
          title: "Wages and travel",
          state: "In part",
          text: "Your payroll office works out the wages, you import the result. For business trips {{name}} knows the daily allowance and the rate per kilometre of your country. Have your accountant check the rates once.",
        },
        NO_RATES: {
          title: "Wages and travel",
          state: "In part",
          text: "Your payroll office works out the wages, you import the result. For business trips you enter the actual costs: the daily allowances of your country are not in yet.",
        },
      },
      move: {
        DE: {
          title: "Moving your data",
          state: "Yes",
          text: "Customers, suppliers and products come in from lexoffice, sevdesk or an Excel list. You see every row before anything is saved, and you can take the import back. Account balances and bank statements come in as files too.",
        },
        AT: {
          title: "Moving your data",
          state: "Yes",
          text: "Customers, suppliers and products come in from sevdesk or an Excel list. You see every row before anything is saved, and you can take the import back. Account balances and bank statements come in as files too.",
        },
        SK: {
          title: "Moving your data",
          state: "Yes",
          text: "Customers, suppliers and products come in from an Excel list, received invoices from POHODA. You see every row before anything is saved. Account balances and bank statements come in as files too.",
        },
        XX: {
          title: "Moving your data",
          state: "Yes",
          text: "Customers, suppliers and products come in from an Excel or CSV list, whatever program it is from. You see every row before anything is saved, and you can take the import back. Account balances and bank statements come in as files too.",
        },
      },
    },
    /** Goes on behind the text about wages and travel. */
    holidays: {
      KNOWN:
        "The public holidays of your country are in, so nobody uses up leave on them.",
      NONE: "The public holidays of your country are not in yet, you enter them yourself.",
    },
  },
  wish: {
    title: "Something missing?\nJust say it.",
    label: "Examples from four fields",
    builds: "The AI turns it into",
    own: "Describe your own",
    how: "The AI builds the app, and you try it out. The time for it comes off the {{hours}} hours included in the setup. Each further hour is {{price}}, and only if you order it.",
  },
  cost: {
    title: "One price.\nHowever many you are.",
    monthly: "a month, net, on our server",
    term: "Cancel any month",
    setup: "once, net, to get started. For that you get:",
    includes: {
      install: "Your own system, set up and ready",
      access: "Sign-ins and permissions for your people",
      hours:
        "{{hours}} hours for your wishes, such as moving your data or the first app of your own",
    },
    firstYear: "{{total}} in total for the first year, without AI.",
    yourServer: "On a server of your own it is {{price}} a month.",
    usage: "You pay for the AI by what you use, up to the budget you set.",
    all: "All prices",
    perHead: {
      title: "Per head, per month",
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
      text: "A server of its own, just for your business. We set it up personally. Running it, updates and maintenance are included.",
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
      cta: "More about the technology",
    },
    setup: "Setup, once",
    firstYear: "First year, without AI",
    safety: {
      title: "What if …",
      items: {
        backup: {
          title: "the server fails?",
          text: "If it is ours, we get it running again. That is included. Your data comes back from the backup: the quote says how often we make one and where it is stored. Before you start, we restore one as a test.",
        },
        help: {
          title: "something does not work?",
          text: "You write us an e-mail and we look after it. We have no phone hotline.",
        },
        leave: {
          title: "you want to stop?",
          text: "You can cancel any month, always to the end of that month. An e-mail is enough. Ask, and you take everything with you: the database and all files. We keep your data for another 90 days after the end, then we delete it.",
        },
        gone: {
          title: "{{name}} no longer exists?",
          text: "The source code is open and the data belongs to you. Any IT company can keep the program running for you.",
        },
      },
    },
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
        title: "How do I pay?",
        text: "On a monthly invoice, by bank transfer or by card. The first month starts on the day your system is ready.",
      },
      who: {
        title: "Who can become a customer?",
        text: "Businesses and public offices. We do not sell to private persons.",
      },
    },
  },
  contact: {
    title: "Tell us about\nyour business.",
    text: "Your name and e-mail address are enough. This is what happens next:",
    steps: {
      first: "We read your enquiry.",
      second: "You get our questions by e-mail, or a quote right away.",
      third:
        "Once you say yes, we set everything up and have the AI build your first app.",
    },
    direct: "Prefer e-mail?",
    arrived: "Your sentence is here. Just add your name and e-mail address.",
    hint: "Helps us with the quote: how many people will use it, and what takes most of your time today.",
    reads: "Our AI assistant Thea reads your enquiry too.",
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
    technology: "Technology",
  },
  missing: {
    metaTitle: "Page not found",
    title: "This page\ndoes not exist.",
    text: "It may have moved. You find all apps and the prices here:",
  },
  imprint: {
    title: "Legal notice",
    description: "Who runs {{name}} and how to reach us.",
    provider: "Provider",
    contact: "Contact",
    responsible: "Responsible for the content",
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
      text: "We rent our servers from Hostinger in data centres in Germany. Our mail server is at hosttech in Switzerland, which is covered by an EU adequacy decision. E-mails to addresses at Microsoft and Deutsche Telekom go out through Amazon SES in Sweden.",
    },
    storage: {
      title: "How long we keep it",
      text: "We delete error logs after 180 days. We delete your visitor record if you never wrote to us and have not been here for twelve months. Your enquiry is not deleted automatically, but as soon as you ask us to.",
    },
    rights: {
      title: "Your rights",
      text: "You can ask for access, correction, deletion, restriction and transfer of your data and object to its processing. You can complain to the Bavarian data protection authority (BayLDA) in Ansbach.",
    },
  },
};
