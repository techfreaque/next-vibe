export const translations = {
  category: "Contacts",
  tags: {
    contacts: "contacts",
    partner: "partner",
    customer: "customer",
    vendor: "supplier",
  },
  enums: {
    partnerSalutation: {
      ms: "Ms",
      mr: "Mr",
      none: "No salutation",
    },
    partnerKind: {
      company: "Company",
      person: "Person",
    },
    partnerAddressType: {
      contact: "Contact",
      invoice: "Invoice address",
      delivery: "Delivery address",
      other: "Other address",
    },
    partnerRoleFilter: {
      all: "All contacts",
      customer: "Customers",
      vendor: "Suppliers",
      user: "Other contacts",
    },
    partnerSubscription: {
      active: "Subscribed",
      canceled: "Canceled",
      none: "No subscription",
    },
    partnerStatusFilter: {
      active: "Active",
      archived: "Archived",
      all: "All",
    },
  },
  fields: {
    invoiceName: {
      label: "Recipient",
      description:
        "Printed below the contact's name, such as a department or a person.",
      placeholder: "Northwind Accounts Payable",
    },
    lastName: {
      label: "Last name",
      description: "Last name of the person.",
      placeholder: "Berger",
    },
    firstName: {
      label: "First name",
      description: "First name of the person.",
      placeholder: "Anna",
    },
    salutation: {
      label: "Salutation",
      description: "How letters and mails address this person.",
    },
    invoiceAddress: {
      description: "Street of the invoice address",
    },
    invoiceEmail: {
      description:
        "Invoices go to this address. Empty uses the contact's email.",
      label: "Email for invoices",
    },
    ids: { label: "Contacts" },
    customFilters: { label: "Custom field filters" },
    companyId: {
      label: "Company",
      description: "The company whose address book this contact belongs to.",
    },
    openSection: {
      label: "Opens at",
      description: "The part of the form that opens first.",
    },
    partnerId: {
      label: "Contact",
      description: "The contact to open.",
    },
    parentId: {
      label: "Belongs to",
      description:
        "Set for a person at a company or for an extra address of a contact.",
      placeholder: "No company, stands on its own",
    },
    kind: {
      label: "Type",
      description: "A company or a person.",
    },
    addressType: {
      label: "Address type",
      description:
        "For people and addresses under a company: who they are or where invoices and goods go.",
    },
    name: {
      required: "Enter the contact’s name.",
      label: "Name",
      description: "Legal name of the company or full name of the person.",
      placeholder: "Northwind Trading GmbH",
    },
    code: {
      label: "Reference",
      description: "Your customer or supplier number. Unique per company.",
      placeholder: "C-1001",
    },
    jobTitle: {
      label: "Job title",
      description: "Role of the person, e.g. Head of Purchasing.",
      placeholder: "Head of Purchasing",
    },
    email: {
      label: "Email",
      description: "Where invoices and quotes are sent.",
      placeholder: "billing@example.com",
    },
    phone: {
      label: "Phone",
      description: "Main phone number.",
      placeholder: "+49 30 1234567",
    },
    website: {
      label: "Website",
      description: "Company website.",
      placeholder: "https://example.com",
    },
    vatNumber: {
      label: "VAT ID",
      description:
        "Enter the EU VAT number as it appears on the contact’s documents.",
      placeholder: "DE123456789",
    },
    taxId: {
      label: "Tax number",
      description: "National tax number, if different from the VAT ID.",
      placeholder: "2020123456",
    },
    registrationNumber: {
      label: "Company register number",
      description: "Commercial register or company number.",
      placeholder: "HRB 12345",
    },
    eInvoiceReference: {
      label: "Reference on e-invoices",
      description:
        "What this customer wants to see on e-invoices. Public bodies give you a Leitweg-ID, companies often an order number.",
      placeholder: "04011000-12345-03",
    },
    addressLine1: {
      label: "Street",
      description: "Street and house number.",
      placeholder: "Hauptstraße 12",
    },
    addressLine2: {
      label: "Address line 2",
      description: "Building, floor or c/o.",
      placeholder: "3rd floor",
    },
    city: {
      label: "City",
      description: "City or town.",
      placeholder: "Berlin",
    },
    region: {
      label: "Region",
      description: "State, county or province.",
      placeholder: "Berlin",
    },
    postalCode: {
      label: "Postal code",
      description: "Postal or ZIP code.",
      placeholder: "10115",
    },
    country: {
      label: "Country",
      description: "Choose the country where the address is located.",
      placeholder: "Choose a country",
    },
    language: {
      label: "Document language",
      description: "Language for quotes and invoices sent to this contact.",
      placeholder: "Choose a language",
    },
    isCustomer: {
      label: "Customer",
      description: "You sell to this contact.",
    },
    isVendor: {
      label: "Supplier",
      description: "You buy from this contact.",
    },
    defaultCurrency: {
      label: "Currency",
      description: "Default currency for documents with this contact.",
      placeholder: "EUR",
    },
    customerPaymentTermsDays: {
      label: "Customer payment terms (days)",
      description: "Days until an invoice to this customer is due.",
      placeholder: "14",
    },
    vendorPaymentTermsDays: {
      label: "Supplier payment terms (days)",
      description: "Days you have to pay this supplier's bills.",
      placeholder: "30",
    },
    pricelistId: {
      label: "Pricelist",
      description:
        "Customer prices for new quote, order and invoice lines. Empty = company default.",
      placeholder: "Company default",
    },
    customerPaymentTermsId: {
      label: "Customer payment terms",
      description:
        "Instalments and early payment discount on invoices to this customer. Overrides the days above.",
      placeholder: "Use the days",
    },
    vendorPaymentTermsId: {
      label: "Supplier payment terms",
      description:
        "Sets the due date of new bills from this supplier. Overrides the days above.",
      placeholder: "Use the days",
    },
    iban: {
      label: "IBAN",
      description: "Bank account for payments and refunds. Checked on save.",
      placeholder: "DE89 3704 0044 0532 0130 00",
    },
    bic: {
      label: "BIC",
      description: "Bank identifier code.",
      placeholder: "COBADEFFXXX",
    },
    tags: {
      label: "Tags",
      description: "Free labels to group contacts, e.g. wholesale.",
      placeholder: "wholesale",
    },
    notes: {
      label: "Internal notes",
      description: "Only visible to your team.",
      placeholder: "Delivery only before noon.",
    },
    isActive: {
      label: "Active",
      description: "Archived contacts keep their history but leave pickers.",
    },
    restore: {
      label: "Restore",
      description: "Bring an archived contact back instead of archiving it.",
    },
    search: {
      label: "Search",
      description: "Name, reference, email or VAT ID.",
      placeholder: "Search",
    },
    subscription: {
      label: "Subscription",
      description: "Current subscription of the user account.",
    },
    role: {
      label: "Customers or suppliers",
      description: "Show customers, suppliers or both.",
    },
    status: {
      label: "Status",
      description: "Active, archived or all contacts.",
    },
    topLevelOnly: {
      label: "Companies and people only",
      description: "Hide addresses and people filed under a company.",
    },
    page: {
      label: "Page",
      description: "Page number.",
    },
    pageSize: {
      label: "Per page",
      description: "Contacts per page.",
    },
  },
  response: {
    custom: "Custom fields",
    customFields: "Custom field definitions",
    results: "Result per contact",
    updated: "Changed",
    failed: "Not changed",
    subscription: "Subscription",
    source: "Record",
    partnerId: "Contact record",
    userId: "User account",
    id: "Contact ID",
    displayName: "Contact",
    parentName: "Part of",
    partner: "Contact",
    children: "People and addresses",
    total: "Contacts",
    dealCount: "Deals",
    quoteCount: "Quotes",
    invoiceCount: "Invoices",
    billCount: "Supplier bills",
    vendorId: "Supplier record",
    createdAt: "Created",
    updatedAt: "Updated",
    canEdit: "Can edit",
    selectedCompanyId: "Company",
    currentPage: "Page",
    pageSizeApplied: "Per page",
    pageCount: "Pages",
    roleCounts: "Contacts per role",
  },
  errors: {
    bulkNotContact:
      "Platform account without a contact record: change it under Users.",
    bulkNoChange: "Choose one field to change.",
    validation: {
      title: "Check the contact details",
      description: "Some fields are missing or have the wrong format.",
    },
    network: {
      title: "Connection lost",
      description: "The request did not reach the server. Try again.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to work with contacts.",
    },
    forbidden: {
      title: "No access to this company",
      description:
        "You are not a member of this company or your role can only read.",
    },
    notFound: {
      title: "Contact not found",
      description: "It does not exist or belongs to another company.",
    },
    server: {
      title: "Contacts could not be saved",
      description: "The server failed. Try again in a moment.",
    },
    unknown: {
      title: "Something went wrong",
      description: "The request failed for an unknown reason.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes first.",
    },
    conflict: {
      title: "Reference already used",
      description: "Another contact in this company has this reference.",
    },
    invalidVat: "The VAT ID {{value}} has the wrong format for its country.",
    invalidLeitweg:
      "The Leitweg-ID {{value}} has a typo: its check digits do not match. Copy it again from the customer's order.",
    invalidIban: "The IBAN {{value}} fails the checksum. Check for typos.",
    invalidEmail: "{{value}} is not a valid email address.",
    invalidParent:
      "The contact this belongs to must be in the same company and must not belong to another contact itself.",
    personParent:
      "A private person can have extra addresses but no contact people. Under Address type, choose Invoice address, Delivery address or Other address.",
    duplicateCode: "Another contact in this company already uses {{code}}.",
    partnerCompany:
      "This contact belongs to another company than the document.",
    partnerNotCustomer: "This contact is not marked as a customer.",
    invalidTermsReference:
      "The pricelist or payment terms do not exist in this company.",
  },
  create: {
    title: "New contact",
    titleShort: "New contact",
    description:
      "Add a customer, supplier, person or address to your company's address book.",
    success: {
      title: "Contact saved",
      description: "You can now pick it on quotes, invoices and orders.",
    },
  },
  list: {
    customers: "Customers",
    findCustomer: "Find a customer by name, email or phone.",
    title: "Contacts",
    titleShort: "Contacts",
    description:
      "Customers and suppliers of your company in one address book. Search by name, reference, email or VAT ID.",
    success: {
      title: "Contacts loaded",
      description: "The address book is up to date.",
    },
  },
  get: {
    title: "Contact",
    titleShort: "Contact",
    description: "One contact with its people, addresses and documents.",
    success: {
      title: "Contact loaded",
      description: "Showing the saved details.",
    },
  },
  update: {
    title: "Edit contact",
    titleShort: "Edit contact",
    description: "Change name, addresses, tax IDs, bank details and terms.",
    success: {
      title: "Contact updated",
      description:
        "New documents use the new details. Issued ones keep theirs.",
    },
  },
  bulkUpdate: {
    title: "Edit selected contacts",
    titleShort: "Edit contacts",
    description:
      "Set one field on many contacts at once: customer or supplier flag, currency, payment terms, pricelist, country or language.",
    success: {
      title: "Contacts updated",
      description: "Each selected contact shows whether it changed.",
    },
  },
  archive: {
    title: "Archive contact",
    titleShort: "Archive",
    description:
      "Hide a contact from pickers. Its quotes, invoices and bills stay unchanged.",
    success: {
      title: "Contact archived",
      description: "It no longer shows in pickers. Restore it any time.",
    },
    restored: {
      title: "Contact restored",
      description: "It shows in pickers again.",
    },
  },
  widget: {
    noPayable: "No unpaid bills",
    historyCreated: "Contact created",
    historyChanged: "Contact last changed",
    payable: "You owe",
    newForContact: "New person or address",
    addDeliveryAddress: "Add delivery address",
    changeInvoiceAddress: "Change invoice address",
    invoiceAddressHint:
      "Printed on invoices instead of the main address. Leave it empty to use the main address.",
    invoiceAddress: "Separate invoice address",
    pickSupplier: "Choose or add a supplier",
    pickChange: "Change",
    pickNone: "No customer",
    pickNewCustomer: "Add new customer",
    pickNewSupplier: "Add new supplier",
    pickNewNamed: "Add “{{name}}” as a new contact",
    pickSearch: "Name, email or VAT ID",
    pickCustomer: "Choose or add a customer",
    openBalance: "What the customer still owes",
    noOpenBalance: "No unpaid invoices",
    toBill: "Still to put on an invoice",
    noToBill: "Nothing to invoice",
    unpaidInvoices: "Owes you",
    notYetInvoiced: "Still to invoice",
    openOrder: "Open order",
    noOrders: "No orders yet",
    noInvoices: "No invoices yet",
    orders: "Orders",
    relationship: "Overview",
    supplierRelationship: "Find this supplier’s bills under Documents.",
    noRelationship: "Nothing sold to this contact yet",
    reviewInvoice: "Review overdue invoice",
    documentMail: "Sent emails",
    noDocumentMail: "Nothing sent yet",
    writeMail: "Write email",
    mailSent: "Sent",
    mailFailed: "Delivery failed",
    tickets: "Support tickets",
    back: "Back",
    cancel: "Cancel",
    save: "Save contact",
    nextFirstSale: "The contact is ready. You can write their quote now.",
    nextFirstQuote: "This contact has no quote and no invoice yet.",
    nextDeal: "The deal “{{title}}” is running.",
    openDeal: "Open deal",
    newInvoice: "New invoice",
    newQuote: "New quote",
    newOrder: "New order",
    newBill: "New supplier bill",
    import: "Import",
    newContact: "New contact",
    addPerson: "Add person or address",
    addAddress: "Add invoice address",
    edit: "Edit",
    archive: "Archive",
    restore: "Restore",
    openContact: "Open contact",
    allContacts: "All contacts",
    loading: "Loading contacts",
    loadingOne: "Loading contact",
    loadFailed: "Contact could not be loaded",
    retry: "Try again",
    empty: "No contacts yet",
    emptyHint:
      "Add your first customer or supplier. Quotes and invoices pick them from here.",
    noMatch: "No contact matches these filters",
    clearFilters: "Clear filters",
    select: "Open",
    sectionIdentity: "Identity",
    sectionContact: "Reach",
    mainAddress: "Main address",
    mainAddressHint:
      "Customer invoices use this address unless you add a separate billing address.",
    sectionAddress: "Address",
    sectionTax: "Tax and register",
    sectionTerms: "Terms and bank",
    sectionMore: "More details",
    sectionNotes: "Notes",
    customerBadge: "Customer",
    vendorBadge: "Supplier",
    userBadge: "User",
    archivedBadge: "Archived",
    activeBadge: "Active",
    colName: "Name",
    colReach: "Email and phone",
    colPlace: "City",
    colRole: "Role",
    address: "Address",
    terms: "Payment terms",
    netDays: "{{days}} days net",
    dueOnReceipt: "Due on receipt",
    noChildren: "No people or extra addresses yet.",
    childrenTitle: "People and addresses",
    documentsTitle: "Documents",
    quotes: "Quotes",
    invoices: "Invoices",
    bills: "Supplier bills",
    supplierSettings: "Purchasing settings",
    archiveTitle: "Archive {{name}}?",
    archiveMessage:
      "It disappears from pickers. Existing quotes, invoices and bills keep it.",
    archiveFailed: "Contact could not be archived",
    alreadyArchived: "This contact is already archived",
    restoreHint: "Restore it to use it on new documents again.",
    count: "{{shown}} of {{total}}",
    pageOf: "Page {{page}} of {{pages}}",
    previous: "Previous",
    next: "Next",
    vatLabel: "VAT",
    allOrders: "All orders",
    allInvoices: "All invoices",
    allBills: "All supplier bills",
    noBills: "No bills from this supplier yet",
  },
};
