/** Four fields: why they come, one day, one app the AI built for them. */
export const translations = {
  title: "Where does it get stuck?",
  metaTitle: "{{name}} for your line of work",
  metaDescription:
    "Trades, town hall, office and IT security: which apps make the day easier, and what the AI adds to them.",
  pageTitle: "{{name}} for {{field}}",
  apps: "The apps that go with it",
  know: "Good to know",
  notYet: "Not possible yet:",
  built: "One sentence, one question, your app",
  duties: "Accountant and moving your data",
  enquiry: "We would like to get to know {{name}}. Our field: {{field}}.",
  /** Takes the place of a fact below where a country has its own rules. */
  country: {
    DE: {
      trade: {
        first: {
          title: "You work for other builders?",
          text: "If your client owes the VAT in Germany (§ 13b), you pick that on the invoice. The required note is added for you. Deposits come off again on the final invoice.",
        },
        second: {
          title: "E-invoices are becoming mandatory",
          text: "Since 1 January 2027, German businesses with more than €800,000 revenue in the year before have to send e-invoices to business customers. Everyone else follows in 2028. {{name}} writes ZUGFeRD and XRechnung.",
        },
        missing: {
          title: "What it cannot do yet",
          text: "It does not read GAEB files or wholesale catalogues (DATANORM). There is no site measurement and no weekly planning board either. Your people enter their hours as a total per day, without start, end and breaks. If you need one of them, say so in your enquiry.",
        },
      },
      townHall: {
        first: {
          title: "E-invoices from your suppliers",
          text: "You read in XRechnung files, or take them straight from an e-mail attachment. The amount is already there.",
        },
      },
      office: {
        missing: {
          title: "What it cannot do yet",
          text: "It does not work out statutory fees for German lawyers or architects, and the lawyers' mailbox beA is not connected.",
        },
      },
    },
    SK: {
      trade: {
        second: {
          title: "E-invoices are mandatory now",
          text: "VAT payers in Slovakia have to send each other e-invoices from {{from}}. {{name}} writes the file. You still need a certified service that delivers it.",
        },
      },
    },
  },
  items: {
    trade: {
      name: "Trades",
      hook: "The note was in the van.",
      help: "Your people enter their hours on the phone. Nobody in the office types up notes any more.",
      text: "Quote, order, hours, material, invoice: one job, from the office to the site.",
      things: {
        first: {
          title: "First the quote",
          text: "Lindley Motors gets it by e-mail and accepts it there. The quote becomes the order, nothing is typed twice.",
        },
        second: {
          title: "Then the hours",
          text: "Mehmet and Tim enter them on the phone, at Lindley Motors. Hours you have not billed yet stay on the list.",
        },
        third: {
          title: "Finally the invoice",
          text: "The invoice to Lindley Motors comes from the order or from the hours. When the money arrives, you match it here.",
        },
      },
      know: {
        first: {
          title: "You work for other builders?",
          text: "If your client owes the VAT (reverse charge), you pick that on the invoice. The required note is added for you. Deposits come off again on the final invoice.",
        },
        second: {
          title: "Invoices a computer can read",
          text: "The PDF of every invoice carries its data inside. Your customer's software reads it without typing. Whether you have to send e-invoices depends on your country.",
        },
        missing: {
          title: "What it cannot do yet",
          text: "It does not read tender files or the price catalogues of wholesalers. There is no site measurement and no weekly planning board either. Your people enter their hours as a total per day, without start, end and breaks. If you need one of them, say so in your enquiry.",
        },
      },
      sentence:
        "In the evening my people should enter where they were, for how long and what they fitted.",
      quote: "“My people should enter where they were and for how long.”",
      question: "Should they also report what is still missing?",
      reply: "Yes, then I can order it right away.",
    },
    townHall: {
      name: "Town hall",
      hook: "So who actually has the key?",
      help: "Keys, contracts and tasks are in one place, each with a name and a date.",
      text: "Decisions, contracts, keys: in a town hall exactly one person knows. And they are on holiday.",
      things: {
        first: {
          title: "The council wants a new lamp",
          text: "The playground is dark. The decision becomes a task with a name and a date, and at the next meeting you know whether the lamp is up.",
        },
        second: {
          title: "Susan Cole wants a holiday",
          text: "Request it, approve it, done. The lamp is due before that. Whoever else is away is in the same list.",
        },
        third: {
          title: "The lamp is up, the bill is in",
          text: "Light & Line gets paid once the bill is approved. Until then it waits here, with its amount and date.",
        },
      },
      know: {
        first: {
          title: "E-invoices from your suppliers",
          text: "You read them in as a file, or take them straight from an e-mail attachment. The amount is already there.",
        },
        second: {
          title: "Where the data is",
          text: "On a system of your own with us in Germany, or on your server in the building. Before we receive any data, we sign a data processing agreement.",
        },
        missing: {
          title: "What it cannot do yet",
          text: "There is no link to municipal budget and treasury software, and no module for public tenders.",
        },
      },
      sentence: "I want to know who has which key and when it comes back.",
      quote: "“I want to know who has which key.”",
      question: "Should I record the deposit too?",
      reply: "Yes, with the amount.",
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
    },
    office: {
      name: "Office",
      hook: "It's in the contract. Which one, though?",
      help: "Every contract is in one list, with its partner and deadline. You ask, the AI looks it up.",
      text: "For law firms, planners and everyone with more files than shelves.",
      things: {
        first: {
          title: "It's in the contract. And that is here.",
          text: "Phone, copier, database: one list with partner, cost and deadline. No folder, no colleague to ask first.",
        },
        second: {
          title: "How long can we still get out?",
          text: "You ask when you can cancel the phone. The AI checks the list and shows where the answer comes from.",
        },
        third: {
          title: "The deadline speaks up by itself",
          text: "Before the phone contract renews, you get a message. Even in the week when nobody thinks of it.",
        },
      },
      know: {
        first: {
          title: "AI and professional secrecy",
          text: "The model provider gets your question and what the AI reads for it. You decide which models are allowed. Everything else runs without AI too.",
        },
        second: {
          title: "Billing by the hour",
          text: "You set the hourly rate per project, and differently for single hours if you like. Open hours become the draft invoice.",
        },
        missing: {
          title: "What it cannot do yet",
          text: "It does not work out fees set by law for lawyers or architects, and no court mailbox is connected.",
        },
      },
      sentence:
        "For every new matter I need the client, the other side and the area of law.",
      quote: "“For every case I need the other side and the limitation date.”",
      question: "Should I also record when the claim expires?",
      reply: "Yes, always.",
      contracts: {
        copier: {
          title: "Copier",
          partner: "Northside Office Supplies",
          news: "Copier: cancel by {{date}}",
        },
        database: {
          title: "Legal database",
          partner: "Law & Practice Press",
          news: "Legal database ends on {{date}}",
        },
      },
    },
    security: {
      name: "IT security",
      hook: "The audit report is in a drawer.",
      help: "Every finding becomes a task with a date and a name.",
      text: "Here every finding becomes a task with a deadline and a name. None of them waits for the next audit.",
      things: {
        first: {
          title: "A finding gets a name",
          text: "Old administrator accounts, says the audit report. Here Emre Kaya locks them, the date is next to it, and everyone sees how far along it is.",
        },
        second: {
          title: "At seven the AI takes a look",
          text: "Every morning it goes through what is open. If the accounts are still not locked, they are on the list.",
        },
        third: {
          title: "Then it reminds Emre Kaya",
          text: "The e-mail is written and waits for your yes. You decide what the AI has to ask for first. Try it.",
        },
      },
      know: {
        first: {
          title: "In your building if you like",
          text: "The system runs on your own server, or on one we run for you alone. The source code is open. Your team can read it before using it.",
        },
        second: {
          title: "Someone leaves the team",
          text: "You take them out, and their access to your company ends.",
        },
        missing: {
          title: "What it cannot do yet",
          text: "It does not read results from scanners by itself. Tell us which one you use, and we build the import.",
        },
      },
      sentence:
        "For every vulnerability: which system, how severe and what exactly.",
      quote: "“For every weakness: which system, how bad, by when.”",
      question: "Should I add a deadline to each one?",
      reply: "Yes, or nobody gets to it.",
      tasks: {
        first: {
          title: "Close the open port on the mail server",
          project: "Audit report",
        },
        second: {
          title: "Lock old administrator accounts",
          project: "Audit report",
        },
        third: {
          title: "Test restoring the database",
          project: "Emergency plan",
        },
      },
    },
  },
};
