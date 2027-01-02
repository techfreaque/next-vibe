/** Each app: the question it answers, the answer in one line, three things. */
export const translations = {
  title: "{{count}} apps.\nAnd room for your own.",
  text: "They are all there from day one, at no extra cost. Switch off what you don't need.",
  metaTitle: "All {{name}} apps",
  metaDescription:
    "{{count}} apps for invoices, accounting, purchasing, stock, projects and staff. All included, for as many people as you like.",
  pageTitle: "{{app}}: {{question}}",
  /** Part of the projects app, but people look for it by this name. */
  hours: { name: "Hours", question: "Who was where, and for how long?" },
  /** On the button that opens the screen of the app to use it. */
  open: "Try it yourself",
  all: "All apps",
  worksWith: "Works with",
  duties: "Good to know",
  enquiry: "In the {{app}} app we are missing: ",
  /** Takes the place of the texts below where a country has its own rules. */
  country: {
    accounting: {
      DE_HGB: {
        title: "Give your accountant everything",
        text: "One download in DATEV format, with entries and documents. You see beforehand what is still missing.",
      },
    },
    tax: {
      DE_USTVA: {
        answer: "VAT from your own books, with the deadlines beside it.",
        title: "Work out the VAT return",
        text: "VAT collected, VAT paid, the difference. Plus the file you upload to the German tax portal.",
      },
      AT_UVA: {
        answer: "VAT from your own books, with the deadlines beside it.",
        title: "Work out the UVA",
        text: "VAT collected, VAT paid, the difference. Each figure carries its box number for FinanzOnline.",
      },
      SK_DPH: {
        answer: "VAT from your own books, with the deadlines beside it.",
        title: "Work out the VAT return",
        text: "VAT collected, VAT paid, the difference, line by line as in the form. Plus the control statement as a file.",
      },
    },
  },
  items: {
    businessDocuments: {
      question: "Who still owes you money?",
      answer: "Write invoices, keep an eye on them and follow up politely.",
      things: {
        first: {
          title: "See what is open",
          text: "Every invoice with its amount, due date and what is still missing. You spot the late ones right away.",
        },
        second: {
          title: "Send a friendly reminder",
          text: "The AI writes it. You read it over and say yes.",
        },
        third: {
          title: "Know what has been paid",
          text: "When money arrives, you match it to the invoice. If someone pays in parts, the rest stays open.",
        },
      },
    },
    bills: {
      question: "What do you have to pay this week?",
      answer: "All your suppliers' bills, from arrival to payment.",
      things: {
        first: {
          title: "Miss no bill",
          text: "Every supplier, every amount, every date. What falls due next is right there.",
        },
        second: {
          title: "Take it from the order",
          text: "Turn a purchase order into the bill without typing it again. If something does not match, you notice.",
        },
        third: {
          title: "Match the payments",
          text: "Every payment belongs to a bill. Here you see which one.",
        },
      },
    },
    bank: {
      question: "What was that payment for?",
      answer: "Where bank transactions meet their invoices.",
      things: {
        first: {
          title: "Import the statement",
          text: "Upload the file from your bank and go through the lines. Anything without a receipt stands out.",
        },
        second: {
          title: "Match money coming in",
          text: "A customer paid only part of it? Their invoice shows what is still missing.",
        },
        third: {
          title: "Explain money going out",
          text: "The wholesaler's bill is in, and it has been paid. Here you see both.",
        },
      },
    },
    accounting: {
      question: "What is left at the end?",
      answer: "Revenue, costs and profit from your posted records.",
      things: {
        first: {
          title: "See profit and loss",
          text: "For any period you pick. Cost centres show where the money goes.",
        },
        second: {
          title: "Match the bank transactions",
          text: "You go through the transactions and match them. That becomes your bookkeeping.",
        },
        third: {
          title: "Give your accountant everything",
          text: "The ledger goes out as a CSV file. Every receipt hangs on the bill it belongs to, so nobody has to ask you for it.",
        },
      },
    },
    tax: {
      question: "What does the tax office want now?",
      answer: "VAT from your own books, added up by rate.",
      things: {
        first: {
          title: "Add up the VAT",
          text: "VAT collected, VAT paid, the difference. You carry the figures into the form of your tax office.",
        },
        second: {
          title: "VAT from your invoices",
          text: "What you charge your customers is already counted.",
        },
        third: {
          title: "VAT from your suppliers' bills",
          text: "What your suppliers charge you is already in there too.",
        },
      },
    },
    expenses: {
      question: "Who paid for the diesel?",
      answer: "Expenses, business trips and the mileage log in one place.",
      things: {
        first: {
          title: "Get money back",
          text: "Diesel, drill bits, parking: hand in the receipt, get it approved, get paid back.",
        },
        second: {
          title: "Find card payments",
          text: "The petrol station is on the statement, the receipt is still missing. You see it here.",
        },
        third: {
          title: "Keep costs apart",
          text: "Vans, material, wages: the books show what costs how much.",
        },
      },
    },
    sales: {
      question: "Who has not answered your quote yet?",
      answer: "Quote, order, delivery, invoice: one thread.",
      things: {
        first: {
          title: "Follow up on quotes",
          text: "See who said yes and which quote runs out soon. Your customer accepts it straight from the e-mail.",
        },
        second: {
          title: "Bill what you delivered",
          text: "The order becomes the invoice. A deposit is taken off again on the final one.",
        },
        third: {
          title: "Check the stock before you promise",
          text: "You see what is free and what is already set aside for other orders.",
        },
      },
    },
    crm: {
      question: "Who should you call today?",
      answer: "Every enquiry with its stage, value and next date.",
      things: {
        first: {
          title: "Forget no enquiry",
          text: "From the first call to the order. You also see how much work is on the horizon.",
        },
        second: {
          title: "Know the customer already",
          text: "Address and payment terms sit with the contact. You do not type them again for the quote.",
        },
        third: {
          title: "Write down the next step",
          text: "Who gets in touch, and by when? That becomes a task with a name and a date.",
        },
      },
    },
    contacts: {
      question: "What was the supplier's name again?",
      answer: "Customers and suppliers, entered once, there everywhere.",
      things: {
        first: {
          title: "Enter it once",
          text: "Address, tax number and bank details in one place. Customers and suppliers each have their own list.",
        },
        second: {
          title: "Pick it in the order",
          text: "Quote and order use the same contact. You type nothing twice.",
        },
        third: {
          title: "Have it on the invoice",
          text: "The invoice takes name and address from there too.",
        },
      },
    },
    messenger: {
      question: "What's new today?",
      answer: "Notices from your apps, in one list.",
      things: {
        first: {
          title: "Hear about it in time",
          text: "When a contract is about to run out, it says so here before the deadline passes.",
        },
        second: {
          title: "Go straight to the contract",
          text: "The notice takes you directly to what it is about.",
        },
        third: {
          title: "Approve payments",
          text: "If a payment run is waiting for your yes, you get a notice.",
        },
      },
    },
    purchasing: {
      question: "Has the material been ordered?",
      answer: "Ask for prices, order, receive the goods, check the bill.",
      things: {
        first: {
          title: "Keep track of orders",
          text: "Every order with supplier, amount and delivery date.",
        },
        second: {
          title: "Order before you run out",
          text: "When an item drops below its minimum, it shows up here with quantity, supplier and price.",
        },
        third: {
          title: "Create the bill for it",
          text: "The order becomes the supplier's bill. No retyping.",
        },
      },
    },
    contracts: {
      question: "When is the last day to cancel?",
      answer: "Every contract with its term, notice date and monthly cost.",
      things: {
        first: {
          title: "See the deadlines",
          text: "The last day to cancel stands with the contract. So does what it costs you a month.",
        },
        second: {
          title: "Get reminded",
          text: "You get a notice before the deadline passes.",
        },
        third: {
          title: "Bill for maintenance",
          text: "Write what stays the same every month once. After that it runs as a recurring invoice.",
        },
      },
    },
    inventory: {
      question: "Is there enough cable left?",
      answer: "What is there, what is set aside and what is on its way.",
      things: {
        first: {
          title: "Know what you have",
          text: "In the store and in the van. What is set aside for a job no longer counts as free.",
        },
        second: {
          title: "Reorder in time",
          text: "When something runs low, it shows up here with quantity, supplier and price. All you do is order.",
        },
        third: {
          title: "Know what is on its way",
          text: "The order names the delivery date. Once the goods are here, you book them in.",
        },
      },
    },
    products: {
      question: "What does that cost again?",
      answer: "Items, services and prices, the same for everyone.",
      things: {
        first: {
          title: "Set prices once",
          text: "The hourly rate sits right next to the socket. Regulars can have their own price list.",
        },
        second: {
          title: "Use them in the order",
          text: "Pick the item, enter the quantity. The price is already there.",
        },
        third: {
          title: "See the stock with it",
          text: "For goods you also know how many are in the store.",
        },
      },
    },
    projects: {
      question: "Who does what, and by when?",
      answer: "Tasks with a name, a date and hours.",
      things: {
        first: {
          title: "Hand out the work",
          text: "Every task has a name and a date. Planned and used hours stand side by side.",
        },
        second: {
          title: "Record hours",
          text: "Your people enter them themselves, on the phone too. Nobody in the office types up notes any more.",
        },
        third: {
          title: "Bill the hours",
          text: "Open hours become a draft invoice. You check it, then it goes out.",
        },
      },
    },
    documents: {
      question: "Where is the delivery note?",
      answer: "Where it belongs: with the order or the bill.",
      things: {
        first: {
          title: "Find files",
          text: "Type the name, there is the file. The record it belongs to stands beside it.",
        },
        second: {
          title: "Keep receipts with the bill",
          text: "The delivery note hangs on the bill it belongs to.",
        },
        third: {
          title: "File what was signed",
          text: "The signed order confirmation hangs on the order, not on the pinboard.",
        },
      },
    },
    hr: {
      question: "Who is in on Monday?",
      answer: "Holidays, college days, new requests: you see who is away.",
      things: {
        first: {
          title: "Approve leave",
          text: "Request it, approve it, done. You see who is away before you plan the day.",
        },
        second: {
          title: "Know your people",
          text: "Job, department and start date in one list. You decide who may sign in.",
        },
        third: {
          title: "See the wages with it",
          text: "You import the run from your payroll office. Gross, net and open amount stand there month by month.",
        },
      },
    },
    payroll: {
      question: "What does your team cost a month?",
      answer: "The run from your payroll office, and what is still to be paid.",
      things: {
        first: {
          title: "Import the payroll run",
          text: "Upload the file from your payroll office instead of typing it in. Working out the wages stays their job.",
        },
        second: {
          title: "See wages beside your other costs",
          text: "In profit and loss they stand right below the material.",
        },
        third: {
          title: "Know who is on the team",
          text: "Who is new and who is leaving is in the staff list.",
        },
      },
    },
    aiChat: {
      question: "Where was that again?",
      answer:
        "Ask. The AI looks in your apps, answers, and does what you approve.",
      things: {
        first: {
          title: "Just ask",
          text: "Write the way you talk. The AI looks it up and shows where the answer comes from.",
        },
        second: {
          title: "You have the last word",
          text: "You decide where the AI has to ask first. Here it waits for your yes. Try it.",
        },
        third: {
          title: "What is due every morning",
          text: "What repeats itself runs on a schedule, even when nobody thinks of it.",
        },
      },
    },
  },
};
