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
  items: {
    trade: {
      name: "Trades",
      hook: "The note was in the van.",
      help: "Your people enter their hours on the phone. Nobody in the office types up notes any more.",
      text: "Quote, order, hours, material, invoice: one job, from the office to the site.",
      things: {
        first: {
          title: "First the quote",
          text: "Autohaus Lindner gets it by e-mail and accepts it there. The quote becomes the order, nothing is typed twice.",
        },
        second: {
          title: "Then the hours",
          text: "Mehmet and Tim enter them on the phone, at Autohaus Lindner. Hours you have not billed yet stay on the list.",
        },
        third: {
          title: "Finally the invoice",
          text: "The one for Autohaus Lindner comes from the order or from the hours. When the money arrives, you match it here.",
        },
      },
      know: {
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
          text: "It does not read GAEB files or wholesale catalogues (DATANORM). There is no site measurement and no weekly planning board either. If you need one of them, say so in your enquiry.",
        },
      },
      sentence:
        "In the evening my people should enter where they were, for how long and what they fitted.",
      quote: "“My people should enter where they were and for how long.”",
      question: "Should they also report what is still missing?",
      reply: "Yes, then I can order it right away.",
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
    },
    townHall: {
      name: "Town hall",
      hook: "So who actually has the key?",
      help: "Keys, contracts and tasks are in one place, each with a name and a date.",
      text: "Decisions, contracts, keys: in a town hall exactly one person knows. And they are on holiday.",
      things: {
        first: {
          title: "Decisions become tasks",
          text: "Each has a name and a date. At the next meeting you know what is done.",
        },
        second: {
          title: "Leave without a circular",
          text: "Request it, approve it, done. You see at once who else is away.",
        },
        third: {
          title: "No bill gets lost",
          text: "Each one is here with supplier, amount and date. Only what is approved gets paid.",
        },
      },
      know: {
        first: {
          title: "E-invoices from your suppliers",
          text: "You read in XRechnung files, or take them straight from an e-mail attachment. The amount is already there.",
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
          title: "The next step for every file",
          text: "Who does what, and by when? It stands with the task and not in one colleague's head.",
        },
        second: {
          title: "Ask instead of searching",
          text: "Write what you want to know. The AI looks it up and shows where the answer comes from.",
        },
        third: {
          title: "The month goes to your accountant",
          text: "One download in DATEV format, with entries and documents. You see beforehand what is still missing.",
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
          text: "It does not work out statutory fees for German lawyers or architects, and the lawyers' mailbox beA is not connected.",
        },
      },
      sentence:
        "For every new matter I need the client, the other side and the area of law.",
      quote: "“For every case I need the other side and the limitation date.”",
      question: "Should I also record when the claim expires?",
      reply: "Yes, always.",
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
    },
    security: {
      name: "IT security",
      hook: "The audit report is in a drawer.",
      help: "Every finding becomes a task with a date and a name.",
      text: "Here every finding becomes a task with a deadline and a name. None of them waits for the next audit.",
      things: {
        first: {
          title: "Every finding becomes a task",
          text: "Who does it, by when, and how far along is it? One line tells you.",
        },
        second: {
          title: "Know what is open every morning",
          text: "The AI goes through the open tasks at 7. Nobody has to remember it.",
        },
        third: {
          title: "The AI asks before it acts",
          text: "You decide what it needs a yes for. Here it wants to send an e-mail and waits. Try it.",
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
