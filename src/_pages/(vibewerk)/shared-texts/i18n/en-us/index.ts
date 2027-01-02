// oxlint-disable boilerplate/i18n-pattern -- replaces texts of other scopes, is none itself
import type { OwnScopeTexts } from "next-vibe/core/site/site-texts";

import type { SharedScopes } from "../../scopes";

const NEXT_DAY = "We’ll reply by the next business day.";
const INN_HAS_PAID = "Harbor Inn has paid. Which invoice, though?";

/** English is British here. This is what an American would say differently. */
export const translations = {
  "_pages/(vibewerk)": {
    meta: {
      description:
        "{{count}} apps for invoices, purchasing, inventory, projects and staff. Need another? Describe it in a sentence and the AI builds it. One price for the whole team.",
      category: "Software for businesses and government offices",
    },
    hero: {
      text: "Vibewerk is one program for the whole business: invoices, hours, inventory, staff. Go on, pick up a note.",
    },
    desk: {
      companies: {
        start: {
          notes: {
            reminder: { text: "Dr. Marsh’s practice still hasn’t paid." },
            payment: { text: INN_HAS_PAID },
            cable: { text: "We’re almost out of cable." },
          },
        },
        trade: {
          notes: {
            signOff: {
              text: "Crown Hotel has signed off on the hallway lights.",
            },
          },
        },
        townHall: {
          notes: {
            payment: { text: "Harbor Inn has paid. What for, though?" },
            cable: { text: "We’re almost out of road salt." },
          },
        },
        office: {
          notes: {
            reminder: { text: "Dr. Marsh’s practice still hasn’t paid." },
            cable: { text: "We’re almost out of copy paper." },
          },
        },
        security: {
          notes: {
            payment: { text: INN_HAS_PAID },
            cable: { text: "We’re almost out of network cable." },
          },
        },
      },
    },
    jobs: { names: { stock: "Inventory and purchasing" } },
    talk: {
      reminder:
        "Hello,\n\nOur invoice {{invoice}} for {{amount}} was due on {{due}}. I expect it just slipped through. Could you pay it by {{until}}?\n\nBest regards,\n{{company}}",
    },
    tools: {
      siteReport: {
        entries: { first: { site: "Harbor Inn", material: "6 outlets" } },
        material: "Material installed",
        sample: { material: "40 ft of cable" },
      },
      snags: {
        list: "Punch list",
        entries: {
          first: { what: "Switch plate" },
          second: { what: "Labels in the breaker box" },
        },
        title: "Add to the punch list",
      },
    },
    technology: {
      items: {
        export: {
          text: "Anything you can do in the program, other software can do through its API. Your online store can place orders, for example. We build that link in your setup hours.",
        },
      },
    },
    duties: {
      items: {
        eInvoice: {
          XX: {
            text: "Every invoice is a PDF with its data inside, so your customer’s software can read it. Sending through an e-invoicing network isn’t possible yet.",
          },
        },
        books: {
          IFRS: {
            text: "You start with a general chart of accounts and make it yours. It isn’t set up for US GAAP yet.",
          },
        },
        vat: {
          GENERIC: {
            title: "Sales tax",
            text: "You enter your tax rates, {{name}} adds up what you charged. It can’t work out rates by state and city.",
          },
        },
        audit: {
          NONE: {
            text: "Once an invoice is issued, nobody can change it. For an audit, you hand over your entries as a CSV file and the documents as PDFs.",
          },
        },
        people: {
          RATES: {
            text: "Your payroll provider works out the wages, you import them. {{name}} knows the per diem and mileage rates.",
          },
          NO_RATES: {
            text: "Your payroll provider works out the wages, you import them. For trips, you enter what you really spent.",
          },
        },
      },
    },
    wish: {
      examples: {
        siteReport: {
          sentence:
            "Every evening I want my team to enter [where they were], [how long] and [what they installed].",
        },
        snags: {
          sentence:
            "Before handover I want the whole punch list in one place: [which room], [what’s missing] and [who fixes it].",
        },
      },
    },
    cost: {
      text: "Plus {{setup}}, once, to set it up. You pay for the AI as you use it: a team of {{people}} might spend {{low}} to {{high}} a month, never more than your budget. Prices are before tax. Cancel any time, and it ends with the month.",
      includes: {
        hours: {
          text: "Use them to move your data, say, or to build your first app. After that it’s {{price}} an hour before tax, and only if you ask for it.",
        },
      },
    },
    prices: {
      terms:
        "Before tax, on our server. Cancel any time, and it ends with the month.",
      perMonthNet: "a month, before tax",
      details: {
        usage: {
          text: "Say {{people}} people each ask it {{questions}} questions a day, {{days}} working days a month. With {{small}}, that’s about {{low}} a month. With {{large}}, about {{high}}. Both before tax, and never more than the budget you set.",
        },
      },
    },
    contact: {
      about: {
        desk: { text: `One sentence will do. ${NEXT_DAY}` },
        prices: { text: `One sentence will do. ${NEXT_DAY}` },
        technology: {
          text: `Ask us, or send this to your IT team first. ${NEXT_DAY}`,
        },
      },
      reads: "The owner and Thea, our AI assistant, read your inquiry.",
      send: "Send inquiry",
      failed:
        "Your inquiry didn’t get through. Please try again, or write to the address in the legal notice.",
      sent: { text: "We’ll email you by the next business day." },
    },
    privacy: {
      readers: {
        title: "Who reads your inquiry",
        text: "Your inquiry is stored in our database and goes by email to two mailboxes on our mail server. One belongs to the operator, the other to our AI assistant Thea. When Thea reads it, the content goes to the provider of her language model in the USA, Anthropic or OpenAI.",
      },
      hosting: {
        text: "We rent our servers from Hostinger in data centers in Germany. Our mail server is at hosttech in Switzerland, which is covered by an EU adequacy decision. Emails to addresses at Microsoft and Deutsche Telekom go out through Amazon SES in Sweden.",
      },
      storage: {
        text: "We delete error logs after 180 days. We delete your visitor record if you never wrote to us and have not been here for twelve months. Your inquiry is not deleted automatically, but as soon as you ask us to.",
      },
    },
  },
  "_pages/(vibewerk)/apps": {
    metaDescription:
      "{{count}} apps for invoices, accounting, purchasing, inventory, projects and staff. All included, however many people you are.",
    notes: {
      price: { text: "The white outlet is getting more expensive." },
    },
    items: {
      businessDocuments: {
        things: {
          third: {
            text: "When the money comes in, you match it to the invoice. Partial payment? The rest stays open.",
          },
        },
      },
      accounting: {
        things: {
          first: {
            text: "For any period you pick. Cost centers show where the money goes.",
          },
        },
      },
      tax: {
        question: "How much sales tax do you owe?",
        answer: "Sales tax straight from your own books, added up by rate.",
        things: {
          first: {
            title: "Add up the sales tax",
            text: "What you charged, rate by rate. You copy the figures into your sales tax return.",
          },
          second: { title: "Sales tax from your invoices" },
          third: {
            title: "Tax on your suppliers’ bills",
            text: "What your suppliers charge you is in there too.",
          },
        },
      },
      expenses: {
        things: {
          second: {
            text: "The gas station is on the statement, but where’s the receipt? Here you see what’s missing.",
          },
        },
      },
      sales: {
        things: { third: { title: "Check inventory before you promise" } },
      },
      crm: {
        answer: "Every inquiry with its stage, its value and the next date.",
        things: { first: { title: "Never lose an inquiry" } },
      },
      contacts: {
        things: {
          first: {
            text: "Address, tax ID and bank details in one place. Customers and suppliers each have their own list.",
          },
        },
      },
      inventory: {
        question: "Do we have enough cable?",
        things: {
          first: {
            text: "In the warehouse and in the van. Whatever is set aside for a job no longer counts as free.",
          },
          third: {
            text: "The order shows the delivery date. When the goods arrive, you add them to your inventory.",
          },
        },
      },
      products: {
        things: {
          first: {
            text: "Your hourly rate sits right next to the outlet. Regular customers can have their own price list.",
          },
          third: {
            title: "See the inventory too",
            text: "For goods, you also see how many are in the warehouse.",
          },
        },
      },
      hr: {
        answer: "Vacations, school days, new requests: you see who’s away.",
        things: {
          third: {
            text: "Import the payroll run from your payroll provider. Gross, net and what’s still unpaid, month by month.",
          },
        },
      },
      payroll: {
        answer:
          "The run from your payroll provider, and what you still have to pay.",
        things: {
          first: {
            text: "Upload the file from your payroll provider instead of typing it in. Calculating the wages stays their job.",
          },
        },
      },
    },
  },
  "_pages/(vibewerk)/industries": {
    items: {
      trade: {
        know: {
          first: {
            title: "You take a deposit up front?",
            text: "It gets its own invoice. The final one takes it off again, so nobody pays twice.",
          },
          second: {
            text: "Every PDF invoice carries its own data, so your customer’s software can read it and nobody has to type it in.",
          },
          missing: {
            text: "It can’t import bid files. There’s no site measuring and no weekly planning board either. If you need any of these, tell us in your inquiry.",
          },
        },
      },
      townHall: {
        text: "Decisions, contracts, keys: in every town hall, exactly one person knows. And that person is on vacation.",
        things: { second: { title: "Susan Cole would like a vacation" } },
        know: {
          missing: {
            text: "It doesn’t connect to municipal budget and treasury software, and there’s no module for public bids.",
          },
        },
      },
      office: {
        know: {
          missing: {
            text: "There are no fee schedules for lawyers or architects, and it doesn’t connect to court filing systems.",
          },
        },
      },
    },
  },
  "_pages/(vibewerk)/_components/samples": {
    filledIn: {
      cancel: "We’re switching providers.",
      call: "The visit is set. He wants to know ahead of time how long the power will be off.",
    },
    revenue: {
      jobs: "Jobs and installation",
    },
    costs: {
      vans: "Vans",
    },
    stages: {
      new: "Inquiry",
    },
    requests: {
      fourth: "Breaker panel, old building",
    },
    paper: {
      tax: "Sales tax",
    },
    progress: "Good progress today. We’ll pick it up again tomorrow.",
    tasks: {
      hall: "Replace the shop lights",
      cabinet: "Replace the breaker panel",
      lights: "Install lights in the hallway",
      rooms: "Outlets in the guest rooms",
    },
    departments: {
      site: "Installation",
    },
    timeOff: {
      holiday: "Vacation",
    },
    contracts: {
      care: "Elevator maintenance",
      check: "Yearly safety inspection",
    },
    expenses: {
      diesel: "Diesel, paid out of pocket",
    },
    products: {
      cable: "NM cable 14/2",
      socket: "Outlet, white",
      lamp: "LED light, 4 ft",
      hour: "Installation, per hour",
      visit: "Service call, up to 15 miles",
      drill: "Drill bit set, 7 pieces",
    },
    units: {
      metre: "foot",
    },
    places: {
      store: "Stockroom",
    },
    news: {
      check: {
        title: "Safety inspection ends on {{date}}",
      },
    },
    companies: {
      townHall: {
        requests: {
          first: "A spot for the farm shop",
          third: "Second stand at the farmers’ market",
        },
        tasks: {
          signOff: "Sign-off of the new playground equipment",
          wallbox: "Bleed the kindergarten radiators",
          hall: "Fill the potholes on Station Road",
          cabinet: "Install the light at the playground",
          view: "Inspect the playground equipment",
          rooms: "Clear snow from the parking lot",
          oven: "Stand at the farmers’ market",
        },
        areas: {
          streets: "Streets",
          greens: "Parks",
        },
        jobs: {
          electrician: "Public works",
          electricianWoman: "Public works",
          foreman: "Public works supervisor",
          books: "Finance office",
        },
        departments: {
          site: "Public works",
        },
        contracts: {
          check: "Stand at the farmers’ market",
          van: "Salt truck",
        },
        products: {
          cable: "Road salt, 50 lb",
          socket: "Snow stake",
          hour: "Public works, per hour",
          visit: "Service call",
          drill: "Brush for the street sweeper",
        },
        places: {
          store: "Public works yard",
          van: "Salt truck",
        },
        news: {
          van: {
            title: "Salt truck: cancel by {{date}}",
          },
          check: {
            title: "Market stand contract ends on {{date}}",
          },
        },
      },
      office: {
        tasks: {
          cabinet: "Building permit for the bakery",
          hall: "Plan the shop conversion",
        },
        jobs: {
          electrician: "Drafter",
          electricianWoman: "Drafter",
        },
        contracts: {
          check: "Survey instrument rental",
        },
        expenses: {
          drill: "Permit fee, paid up front",
        },
        products: {
          cable: "Copy paper, letter size",
        },
        news: {
          check: {
            title: "Instrument rental ends on {{date}}",
          },
        },
      },
      security: {
        costs: {
          material: "Devices and licenses",
        },
        requests: {
          first: "Separate the cash register from the Wi-Fi",
        },
        tasks: {
          oven: "Secure the cash registers",
        },
        products: {
          socket: "Network jack",
        },
      },
    },
  },
  tax: {
    figures: {
      vatDue: {
        label: "Sales tax to pay",
      },
      description:
        "Sales tax to pay, tax on sales and purchases and tax by rate.",
    },
    report: {
      widget: {
        openVatReturn: "Open the sales tax report",
      },
    },
  },
  "tax/vat-return": {
    tags: {
      vatReturn: "Sales tax",
    },
    title: "Sales tax report",
    titleShort: "Sales tax report",
    description:
      "Add up your sales tax and export the figures for your return.",
    formats: {
      GENERIC_VAT: "Sales tax by rate",
    },
    smallBusiness: {
      body: {
        GENERIC_VAT: "No sales tax return is needed for this company.",
      },
    },
    headline: {
      outputVat: "Tax on sales",
      inputVat: "Tax on purchases",
      netDue: "Sales tax to pay",
      refund: "Refund due",
    },
    reconciliation: {
      scope:
        "The tax on every invoice and bill is compared with what is booked.",
    },
    lines: {
      form: {
        outTotal: "Total tax on sales",
        inputVat: "Tax on purchases",
        netPayable: "Sales tax to pay",
        netRefundable: "Tax to be refunded",
      },
    },
    warnings: {
      noRate: "no tax rate",
      rowAmounts: "{{net}} before tax, {{tax}} tax",
    },
    actions: {
      openLedgerVat: "Open the tax accounts",
    },
    loading: "Adding up your sales tax…",
    pickCompany: "Choose a company to add up its sales tax.",
    success: {
      title: "Sales tax report ready",
    },
  },
  expenses: {
    enums: {
      reportStatus: {
        cancelled: "Canceled",
      },
    },
    fields: {
      amount: {
        description: "Total on the receipt, tax included.",
      },
      taxRate: {
        label: "Tax rate %",
        description: "Tax rate on the receipt. 0 when there is none.",
      },
      dimensionId: {
        label: "Cost center or project",
      },
    },
    lineAdd: {
      description:
        "Add one receipt to the report: date, what it was, total, tax rate and who paid.",
    },
    cancel: {
      success: {
        title: "Report canceled",
        description: "The report stays in the list as canceled.",
      },
    },
    widget: {
      colTax: "Tax",
    },
  },
  purchasing: {
    defaultTaxRate: {
      label: "Tax the supplier charges",
      description:
        "Sales tax on the supplier’s invoices, already contained in what you pay. Leave empty if there is none.",
      placeholder: "No tax charged",
    },
    enums: {
      poStatus: {
        cancelled: "Canceled",
      },
    },
    vendorCreate: {
      vatNumber: {
        label: "Tax ID",
        description: "The supplier’s tax ID",
      },
      postalCode: {
        label: "ZIP code",
      },
    },
    vendorList: {
      get: {
        widget: {
          vatLabel: "Tax ID",
          vatPrefix: "Tax ID:",
          search: "Name, code, email, phone or tax ID",
        },
      },
    },
    vendorUpdate: {
      patch: {
        vatNumber: {
          label: "Tax ID",
          description: "The supplier’s tax ID",
        },
        postalCode: {
          label: "ZIP code",
        },
      },
    },
    orderCancel: {
      post: {
        widget: {
          blocked: "Only draft or sent orders can be canceled.",
        },
        success: {
          title: "Purchase order canceled",
          description: "Purchase order canceled",
        },
      },
    },
  },
  contracts: {
    enums: {
      milestoneStatus: {
        cancelled: "Canceled",
      },
      documentState: {
        cancelled: "Canceled",
      },
    },
    fields: {
      taxRate: "Tax rate (%)",
    },
  },
  contacts: {
    fields: {
      vatNumber: {
        label: "Tax ID",
        description:
          "Enter the tax ID as it appears on the contact’s documents.",
      },
      taxId: {
        description: "A second tax number, if there is one.",
      },
      region: {
        description: "State",
      },
      postalCode: {
        label: "ZIP code",
      },
      search: {
        description: "Name, reference, email or tax ID.",
      },
    },
    list: {
      description:
        "Customers and suppliers of your company in one address book. Search by name, reference, email or tax ID.",
    },
    widget: {
      pickSearch: "Name, email or tax ID",
      vatLabel: "Tax ID",
    },
  },
  projects: {
    enums: {
      projectStatus: {
        cancelled: "Canceled",
      },
      taskStatus: {
        cancelled: "Canceled",
      },
    },
    fields: {
      closeStatus: {
        description:
          "Done when the work is delivered, canceled when it stopped.",
      },
      taxRate: {
        label: "Tax rate",
      },
    },
    projectArchive: {
      description:
        "Mark a project done or canceled. Hours still to invoice must be billed first.",
    },
  },
  sales: {
    enums: {
      orderStatus: {
        cancelled: "Canceled",
      },
    },
    orderCreate: {
      description:
        "Enter what the customer ordered, with prices, discounts and tax. It stays a draft until you confirm it.",
    },
    orderCancel: {
      success: {
        title: "Order canceled",
        description: "The order stays in the list as canceled.",
      },
      widget: {
        blocked:
          "Goods were delivered or invoiced already, so the order can’t be canceled.",
      },
    },
  },
  products: {
    documentLine: {
      taxRate: "Tax",
      invalid: {
        taxRate: "Check the tax rate.",
      },
    },
  },
  "products/catalog/[productId]/update": {
    patch: {
      basePrice: {
        description: "Before tax, per unit",
      },
      defaultTaxRate: {
        label: "Sales tax",
      },
    },
  },
  "products/catalog/create": {
    post: {
      basePrice: {
        description: "Before tax, per unit",
      },
      defaultTaxRate: {
        label: "Sales tax",
      },
    },
  },
  "products/catalog/list": {
    get: {
      widget: {
        emptyMessage:
          "Products and services you sell live here. Invoices, POS and purchasing pick them up with price, unit and tax.",
      },
    },
  },
  "payment/invoice/create": {
    post: {
      widget: {
        taxHelp: "Enter prices before tax. Tax is added to the total.",
      },
    },
    vatTreatment: {
      label: "Tax treatment",
    },
  },
  "payment/bill/create": {
    post: {
      widget: {
        taxRate: "Tax %",
        tax: "Tax",
      },
    },
    supplierVatNumber: {
      label: "Supplier’s tax ID",
      description: "The supplier’s tax ID",
    },
  },
  "payment/bill/[billId]/get": {
    widget: {
      inputVat: "Tax on purchases",
      taxIncludedCost: "Tax included in cost",
    },
  },
  "finance/bank": {
    workList: {
      confirmSummary:
        "Each checked transaction is linked to the entry shown. What is already booked is not booked again. Uncheck what is wrong. You can undo this right afterwards.",
    },
  },
  "finance/payroll-import": {
    list: {
      widget: {
        emptyMessage:
          "Upload the file from your payroll software or type in the pay stubs.",
      },
    },
    import: {
      manual: {
        costCentre: "Cost center (optional)",
      },
      description:
        "Upload the file from your payroll software or type in the amounts from the pay stubs. Nothing is booked yet.",
    },
  },
  inventory: {
    enums: {
      transferStatus: {
        cancelled: "Canceled",
      },
    },
    transferList: {
      get: {
        widget: {
          tabCancelled: "Canceled",
        },
      },
    },
    transferCancel: {
      post: {
        success: {
          title: "Transfer canceled",
        },
      },
    },
  },
  hr: {
    enums: {
      timeOffStatus: {
        cancelled: "Canceled",
      },
    },
    fields: {
      name: {
        description: "Full name as it appears on contracts and pay stubs.",
      },
      workPhone: {
        description: "Direct line or work cell phone.",
      },
      reason: {
        placeholder: "Summer vacation",
      },
      requestStatus: {
        description: "Draft, waiting, approved, refused or canceled.",
      },
    },
    departmentList: {
      description: "How the company is organized, with heads and headcount.",
    },
    requestCancel: {
      success: {
        title: "Request canceled",
      },
    },
  },
  "chart-of-accounts": {
    enums: {
      accountSubtype: {
        VAT_PAYABLE: "Sales tax payable",
        VAT_RECEIVABLE: "Tax receivable",
      },
    },
    reports: {
      nav: {
        ledgerTax: "Tax accounts",
        vatReturn: "Sales tax report",
      },
    },
    taxReport: {
      widget: {
        vatReturnHint:
          "Use the sales tax report for the figures of your return.",
        detailSection: "Entries on the tax accounts",
        scopeHint: "See the tax you collected and paid in the selected period.",
      },
      description: "Booked entries on the tax accounts for the selected dates.",
    },
  },
} satisfies OwnScopeTexts<SharedScopes>;
