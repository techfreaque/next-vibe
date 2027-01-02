export const translations = {
  tags: { cloud: "Vibewerk Cloud" },
  enums: {
    status: {
      requested: "Waiting for confirmation",
      awaitingPayment: "Waiting for payment",
      paid: "Paid",
      settingUp: "Being set up",
      ready: "Ready",
      paused: "Paused",
      ended: "Ended",
    },
    method: {
      transfer: "Bank transfer on invoice",
      card: "Card",
      crypto: "Cryptocurrency",
    },
    action: {
      confirm: "Confirm and send invoice",
      start: "Start setup",
      ready: "Hand over to customer",
      pause: "Pause",
      resume: "Resume",
      end: "End",
    },
    task: {
      server: "Server and own database are running",
      address: "Address and certificate answer",
      backup: "First backup restored as a test",
      updates: "Added to the list for updates and monitoring",
      admin: "Admin account created, invitation sent to the customer",
      models: "Models and budgets set as agreed",
      contract: "Data processing agreement sent",
      signIn: "Signed in once as a test and asked the AI a question",
    },
    name: {
      free: "This name is free.",
      taken: "This name is not available. Please choose another one.",
      invalid:
        "3 to 40 characters: lowercase letters, digits and hyphens, starting and ending with a letter or digit.",
    },
  },
  fields: {
    instanceName: {
      label: "Name in the address",
      description: "The part before .{{domain}}",
      placeholder: "yourname",
    },
    companyName: { label: "Company or authority" },
    addressLine1: { label: "Street and number" },
    postalCode: { label: "Postal code" },
    city: { label: "City" },
    country: { label: "Country" },
    vatNumber: {
      label: "VAT ID",
      description: "Only if you have one.",
    },
    email: { label: "Email for invoices" },
    paymentMethod: { label: "How would you like to pay?" },
    search: { label: "Search", placeholder: "Company or address" },
    status: { label: "Status" },
    page: { label: "Page" },
    pageSize: { label: "Orders per page" },
    orderId: { label: "Order" },
    action: { label: "Next step" },
    assigneeUserId: { label: "Who does it" },
    checklist: { label: "Checklist" },
    instanceDomain: {
      label: "Domain of the instance",
      description:
        "Without https://. Everybody of this company is sent there after signing in.",
    },
    note: {
      label: "Internal note",
      description: "The customer does not see it.",
    },
    companyId: {
      label: "Selling company",
      description: "It issues the invoices and receives the money.",
    },
  },
  response: {
    id: "Order",
    name: "Name",
    open: "Open for orders",
    methods: "Ways to pay",
    setup: "Setup",
    monthly: "Per month",
    currency: "Currency",
    taxRate: "VAT rate",
    tax: "VAT",
    total: "Total",
    notice: "VAT notice",
    paymentUrl: "Payment page",
    message: "Note",
    orders: "Orders",
    count: "Number of orders",
    address: "Address",
    invoice: "First invoice",
    createdAt: "Ordered",
    paidAt: "Paid",
    readyAt: "Handed over",
    overdueSince: "Invoice overdue since",
    actions: "Possible steps",
    advanced: "Paid orders",
    expired: "Expired orders",
  },
  order: {
    title: "Order {{name}} Cloud",
    toolTitle: "Order Vibewerk Cloud",
    description: "Your own installation on our server, set up by us.",
    intro:
      "Your own installation on our server. We set it up personally and write to you as soon as it is ready.",
    steps: {
      address: "Your web address",
      company: "Who is ordering?",
      pay: "Payment",
    },
    ownDomain:
      "Would you rather use your own domain? Order with a name here and tell us. We connect it during setup.",
    summary: "Your order",
    setup: "Setup, including {{hours}} hours for your adjustments",
    once: "once",
    firstMonth: "Operation and maintenance, first month",
    vat: "VAT {{rate}}%",
    vatOpen: "VAT follows from the country and VAT ID.",
    total: "Due now",
    later:
      "After that {{price}} per month plus AI usage. Cancel any month, to the end of that month. An email is enough.",
    laterPlusVat:
      "After that {{price}} net per month plus AI usage. Cancel any month, to the end of that month. An email is enough.",
    starts:
      "The first month starts when your installation is ready, not today.",
    methodHints: {
      transfer:
        "We check your order and send you the invoice. Setup starts when the money has arrived.",
      card: "You pay on the next page. The invoice comes by email.",
      crypto: "You pay on the next page. The invoice comes by email.",
    },
    submitTransfer: "Order with payment due",
    submitOnline: "Order and pay {{total}}",
    submitting: "Sending your order…",
    closed: {
      title: "Orders open here soon.",
      text: "Write to us and we will send you an offer.",
      action: "Request an offer",
    },
    signIn: {
      title: "First, your account",
      text: "With it you see how far your installation is, and later you find your invoices and your address there.",
      create: "Create account",
      existing: "I have an account",
    },
    done: {
      transferTitle: "Your order has arrived.",
      onlineTitle: "Your order is saved.",
      toPayment: "Go to payment",
      profile: "See the status in your profile",
      next: "What happens next",
      check: "We check your order.",
      invoiceTransfer:
        "You get the invoice by email at {{email}} and transfer the amount.",
      pay: "You pay online, now or later in your profile.",
      invoiceOnline: "You get the invoice by email at {{email}}.",
      setUp:
        "Once your payment is here, we set up your installation and write to you when it is ready.",
    },
    success: { title: "Order received", description: "The order is saved." },
    invoiceNote:
      "Address: {{address}}. The first month starts on the day we hand the installation over to you.",
  },
  check: {
    title: "Check name and total",
    description: "Whether the name is free and what the order costs with VAT.",
    success: { title: "Checked", description: "Name and total are checked." },
  },
  mine: {
    title: "Your Vibewerk",
    description: "The state of your installation and its address.",
    empty: "You have no installation yet.",
    order: "Order Vibewerk Cloud",
    open: "Open your Vibewerk",
    ownAccounts:
      "Your installation has its own accounts. Sign in there with the access data you received for it.",
    due: "Open now: {{total}}",
    payCard: "Pay by card",
    payCrypto: "Pay with cryptocurrency",
    invoices: "Invoices",
    invoicePaid: "paid",
    invoiceOpen: "open",
    invoice: "Open invoice",
    success: {
      title: "Payment page",
      description: "The payment page is ready.",
    },
    states: {
      requested: "We check your order and send you the invoice.",
      awaitingPayment:
        "We start setting up as soon as your payment has arrived.",
      awaitingTransfer:
        "The invoice is on its way to you by email. We start setting up as soon as your transfer has arrived.",
      paid: "Your payment has arrived. We set up your installation personally and write to you when it is ready.",
      settingUp:
        "We are setting up your installation and will write to you when it is ready.",
      ready: "Your installation is ready.",
      paused:
        "Your installation is paused. Your data is kept. Reply to our last email and we will sort it out.",
      ended:
        "This installation has ended. Write to us if you need an export of your data.",
    },
  },
  list: {
    title: "Cloud orders",
    description: "Orders of Vibewerk Cloud, from payment to handover.",
    count: "{{shown}} of {{total}}",
    empty: "No orders yet",
    emptyHint: "New orders appear here, and you get an email.",
    overdue: "Invoice overdue since {{date}}",
    success: { title: "Orders", description: "The orders are loaded." },
    all: "All",
    products: "Set up products",
  },
  detail: {
    title: "Cloud order",
    updateTitle: "Edit cloud order",
    description: "State, person, checklist and address of one order.",
    loading: "Loading order…",
    orderSection: "Order",
    workSection: "Setup",
    customerSection: "Customer",
    save: "Save",
    company: "Open company",
    invoice: "Open invoice",
    take: "I will do it",
    mailFailed:
      "The order is saved, but the email to the customer was not sent. Write to them yourself.",
    unassigned: "Nobody yet",
    confirmHint:
      "Check the company and the address. Confirming issues the invoice and mails it to {{email}}.",
    readyHint:
      "Handing over mails the address to the customer and starts the monthly invoices.",
    pauseHint:
      "The monthly invoices stop and nobody is sent to the instance any more. Stop the instance itself on the server. The data stays.",
    endHint:
      "The monthly invoices end and the name becomes free again. Delete the data only when the stated time is over.",
    success: { title: "Saved", description: "The order is up to date." },
  },
  products: {
    monthlyName: "Operation and maintenance for one month",
    title: "Set up cloud products",
    description:
      "Writes setup and monthly plan with the prices of the page into the products of the selling company.",
    submit: "Set up products",
    done: "Setup and monthly plan are in the products. The order page is open.",
    noOnline:
      "Bank transfer works. Card and cryptocurrency appear on the order page once this company has an account mapping for the provider.",
    success: {
      title: "Products are set up",
      description: "Prices come from the page.",
    },
  },
  run: {
    title: "Check cloud payments",
    description:
      "Moves paid orders on, writes the mails and ends orders that were never paid.",
    submit: "Check now",
    cronName: "Cloud payments",
    success: { title: "Checked", description: "Orders are up to date." },
  },
  mail: {
    regards: "Best regards\n{{name}}",
    requested: {
      subject: "Your order for {{address}}",
      text: "Thank you for your order. We check it and send you the invoice. We start setting up as soon as the money has arrived.",
    },
    paid: {
      subject: "Payment received: we are setting up {{address}}",
      text: "Your payment has arrived. We now set up your installation at {{address}}. A person does this, not a machine, so it is not finished within minutes.",
      next: "You do not have to do anything. We write to you when it is ready. The first month starts on that day.",
      question:
        "It helps us to know which task costs your people the most time. Simply reply to this email.",
    },
    ready: {
      subject: "Your Vibewerk is ready: {{address}}",
      text: "Your installation is ready. This is its address:",
      button: "Open your Vibewerk",
      accounts:
        "It has its own accounts. The access for your first administrator comes in a separate email from the installation. Your sign-in for {{domain}} does not work there.",
      hours:
        "Your setup includes {{hours}} hours for your adjustments. Reply to this email and tell us what should be built first.",
      billing:
        "The first month starts today. The next invoice comes on {{date}}.",
    },
    team: {
      requestedSubject: "Cloud order to confirm: {{company}}",
      paidSubject: "Cloud order paid, please set up: {{company}}",
      address: "Address",
      company: "Company",
      place: "Postal address",
      email: "Email",
      method: "Payment",
      vatNumber: "VAT ID",
      confirm:
        "Check the details and confirm the order. Only then the invoice goes out.",
      setUp:
        "The customer knows that a person sets it up. Take over the order and work through the checklist.",
      button: "Open order",
    },
  },
  widget: { back: "Back", loading: "Loading…", retry: "Try again" },
  account: {
    login: "Sign in",
    signup: "Create account",
    settings: "Your profile",
    signIn: "Your account",
    signedInAs: "Signed in as {{email}}",
    signOut: "Sign out",
    remove: "Want to delete your account? Write to us and we take care of it.",
  },
  errors: {
    name: {
      taken: "This name is not available. Please choose another one.",
      invalid:
        "Please choose a name with 3 to 40 characters: lowercase letters, digits and hyphens.",
    },
    closed: "Orders are not open yet. Please write to us.",
    openOrder:
      "Your company already has an order. You see its state in your profile.",
    companyData: "Please fill in name, street, postal code, city and country.",
    method:
      "This way to pay is not available right now. Please choose another one.",
    limited:
      "Too many orders in a short time. Please try again in {{seconds}} seconds.",
    vat: "The tax for this customer could not be determined. Please write to us.",
    step: "This step does not fit the state of the order. Reload it.",
    domain:
      "Please enter a domain such as customer.{{domain}}, without path or port.",
    domainUsed: "Another company already uses this domain.",
    domainMissing: "Enter the domain of the instance first.",
    checklist: "Tick every point of the checklist first.",
    validation: {
      title: "Please check your entries",
      description: "Something is missing or not valid.",
    },
    network: {
      title: "No connection",
      description: "Please check your connection and try again.",
    },
    unauthorized: {
      title: "Please sign in",
      description: "Sign in to continue.",
    },
    forbidden: { title: "Not allowed", description: "You may not do this." },
    notFound: { title: "Not found", description: "This order does not exist." },
    server: {
      title: "That did not work",
      description: "Please try again. If it happens again, write to us.",
    },
    unknown: {
      title: "That did not work",
      description: "Please try again. If it happens again, write to us.",
    },
    unsaved: {
      title: "Unsaved changes",
      description: "Save or discard your changes first.",
    },
    conflict: {
      title: "Not possible right now",
      description: "The order has changed in the meantime. Reload it.",
    },
  },
};
