export const translations = {
  meta: {
    title:
      "{{name}}: one program for the whole business. The AI adds what's missing.",
    description:
      "{{count}} apps for invoices, purchasing, stock, projects and staff. Need another? Describe it in a sentence and the AI builds it. One price for the whole team.",
    category: "Software for businesses and public offices",
  },
  nav: {
    label: "Main menu",
    apps: "Apps",
    industries: "Industries",
    prices: "Pricing",
    contact: "Get a quote",
    home: "Home page",
    toContent: "Skip to content",
    account: "Account",
  },
  hero: {
    title: "Go home\nwith a clear desk.",
    text: "Vibewerk is one program for the whole business: invoices, hours, stock, staff. Go on, pick up a note.",
    action: "Get a quote",
    price: "One price for the whole team, not per person",
  },
  /** An evening at the sample company. Each note opens the real app. */
  desk: {
    left: "{{count}} notes to go.",
    lastOne: "One to go.",
    clear: "That's everything.",
    evening: "Time to go home.",
    again: "Put the notes back",
    back: "Put the note back",
    /** The button that ends a finished job, and the note with it. */
    away: "Clear the note",
    yours: "What's on yours?",
    write: "Write it here.",
    send: "Get a quote for this",
    /** What lies on the desk of each company, the easiest first. */
    companies: {
      /** The evening on the start page. It is the trade company too. */
      start: {
        sample:
          "An evening at Whitfield Electric, a team of 12. All sample data.",
        notes: {
          reminder: {
            text: "Dr Marsh's practice still hasn't paid.",
            done: "Reminder sent.",
          },
          payment: {
            text: "Harbour Guest House has paid. Which invoice, though?",
            done: "Payment matched.",
          },
          cable: {
            text: "We're nearly out of cable.",
            done: "The order is drafted.",
          },
          leave: {
            text: "Lena would like time off.",
            done: "Lena can go.",
          },
        },
      },
      trade: {
        sample:
          "An evening at Whitfield Electric, a team of 12. All sample data.",
        notes: {
          signOff: {
            text: "Crown Hotel has signed off the hallway lights.",
            done: "Sign-off ticked off.",
          },
          extra: {
            text: "Nora Bennett wants a second wall charger.",
            done: "Extra quote sent.",
          },
          hours: {
            text: "15 hours aren't on any invoice.",
            done: "The draft invoice is ready.",
          },
          quoteToInvoice: {
            text: "The chargers at Lindley Motors are running. Nobody has billed them.",
            done: "Invoice sent.",
          },
        },
      },
      townHall: {
        sample:
          "An evening at Ashford Green town hall, a team of 12. All sample data.",
        notes: {
          quoteToInvoice: {
            text: "The brass band had its party. Nobody has billed it.",
            done: "Invoice sent.",
          },
          payment: {
            text: "Harbour Guest House has paid. What for, though?",
            done: "Payment matched.",
          },
          cable: {
            text: "We're nearly out of road salt.",
            done: "The order is drafted.",
          },
          leave: {
            text: "Susan Cole would like time off.",
            done: "Susan Cole can go.",
          },
        },
      },
      office: {
        sample:
          "An evening at Falconer Planning, a team of 12. All sample data.",
        notes: {
          reminder: {
            text: "Dr Marsh's practice still hasn't paid.",
            done: "Reminder sent.",
          },
          quoteToInvoice: {
            text: "The survey is finished. Nobody has billed it.",
            done: "Invoice sent.",
          },
          cable: {
            text: "We're nearly out of copy paper.",
            done: "The order is drafted.",
          },
          leave: {
            text: "Nora Field would like time off.",
            done: "Nora Field can go.",
          },
        },
      },
      security: {
        sample:
          "An evening at Wolfe IT Security, a team of 12. All sample data.",
        notes: {
          quoteToInvoice: {
            text: "The test at Lindley Motors is finished. Nobody has billed it.",
            done: "Invoice sent.",
          },
          payment: {
            text: "Harbour Guest House has paid. Which invoice, though?",
            done: "Payment matched.",
          },
          cable: {
            text: "We're nearly out of network cable.",
            done: "The order is drafted.",
          },
          leave: {
            text: "Julia Beck would like time off.",
            done: "Julia Beck can go.",
          },
        },
      },
    },
  },
  wall: {
    title: "{{count}} apps, ready to use.\nThe next one is yours.",
    text: "They all come with the price. Switch off the ones you don't need.",
    yours: { name: "Your app", question: "What's missing?" },
  },
  day: {
    letter: "Here's the reminder:",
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
  sample: {
    note: "Sample data",
    scheduleQuestion: "What do you do every day without being asked?",
    scheduleAnswer:
      "Every morning at 7 I go through your open tasks. This morning's check went through.",
    schedule: "Open tasks in the morning",
    contractQuestion: "When's the last day to cancel the phone contract?",
    contractAnswer: "{{date}}. After that, it renews.",
    invoiceQuestion: "Which invoices are still open?",
    invoiceAnswer:
      "One is overdue: {{invoice}}, {{customer}}, {{amount}}. The others still have time.",
  },
  yours: {
    get: "The AI builds",
  },
  talk: {
    message: "{{customer}} hasn't paid yet. Send a friendly reminder.",
    confirmed: "Reminder sent to {{customer}}, invoice attached.",
    again: "Try again",
    reminder:
      "Hello,\n\nOur invoice {{invoice}} for {{amount}} was due on {{due}}. I expect it just slipped through. Could you pay it by {{until}}?\n\nKind regards\n{{company}}",
    denied: "OK, I haven't sent anything.",
    finding: {
      message: "Remind {{name}} about the administrator accounts.",
      letter:
        "Hello {{name}},\n\none thing from the audit report is still open: {{task}}. It's due on {{due}}. Can you get it done by then?",
      confirmed: "Reminder sent to {{name}}.",
    },
  },
  tools: {
    tag: "Example",
    save: "Save",
    note: "Try it. Your entry disappears when you reload the page.",
    added: "Saved. It's in the list now.",
    pickDay: "Pick a day",
    saved: "Saved.",
    failed: "That didn't work.",
    keys: {
      list: "Keys out",
      until: "due back {{date}}",
      paid: "{{amount}} deposit",
      entries: {
        first: { key: "Town hall, side entrance" },
        second: { key: "Youth room", holder: "Music club" },
      },
      title: "Sign out a key",
      key: "Key",
      holder: "Who has it",
      back: "Due back",
      deposit: "Deposit",
      sample: { key: "Gym", holder: "Sports club" },
    },
    siteReport: {
      list: "Reports this week",
      worked: "{{hours}} hours",
      missing: "still missing: {{what}}",
      entries: {
        first: {
          site: "Harbour Guest House",
          material: "6 sockets",
          open: "two frames",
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
    calls: {
      list: "Calls to return",
      returns: "{{name}} calls back",
      until: "by {{date}}",
      entries: {
        first: { about: "Question about an invoice" },
        second: { about: "Wants to move a meeting" },
      },
      title: "Log a call",
      caller: "Who called",
      about: "What about",
      who: "Who calls back",
      due: "Call back by",
      sample: { about: "Wants a quote" },
    },
    snags: {
      list: "Snags before handover",
      until: "by {{date}}",
      entries: {
        first: { room: "Kitchen", what: "Switch cover" },
        second: { room: "Basement", what: "Labels in the fuse box" },
      },
      title: "Add a snag",
      room: "Room",
      what: "What's missing",
      who: "Who fixes it",
      due: "Done by",
      sample: { room: "Upstairs hall", what: "Smoke alarm" },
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
      title: "Log a vulnerability",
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
    title: "For your IT team.",
    text: "What runs where, what leaves the building, and how you can leave us.",
    source: "Read the source code on GitHub",
    drawing: {
      server: "Your server",
      stays: {
        database: "The database: every booking, every customer",
        files: "Every file and receipt",
        access: "Logins, rights and approvals",
      },
      asks: "Only if you use the AI",
      provider: "AI provider",
      gets: "To answer, it receives:",
      leaves: {
        question: "Your question",
        read: "What the AI looks up in your apps",
      },
    },
    items: {
      server: {
        title: "Server",
        text: "Every business gets its own server with its own database. The program runs there in Docker with PostgreSQL. We host it in Germany, or you use your own.",
      },
      models: {
        title: "What goes to the AI",
        text: "The models run with their providers. A provider sees the question and whatever the AI looks up to answer it. You choose which models are allowed.",
      },
      rights: {
        title: "Permissions",
        text: "You decide who can do what. The AI can never do more than the person asking it.",
      },
      ask: {
        title: "Approvals",
        text: "Action by action, you decide whether the AI has to ask first.",
      },
      budgets: {
        title: "Budgets",
        text: "Set a limit per day, week or month: one for everyone, or one for each person.",
      },
      export: {
        title: "Other software",
        text: "Anything you can do in the program, other software can do through its API. Your online shop can place orders, for example. We build that link in your setup hours.",
      },
      exit: {
        title: "Leaving",
        text: "You get the database and every file. The source code is open (GPL-3.0 for the core, MIT for the rest) and goes by the name next-vibe. With those two, you can run the system without us.",
      },
      contract: {
        title: "Data processing",
        text: "Before we receive any of your data, we sign a data processing agreement with you.",
      },
    },
  },
  duties: {
    title: "{{country}}: what works, and what doesn't yet.",
    general: "Tax, e-invoicing\nand moving over.",
    states: { full: "Works", partly: "Partly" },
    /** Under the title: which country the answers are for. */
    country: {
      own: "Where things stand today. Country: {{country}}.",
      general:
        "{{country}}: your tax rules aren't built in yet. This much works today.",
      other:
        "{{country}}: your tax rules aren't built in yet. What you see here applies to {{shown}}.",
      open: "Pick your country at the top to see what works there.",
      list: "Countries with their own tax rules so far: {{countries}}.",
    },
    items: {
      eInvoice: {
        DE: {
          title: "E-invoicing",
          text: "Your invoices go out as a ZUGFeRD PDF or as an XRechnung file. You can import both from your suppliers, even straight from an e-mail. Sending through Peppol isn't possible yet.",
        },
        AT: {
          title: "E-invoicing",
          text: "Your invoices go out as a PDF that carries the invoice data inside (ZUGFeRD), or as a Peppol file. You can import your suppliers' e-invoices too, even straight from an e-mail. You pass the files on yourself: sending through Peppol isn't possible yet.",
        },
        SK: {
          title: "eFaktúra",
          text: "VAT payers in Slovakia have to send each other e-invoices from {{from}}. {{name}} creates the file and imports the ones you receive. It can't deliver them: you still need a certified delivery service for that.",
        },
        XX: {
          title: "E-invoicing",
          text: "Your invoices go out as a PDF that carries the invoice data inside (Factur-X), or as a Peppol file. {{name}} doesn't report to government platforms such as KSeF in Poland or SdI in Italy. If your country requires that, tell us in your enquiry.",
        },
      },
      books: {
        DE_HGB: {
          title: "DATEV",
          text: "The SKR03 and SKR04 charts of accounts are built in. Your accountant gets entries, customers, suppliers and documents in DATEV format, and you import their closing entries afterwards. Go through the first handover together.",
        },
        AT_UGB: {
          title: "Bookkeeping",
          text: "An Austrian chart of accounts is built in, and the balance sheet and profit and loss follow the UGB layout. Your accountant gets the ledger as a CSV file. There's no BMD export. Go through the first annual accounts together.",
        },
        SK_MUJ: {
          title: "Bookkeeping",
          text: "The Slovak chart of accounts is built in, with year-end closing and the statements for small businesses. Supplier invoices can come from a POHODA export. Go through the first annual accounts with your accountant.",
        },
        IFRS: {
          title: "Bookkeeping",
          text: "You start with a general chart of accounts and adapt it to your country. It gives you a balance sheet and a profit and loss, which your accountant gets as CSV files. Your country's official chart isn't built in yet.",
        },
      },
      vat: {
        DE_USTVA: {
          title: "ELSTER",
          text: "{{name}} calculates your German VAT return, box by box. You get a file to upload to Mein ELSTER and submit it there yourself. For the annual return, you get the figures to type in.",
        },
        AT_UVA: {
          title: "VAT return (UVA)",
          text: "{{name}} calculates the figures for form U30, box by box. You type them into FinanzOnline yourself: there's no file to upload yet.",
        },
        SK_DPH: {
          title: "VAT return (DPH)",
          text: "{{name}} calculates your VAT return line by line, and you copy it into the form. The control statement comes as a file, checked against the official schema. You upload it to the tax office yourself.",
        },
        GENERIC: {
          title: "VAT return",
          text: "You enter your country's tax rates. {{name}} adds up what you charged and what you paid, by rate, for any period. You copy the figures into your tax return yourself. It can't calculate US sales tax by state and city.",
        },
      },
      audit: {
        GDPDU: {
          title: "GoBD",
          text: "Invoices are numbered in sequence. Once issued, they can be cancelled but not changed. For a tax audit, you export a whole year as files, along with a draft of the process documentation. We don't have an audit certificate.",
        },
        NONE: {
          title: "Tax audit",
          text: "Invoices are numbered in sequence. Once issued, they can be cancelled but not changed. For an audit, you hand over the ledger as a CSV file and the documents as PDFs. There's no export in your tax office's own format yet, and we don't have an audit certificate.",
        },
      },
      people: {
        RATES: {
          title: "Wages and travel",
          text: "Your payroll office calculates the wages, and you import the result. For business trips, {{name}} knows your country's daily allowance and mileage rate. Have your accountant check the rates once.",
        },
        NO_RATES: {
          title: "Wages and travel",
          text: "Your payroll office calculates the wages, and you import the result. For business trips, you enter what you actually spent: your country's daily allowances aren't built in yet.",
        },
      },
      move: {
        DE: {
          title: "Moving your data",
          text: "Bring your customers, suppliers and products over from lexoffice, sevdesk or an Excel list. You check every row before anything is saved, and you can undo the import. Account balances and bank statements can be imported as files too.",
        },
        AT: {
          title: "Moving your data",
          text: "Bring your customers, suppliers and products over from sevdesk or an Excel list. You check every row before anything is saved, and you can undo the import. Account balances and bank statements can be imported as files too.",
        },
        SK: {
          title: "Moving your data",
          text: "Bring your customers, suppliers and products over from an Excel list, and supplier invoices from POHODA. You check every row before anything is saved. Account balances and bank statements can be imported as files too.",
        },
        XX: {
          title: "Moving your data",
          text: "Bring your customers, suppliers and products over as an Excel or CSV list, whatever program they come from. You check every row before anything is saved, and you can undo the import. Account balances and bank statements can be imported as files too.",
        },
      },
    },
    /** Goes on behind the text about wages and travel. */
    holidays: {
      KNOWN:
        "Your country's public holidays are built in, so nobody loses leave over them.",
      NONE: "Your country's public holidays aren't built in yet, so you enter them yourself.",
    },
  },
  wish: {
    /** What people ask for. Each part in brackets becomes a field, in this order. */
    examples: {
      siteReport: {
        sentence:
          "Every evening I want my team to enter [where they were], [how long] and [what they fitted].",
        question: "Should they also note what's still to do?",
      },
      snags: {
        sentence:
          "Before handover I want every snag on one list: [which room], [what's missing] and [who fixes it].",
        question: "Should each one have a date?",
      },
      keys: {
        sentence:
          "I want to know [which key] is out, [who has it] and [when it's due back].",
        question: "Should I keep track of the deposit too?",
      },
      calls: {
        sentence:
          "For every call I want to know [who it was], [what it was about] and [who calls back].",
        question: "Should I add a date to call back by?",
      },
      weakness: {
        sentence:
          "For every vulnerability I want to know [which system], [how bad it is] and [what exactly is wrong].",
        question: "Should I give each one a deadline?",
      },
    },
    title: "One sentence.\nOne more app.",
    text: "Write down what's missing. The AI builds it, you try it out.",
    asks: "The AI has a question",
    yes: "Yes",
    no: "No",
    added: "Added.",
    left: "Fine, left out.",
    sample: "Ready-made example",
    own: "Write your own",
    how: "Your setup includes {{hours}} hours for this. After that it's {{price}} an hour, and only if you ask for it.",
  },
  job: {
    title: "Type it once.",
    text: "Lindley Motors says yes to the quote. The quote becomes the order, the order becomes the invoice. And when the money comes in, the program knows what it's for.",
    label: "One job, from quote to money",
    steps: {
      quote: "Quote",
      order: "Order",
      invoice: "Invoice",
      bank: "Money",
    },
    /** Where the sale stands, above each of the four screens. */
    state: {
      accepted: "Accepted",
      toInvoice: "Delivered, not billed yet",
      invoiced: "Delivered and billed",
      noInvoice: "Nobody has written it yet",
      sent: "{{number}} is out",
      noMoney: "The invoice comes first",
      arrived: "The money is in. Match it?",
      matched: "Paid and matched",
    },
    open: "Send the invoice yourself",
    openBank: "Match the money yourself",
    see: "Open the invoice",
    sent: "Invoice sent.",
    next: "See it on the page",
  },
  cost: {
    amount: "a month.\nFor all of you.",
    text: "Plus {{setup}}, once, to set it up. You pay for the AI as you use it, never more than the budget you set. Prices exclude VAT. Cancel any time, and it ends with the month.",
    term: "Cancel any time, to the end of the month",
    exit: {
      server: {
        title: "Your own server",
        text: "Your business gets its own server and its own database. The data is yours.",
      },
      word: {
        title: "You have the final say",
        text: "You decide what the AI has to ask you first. And it never shows people anything they aren't allowed to see.",
      },
      source: {
        title: "The source code is open",
        text: "If we ever close, your program keeps running. Any IT company can take it over.",
      },
    },
    includes: {
      install: {
        title: "Your own system",
        text: "Set up and ready, on our server or on yours.",
      },
      access: {
        title: "Logins for your team",
        text: "Everyone gets their own login and sees only what they should.",
      },
      hours: {
        title: "{{hours}} hours of work for you",
        text: "Use them to move your data, say, or to build your first app. After that it's {{price}} an hour excluding VAT, and only if you ask for it.",
      },
    },
    usage:
      "You pay for the AI as you use it, never more than the budget you set.",
    all: "See all prices",
  },
  prices: {
    metaTitle: "{{name}} pricing",
    text: "Three people or thirty, one app or all {{count}}: same price.",
    start: "{{price}} to get started.\nHere's what you get:",
    terms:
      "Excluding VAT, on our server. Cancel any time, and it ends with the month.",
    perMonthNet: "a month, excl. VAT",
    cloud: {
      name: "On our server",
      text: "A server just for your business. We set it up with you in person. Hosting, updates and maintenance are included.",
    },
    server: {
      name: "On your server",
      text: "Everything runs in your building. We set it up and maintain it. Only what the AI needs for an answer goes to the model provider.",
      cta: "Get a quote",
      enquiry: "We'd like to run {{name}} on our own server.",
    },
    self: {
      text: "Got your own IT people? The software behind {{name}} is open, so you can also set it up and run it yourself, for free.",
      cta: "More about the technology",
    },
    setup: "Setup, once",
    safety: {
      title: "What if …",
      items: {
        backup: {
          title: "the server goes down?",
          text: "If it's ours, we get it running again, at no extra cost. Your data comes back from the backup. Your quote says how often we make one and where we keep it. Before you start, we restore one to prove it works.",
        },
        help: {
          title: "something doesn't work?",
          text: "Send us an e-mail and we'll sort it out. We don't have a phone hotline.",
        },
        leave: {
          title: "you want to leave?",
          text: "Send us an e-mail, and it ends with the month. Want your data? You get all of it: the database and every file. We keep a copy for 90 days, then delete it.",
        },
        gone: {
          title: "{{name}} closes down?",
          text: "The source code is open and the data is yours. Any IT company can keep the program running for you.",
        },
      },
    },
    detailsTitle: "Anything else about the price?",
    details: {
      usage: {
        title: "What does the AI cost?",
        text: "You pay for what you use, never more than the budget you set.",
      },
      pay: {
        title: "How do I pay?",
        text: "We invoice you monthly. Pay by bank transfer or card. Your first month starts the day your system is ready.",
      },
      who: {
        title: "Who can sign up?",
        text: "Businesses and public offices. We don't sell to private individuals.",
      },
    },
  },
  contact: {
    /** What the page was about decides what it asks at the end. */
    about: {
      desk: {
        title: "What's still on your desk?",
        text: "One sentence will do. We'll e-mail you back with questions, or straight away with a quote.",
      },
      prices: {
        title: "What do you need?",
        text: "One sentence will do. We'll e-mail you back with questions, or straight away with a quote.",
      },
      technology: {
        title: "Anything left to ask?",
        text: "Ask us, or send this to your IT team first. We answer by e-mail.",
      },
    },
    direct: "Prefer e-mail?",
    reads: "The owner and Thea, our AI assistant, read your enquiry.",
    plain: "I'm interested in {{name}}. Please get in touch.",
    fields: {
      message: "Your sentence (optional)",
      name: "Your name",
      email: "Your e-mail address",
    },
    problems: {
      message: "The text is too long. Please shorten it.",
      name: "Please tell us your name.",
      email: "Please enter a valid e-mail address so we can reply.",
    },
    send: "Send enquiry",
    failed:
      "Your enquiry didn't get through. Please try again, or write to the address in the legal notice.",
    sent: {
      title: "Thank you. We've got it.",
      text: "We'll read it and reply by e-mail.",
    },
  },
  footer: {
    imprint: "Legal notice",
    privacy: "Privacy",
    technology: "Technology",
  },
  missing: {
    metaTitle: "Page not found",
    title: "This page\ndoesn't exist.",
    text: "It may have moved. All the apps and our prices are here:",
  },
  imprint: {
    title: "Legal notice",
    description: "Who runs {{name}}, and how to reach us.",
    provider: "Provider",
    contact: "Contact",
    responsible: "Responsible for the content",
  },
  privacy: {
    title: "Privacy",
    description: "What data this website processes, and why.",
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
