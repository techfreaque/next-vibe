/** Four fields: why they come, one day, one app the AI built for them. */
export const translations = {
  title: "Where does it get stuck?",
  metaTitle: "{{name}} for your line of work",
  metaDescription:
    "Trades, town hall, office and security team: which apps make the day easier, and what the AI adds to them.",
  pageTitle: "{{name}} for {{field}}",
  apps: "The apps you have open every day",
  day: "A day with it",
  built: "One sentence becomes your app",
  duties: "And what will the accountant say?",
  enquiry: "We would like to get to know {{name}}. Our field: {{field}}.",
  items: {
    trade: {
      name: "Trades",
      hook: "The note was in the van.",
      help: "Your people enter their hours on the phone. Nobody in the office types up notes any more.",
      text: "Job, material, hours, invoice: all in one place. On the phone too, even with cold fingers.",
      day: {
        first: {
          time: "06:45",
          text: "Your fitter checks the phone to see where to go today.",
        },
        second: {
          time: "09:30",
          text: "Cable is running low. The reorder is already there as a suggestion.",
        },
        third: {
          time: "13:10",
          text: "The customer wants two chargers after all. The office sends a new quote right away.",
        },
        fourth: {
          time: "16:50",
          text: "Task done, hours in, invoice out. Time to go home.",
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
      day: {
        first: {
          time: "07:30",
          text: "The lift maintenance contract speaks up before the deadline passes.",
        },
        second: {
          time: "10:00",
          text: "Yesterday's meeting becomes tasks. Each has a name and a date.",
        },
        third: {
          time: "11:20",
          text: "Someone asks for the bylaws. Type the name, there is the file.",
        },
        fourth: {
          time: "15:00",
          text: "Three leave requests, three approvals. Office gossip is faster, but less accurate.",
        },
      },
      sentence: "I want to know who has which key and when it comes back.",
      quote: "“I want to know who has which key.”",
      question: "Should I record the deposit too?",
      reply: "Yes, in euros.",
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
      help: "The contract hangs on the record. You ask, the AI finds it.",
      text: "For law firms, planners and everyone with more files than shelves.",
      day: {
        first: {
          time: "08:15",
          text: "“Which invoices are open?” The AI answers with the list.",
        },
        second: {
          time: "10:30",
          text: "The signed contract is right where everyone looks for it.",
        },
        third: {
          time: "14:00",
          text: "The software licence is about to renew. You are faster and cancel it.",
        },
        fourth: { time: "17:45", text: "Enter the hours, lights off." },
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
      name: "Security team",
      hook: "The audit report is in a drawer.",
      help: "Every finding becomes a task with a date and a name.",
      text: "Every finding gets a deadline and someone to look after it. Next year it is gone.",
      day: {
        first: {
          time: "08:00",
          text: "The audit report is in. Every finding becomes a task.",
        },
        second: {
          time: "11:00",
          text: "The AI reads the report with you and says what comes first.",
        },
        third: {
          time: "14:30",
          text: "The evidence is filed under documents. Let the auditors come.",
        },
        fourth: {
          time: "16:00",
          text: "A colleague leaves. You take them off the team, and their access ends.",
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
