/** Each app: the question it answers, the answer in one line, three things. */
export const translations = {
  title: "{{count}} apps.\nAnd room for your own.",
  text: "They’re all there from day one, at no extra cost. Switch off the ones you don’t need.",
  metaTitle: "All {{name}} apps",
  metaDescription:
    "{{count}} apps for invoices, accounting, purchasing, stock, projects and staff. All included, however many people you are.",
  pageTitle: "{{app}}: {{question}}",
  /** On the note or button that opens the app to use it. */
  open: "Try it yourself",
  all: "All apps",
  worksWith: "Works with",
  duties: "Good to know",
  enquiry: "We’re interested in the {{app}} app.",
  /** Takes the place of the texts below where a country has its own rules. */
  country: {
    accounting: {
      DE_HGB: {
        title: "Hand it all to your accountant",
        text: "One download in DATEV format, entries and documents included. It tells you first what’s still missing.",
      },
    },
    tax: {
      DE_USTVA: {
        answer: "VAT straight from your own books, next to its deadlines.",
        title: "Prepare the VAT return",
        text: "VAT collected, VAT paid, and the difference. Plus the file you upload to the German tax portal.",
      },
      AT_UVA: {
        answer: "VAT straight from your own books, next to its deadlines.",
        title: "Prepare the UVA return",
        text: "VAT collected, VAT paid, and the difference, each with its box number for FinanzOnline.",
      },
      SK_DPH: {
        answer: "VAT straight from your own books, next to its deadlines.",
        title: "Prepare the VAT return",
        text: "VAT collected, VAT paid, and the difference, line by line as on the form. Plus the control statement as a file.",
      },
    },
  },
  /** The note on the page of an app that lies on no desk. */
  notes: {
    cancel: {
      text: "The phone contract has to go.",
      done: "Cancellation noted. The letter still has to go out.",
    },
    cash: {
      text: "Sunrise Bakery paid in cash.",
      done: "Payment recorded.",
    },
    delivery: {
      text: "The cable is here. Is it all there, though?",
      done: "What arrived is in stock.",
    },
    expense: {
      text: "James paid for the diesel himself.",
      done: "Diesel approved.",
    },
    handover: {
      text: "The accountant is waiting for the books.",
      done: "The file for the accountant is ready.",
    },
    logHours: {
      text: "James was at Nora Bennett’s for 3 hours. It’s not logged yet.",
      done: "3 hours logged.",
    },
    newNumber: {
      text: "Northern Cable has a new number: {{phone}}.",
      done: "New number saved.",
    },
    nextCall: {
      text: "Hollow Farm Shop called. Before you forget …",
      done: "Call noted.",
    },
    payBill: {
      text: "Northern Cable has been paid. Only the bank knows.",
      done: "Marked as paid.",
    },
    price: {
      text: "The white socket is getting more expensive.",
      done: "The new price is set.",
    },
    vatReturn: {
      text: "The tax office is waiting for the VAT return.",
      done: "The file for ELSTER is ready.",
    },
  },
  items: {
    businessDocuments: {
      question: "Who still owes you money?",
      answer: "Write invoices, see who hasn’t paid and send a polite nudge.",
      things: {
        first: {
          title: "See what’s unpaid",
          text: "Every invoice with its amount, its due date and what’s still owed. The late ones stand out.",
        },
        second: {
          title: "Send a friendly reminder",
          text: "The AI writes it. You read it and say yes.",
        },
        third: {
          title: "Know what’s been paid",
          text: "When the money comes in, you match it to the invoice. Part payment? The rest stays open.",
        },
      },
    },
    bills: {
      question: "What do you have to pay this week?",
      answer:
        "All your suppliers’ bills, from the day they arrive to the day you pay.",
      things: {
        first: {
          title: "Never miss a bill",
          text: "Every supplier, every amount, every date. What’s due next is right there.",
        },
        second: {
          title: "Start from the order",
          text: "Turn a purchase order into the bill without typing it again. If the two don’t match, you’ll see it.",
        },
        third: {
          title: "Match your payments",
          text: "Every payment belongs to a bill. Here you see which.",
        },
      },
    },
    bank: {
      question: "What was that payment for?",
      answer:
        "Bank transactions on one side, invoices on the other. Here they meet.",
      things: {
        first: {
          title: "Import the statement",
          text: "Upload the file from your bank and go through it line by line. Anything without a receipt stands out.",
        },
        second: {
          title: "Match money coming in",
          text: "A customer only paid part of it? Their invoice shows what’s still owed.",
        },
        third: {
          title: "Explain money going out",
          text: "The wholesaler’s bill, and the payment for it. Here you see both.",
        },
      },
    },
    accounting: {
      question: "What’s left at the end?",
      answer: "Revenue, costs and profit, from the entries in your books.",
      things: {
        first: {
          title: "See profit and loss",
          text: "For any period you pick. Cost centres show where the money goes.",
        },
        second: {
          title: "Match the bank transactions",
          text: "Go through the transactions and match them. That’s your bookkeeping done.",
        },
        third: {
          title: "Hand it all to your accountant",
          text: "The ledger goes out as a CSV file. Every receipt is attached to its bill, so nobody has to ask you for it.",
        },
      },
    },
    tax: {
      question: "What does the tax office want now?",
      answer: "VAT straight from your own books, added up by rate.",
      things: {
        first: {
          title: "Add up the VAT",
          text: "VAT collected, VAT paid, and the difference. You copy the figures into your tax return.",
        },
        second: {
          title: "VAT from your invoices",
          text: "What you charge your customers is already counted.",
        },
        third: {
          title: "VAT from your suppliers’ bills",
          text: "So is what your suppliers charge you.",
        },
      },
    },
    expenses: {
      question: "Who paid for the diesel?",
      answer: "Expenses, business trips and the mileage log in one place.",
      things: {
        first: {
          title: "Get your money back",
          text: "Diesel, drill bits, parking: hand in the receipt, get it approved, get paid back.",
        },
        second: {
          title: "Track down card payments",
          text: "The petrol station is on the statement, but where’s the receipt? Here you see what’s missing.",
        },
        third: {
          title: "See what costs what",
          text: "Vans, materials, wages: the books keep them apart.",
        },
      },
    },
    sales: {
      question: "Who still hasn’t answered your quote?",
      answer: "Quote, order, delivery, invoice: one leads to the next.",
      things: {
        first: {
          title: "Follow up on quotes",
          text: "See who said yes, and which quote is about to run out. Your customer can accept straight from the email.",
        },
        second: {
          title: "Bill what you delivered",
          text: "The order becomes the invoice. Deposits come off the final one.",
        },
        third: {
          title: "Check the stock before you promise",
          text: "See what’s free and what’s already set aside for other orders.",
        },
      },
    },
    crm: {
      question: "Who should you call today?",
      answer: "Every enquiry with its stage, its value and the next date.",
      things: {
        first: {
          title: "Never lose an enquiry",
          text: "From the first call to the order. You also see how much work is on its way.",
        },
        second: {
          title: "Already know the customer",
          text: "Address and payment terms are saved with the contact, so you don’t type them again for the quote.",
        },
        third: {
          title: "Write down the next step",
          text: "Who gets in touch, and by when? That becomes a task with a name and a date.",
        },
      },
    },
    contacts: {
      question: "What was that supplier called again?",
      answer: "Customers and suppliers. Enter them once, use them everywhere.",
      things: {
        first: {
          title: "Enter it once",
          text: "Address, tax number and bank details in one place. Customers and suppliers each have their own list.",
        },
        second: {
          title: "Pick it for the order",
          text: "Quotes and orders use the same contact, so you never type it twice.",
        },
        third: {
          title: "Find it on the invoice",
          text: "Name and address are filled in there too.",
        },
      },
    },
    messenger: {
      question: "What’s new today?",
      answer: "News from all your apps, in one list.",
      things: {
        first: {
          title: "Hear about it in time",
          text: "When a contract is about to renew, you read it here before the deadline passes.",
        },
        second: {
          title: "Go straight to the contract",
          text: "One tap takes you to what it’s about.",
        },
        third: {
          title: "Approve payments",
          text: "If a payment run is waiting for your OK, you get a message.",
        },
      },
    },
    purchasing: {
      question: "Has anyone ordered the materials?",
      answer: "Get prices, order, take delivery, check the bill.",
      things: {
        first: {
          title: "Keep track of orders",
          text: "Every order with its supplier, amount and delivery date.",
        },
        second: {
          title: "Order before you run out",
          text: "When stock falls below your minimum, it shows up here with the quantity, supplier and price.",
        },
        third: {
          title: "Turn it into the bill",
          text: "The order becomes the supplier’s bill. Nobody types it again.",
        },
      },
    },
    contracts: {
      question: "When’s the last day to cancel?",
      answer:
        "Every contract with its term, its deadline and its monthly cost.",
      things: {
        first: {
          title: "See the deadlines",
          text: "The last day to cancel is right there with the contract. So is what it costs you a month.",
        },
        second: {
          title: "Get a reminder",
          text: "You get a message before the deadline passes.",
        },
        third: {
          title: "Bill for maintenance",
          text: "Write it once if it’s the same every month. From then on, it goes out as a recurring invoice.",
        },
      },
    },
    inventory: {
      question: "Have we got enough cable?",
      answer: "What’s there, what’s set aside and what’s on its way.",
      things: {
        first: {
          title: "Know what you have",
          text: "In the store and in the van. Whatever is set aside for a job no longer counts as free.",
        },
        second: {
          title: "Reorder in time",
          text: "When something runs low, it shows up here with the quantity, supplier and price. All you do is order.",
        },
        third: {
          title: "Know what’s on its way",
          text: "The order shows the delivery date. When the goods arrive, you add them to your stock.",
        },
      },
    },
    products: {
      question: "How much is that again?",
      answer: "Items, services and prices, the same for everyone.",
      things: {
        first: {
          title: "Set your prices once",
          text: "Your hourly rate sits right next to the socket. Regular customers can have their own price list.",
        },
        second: {
          title: "Use them in an order",
          text: "Pick the item, enter the quantity. The price fills itself in.",
        },
        third: {
          title: "See the stock too",
          text: "For goods, you also see how many are in the store.",
        },
      },
    },
    projects: {
      question: "Who’s doing what, and by when?",
      answer: "Tasks with a name, a date and the hours worked.",
      things: {
        first: {
          title: "Hand out the work",
          text: "Every task has a name and a date. Planned hours and hours worked are side by side.",
        },
        second: {
          title: "Log the hours",
          text: "Your team enters them, on the phone if they like. Nobody in the office has to type up notes.",
        },
        third: {
          title: "Bill the hours",
          text: "Unbilled hours become a draft invoice. You check it, then it goes out.",
        },
      },
    },
    documents: {
      question: "Where’s the delivery note?",
      answer: "Where it belongs: with its order or its bill.",
      things: {
        first: {
          title: "Find a file",
          text: "Type the name and there it is, along with the record it belongs to.",
        },
        second: {
          title: "Keep receipts with the bill",
          text: "The delivery note is attached to its bill.",
        },
        third: {
          title: "File what’s been signed",
          text: "The signed order confirmation is attached to the order, not pinned to the wall.",
        },
      },
    },
    hr: {
      question: "Who’s in on Monday?",
      answer: "Holidays, college days, new requests: you see who’s away.",
      things: {
        first: {
          title: "Approve time off",
          text: "Someone asks, you approve. You see who’s away before you plan the day.",
        },
        second: {
          title: "Know your people",
          text: "Job, department and start date in one list. You decide who can log in.",
        },
        third: {
          title: "See their pay too",
          text: "Import the payroll run from your payroll office. Gross, net and what’s still unpaid, month by month.",
        },
      },
    },
    payroll: {
      question: "What does your team cost a month?",
      answer:
        "The run from your payroll office, and what you still have to pay.",
      things: {
        first: {
          title: "Import the payroll run",
          text: "Upload the file from your payroll office instead of typing it in. Calculating the wages stays their job.",
        },
        second: {
          title: "See wages next to your other costs",
          text: "In your profit and loss, they’re right below materials.",
        },
        third: {
          title: "Know who’s on the team",
          text: "Who’s joining and who’s leaving: it’s in the staff list.",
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
          text: "Write the way you talk. The AI looks it up and shows you where it found the answer.",
        },
        second: {
          title: "You have the final say",
          text: "You decide where the AI has to ask first. Here it’s waiting for your yes. Try it.",
        },
        third: {
          title: "Every morning, what’s due",
          text: "Anything that repeats runs on a schedule, even when nobody remembers.",
        },
      },
    },
  },
};
