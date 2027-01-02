/** Four fields: why they come, and one day there. */
export const translations = {
  apps: "Apps that go with it",
  open: "Try it yourself",
  know: "Good to know",
  duties: "Your accountant and your data",
  enquiry: "We’d like to see what {{name}} can do for us. We are: {{field}}.",
  /** Takes the place of a fact below where a country has its own rules. */
  country: {
    DE: {
      trade: {
        first: {
          title: "Subcontracting for other builders?",
          text: "If your client owes the VAT (§ 13b), select that on the invoice. The program adds the wording the law asks for. Deposits come off the final invoice.",
        },
        second: {
          title: "E-invoices are becoming mandatory",
          text: "Since 1 January 2027, German businesses that turned over more than €800,000 in the previous year have to send e-invoices to their business customers. Everyone else follows in 2028. {{name}} creates ZUGFeRD and XRechnung.",
        },
        missing: {
          title: "What it cannot do yet",
          text: "It imports DATANORM 4 and 5 catalogues, but not GAEB files. It doesn’t do site surveys yet either. If you need one of these, tell us in your enquiry.",
        },
      },
      townHall: {
        first: {
          title: "E-invoices from your suppliers",
          text: "Import XRechnung files, or take them straight from an email. The amount is filled in for you.",
        },
      },
      office: {
        missing: {
          title: "What it cannot do yet",
          text: "It can’t calculate statutory fees for German lawyers or architects (RVG, HOAI), and it doesn’t connect to the lawyers’ mailbox beA.",
        },
      },
    },
    AT: {
      trade: {
        second: {
          title: "Invoices software can read",
          text: "Every PDF invoice carries its own data, so your customer’s software can read it and nobody has to type it in. In Austria, e-invoices are only mandatory if you work for the federal government.",
        },
      },
    },
    SK: {
      trade: {
        second: {
          title: "E-invoices become mandatory",
          text: "VAT payers in Slovakia have to send each other e-invoices from {{from}}. {{name}} creates the file. You still need a certified service to deliver it.",
        },
      },
    },
  },
  items: {
    trade: {
      name: "Trades",
      /** Leads from the example on the start page to this page. */
      more: "More for the trades",
      pageTitle: "{{name}} for the trades",
      hook: "The note was in the van.",
      text: "Quote, order, hours, materials, invoice: one job in one place, from the office to the site.",
      things: {
        first: {
          title: "First the quote",
          text: "Lindley Motors gets it by email and says yes right there. The quote becomes the order, and nobody types it again.",
        },
        second: {
          title: "Then the hours",
          text: "Mehmet and Tim enter them on their phones, on site at Lindley Motors. Unbilled hours stay on the list until they go on an invoice.",
        },
        third: {
          title: "And then the invoice",
          text: "The order or the hours become the invoice to Lindley Motors. When the money comes in, you match it here.",
        },
      },
      know: {
        first: {
          title: "Subcontracting for other builders?",
          text: "If your client owes the VAT (reverse charge), select that on the invoice. The program adds the wording the law asks for. Deposits come off the final invoice.",
        },
        second: {
          title: "Invoices software can read",
          text: "Every PDF invoice carries its own data, so your customer’s software can read it and nobody has to type it in. Whether you have to send e-invoices depends on your country.",
        },
        missing: {
          title: "What it cannot do yet",
          text: "It can’t import tender files. It doesn’t do site surveys yet either. If you need one of these, tell us in your enquiry.",
        },
      },
    },
    townHall: {
      name: "Town hall",
      /** Leads from the example on the start page to this page. */
      more: "More for town halls",
      pageTitle: "{{name}} for town halls",
      hook: "So who actually has the key?",
      text: "Decisions, contracts, keys: in every town hall, exactly one person knows. And that person is on holiday.",
      things: {
        first: {
          title: "The council votes for a new lamp",
          text: "The playground is too dark. The vote becomes a task with a name and a date. At the next meeting, you can say whether the lamp is up.",
        },
        second: {
          title: "Susan Cole would like a holiday",
          text: "She asks, you approve, done. The lamp is due before she goes, and the same list shows who else is away.",
        },
        third: {
          title: "The lamp is up, and here’s the bill",
          text: "Light & Line gets paid once you approve it. Until then it waits here, with the amount and the due date.",
        },
      },
      know: {
        first: {
          title: "E-invoices from your suppliers",
          text: "Import the file, or take it straight from an email. The amount is filled in for you.",
        },
        second: {
          title: "Where your data lives",
          text: "On a system of your own with us in Germany, or on your own server in the building. We sign a data processing agreement before we receive any of it.",
        },
        missing: {
          title: "What it cannot do yet",
          text: "It doesn’t connect to municipal budget and treasury software, and there’s no module for public tenders.",
        },
      },
    },
    office: {
      name: "Office",
      /** Leads from the example on the start page to this page. */
      more: "More for offices",
      pageTitle: "{{name}} for offices",
      hook: "It’s in the contract. Which one, though?",
      text: "For planners, agencies, law firms and everyone else with more files than shelves.",
      things: {
        first: {
          title: "It’s in the contract. Right here.",
          text: "Phone, copier, database: one list with the partner, the cost and the deadline. No folders, and nobody you have to ask first.",
        },
        second: {
          title: "When can we get out of it?",
          text: "You ask when you can cancel the phone. The AI checks the list and shows you where it found the answer.",
        },
        third: {
          title: "The deadline finds you",
          text: "You get a message before the phone contract renews. Even when nobody remembers.",
        },
      },
      know: {
        first: {
          title: "What the AI gets to see",
          text: "The model provider sees your question and whatever the AI looks up to answer it. You decide which models are allowed. Everything else works without the AI.",
        },
        second: {
          title: "Billing by the hour",
          text: "Set the hourly rate for each project, or for single hours if you like. Unbilled hours become a draft invoice.",
        },
        missing: {
          title: "What it cannot do yet",
          text: "It can’t calculate statutory fees for lawyers or architects, and it doesn’t connect to court mailboxes.",
        },
      },
    },
    security: {
      name: "IT security",
      /** Leads from the example on the start page to this page. */
      more: "More for IT security",
      pageTitle: "{{name}} for IT security",
      hook: "The audit report is in a drawer.",
      text: "Here, every finding becomes a task with a name and a deadline. Nothing sits there until the next audit.",
      things: {
        first: {
          title: "Every finding gets an owner",
          text: "The audit report says: old administrator accounts. Emre Kaya has to lock them. The date is right there, and everyone can see how far along it is.",
        },
        second: {
          title: "At seven, the AI checks",
          text: "Every morning it goes through what’s open. If the accounts still aren’t locked, they’re on the list.",
        },
        third: {
          title: "Then it reminds Emre Kaya",
          text: "The email is written and waiting for your OK. You decide what the AI has to ask you first. Try it.",
        },
      },
      know: {
        first: {
          title: "In your own building, if you like",
          text: "It runs on your own server, or on one we run just for you. The source code is open, so your team can read it before they use it.",
        },
        second: {
          title: "Someone leaves the team",
          text: "Remove their login, and their access to all your data ends with it.",
        },
        missing: {
          title: "What it cannot do yet",
          text: "It doesn’t import scanner results on its own. Tell us which scanner you use, and we’ll build the import.",
        },
      },
    },
  },
  own: {
    trade: {
      title: "One day on site.",
      text: "Who goes where is settled on Friday. How long it took is written down by evening.",
      office: "At the office",
      plan: {
        when: "On Friday",
        title: "The week is planned.",
        text: "Booked twice or on leave? It shows in red, before anyone stands around waiting.",
      },
      start: {
        title: "{{name}} knows where to go.",
        text: "His week is on his phone. Today: {{customer}}, until {{until}}.",
      },
      end: {
        title: "Clock off.",
        text: "Start, finish, break. The program works out that it makes {{hours}} hours.",
      },
      pause: {
        title: "Forgot the break?",
        text: "After more than {{hours}} hours of work, the law asks for a {{minutes}}-minute break. If it’s missing, the program says so.",
      },
      open: {
        title: "No hour gets lost.",
        text: "Whatever isn’t on an invoice yet stays on the list.",
      },
    },
    office: {
      title: "Every contract has\na last day.",
      text: "Miss it and you keep paying. The program works it out and tells you in time.",
      by: "Cancel by {{date}}",
    },
    security: {
      title: "Who did what,\nand when?",
      text: "At the next audit, someone will ask. Every step is on the finding, with name, day and time. The AI’s steps too.",
      progress:
        "Three of the five accounts are locked. Accounting still needs the other two until the end of the week.",
      check:
        "Two accounts are still open. The reminder is written and waiting for a yes.",
    },
    townHall: {
      title: "From the vote\nto the light.",
      text: "The playground is dark. The council votes. And then?",
      order: {
        title: "The light is on order",
        text: "Price, quantity and delivery date are in the order. Anyone who wonders when it’s coming can look.",
      },
      after: "And at the next meeting, all you have to say is: it’s on.",
    },
  },
};
