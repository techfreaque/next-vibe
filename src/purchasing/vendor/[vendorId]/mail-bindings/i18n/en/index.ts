export const translations = {
  tags: {
    purchasing: "purchasing",
    mailBindings: "bill mail",
  },
  list: {
    title: "Bill mail senders",
    titleShort: "Mail senders",
    description:
      "Which email senders deliver this supplier's invoices and which account they are booked to.",
    success: {
      title: "Mail senders loaded",
      description: "The list is up to date.",
    },
  },
  add: {
    title: "Add mail sender",
    titleShort: "New mail sender",
    description:
      "Tell intake which sender's invoices belong to this supplier and where to book them.",
    success: {
      title: "Mail sender saved",
      description: "The next mailbox run reads invoices from this sender.",
    },
  },
  edit: {
    title: "Edit mail sender",
    titleShort: "Edit sender",
    description:
      "Change the sender, the booking account or how invoices are drafted.",
    success: {
      title: "Mail sender updated",
      description: "The next mailbox run uses the new settings.",
    },
  },
  remove: {
    title: "Remove mail sender",
    titleShort: "Remove",
    description: "Stop reading this sender's invoices for this supplier.",
    consequence:
      "Bills already drafted stay. New mails from this sender are no longer read for this supplier.",
    success: {
      title: "Mail sender removed",
      description: "New mails from this sender are ignored for this supplier.",
    },
  },
  fields: {
    vendorId: {
      label: "Supplier",
      description: "The supplier whose invoices arrive by email.",
    },
    bindingId: {
      label: "Mail sender",
      description: "The mail sender to change.",
    },
    sender: {
      label: "Sender address",
      description:
        "The address the invoice emails come from. For forwarded mails, your own forwarding address.",
      placeholder: "billing@supplier.example",
    },
    recipient: {
      label: "Arrives at",
      description:
        "Only mails sent to this address count. Empty means any address of the mailbox.",
      placeholder: "bills@yourcompany.example",
    },
    debitAccountId: {
      label: "Book to account",
      description:
        "The expense account these invoices are booked to, or the prepaid balance account for top-ups.",
      placeholder: "Choose an account",
    },
    nativeCurrency: {
      label: "Invoice currency",
      description:
        "Currency the supplier bills in when the document does not say. Empty means read it from the document.",
      placeholder: "From the document",
    },
    costDocument: {
      label: "Document type",
      description:
        "Top-up receipts add to a prepaid balance. Supplier expenses are booked as costs. The supplier cost run needs this.",
      placeholder: "Not set",
    },
    autoDraft: {
      label: "Draft bills automatically",
      description:
        "Scheduled runs save complete invoices as draft bills. Needs the arrival address, the original sender and the subject start.",
    },
    providerSender: {
      label: "Original sender",
      description:
        "For forwarded mails: the supplier's own address inside the forwarded message.",
      placeholder: "receipts@supplier.example",
    },
    providerSubjectPrefix: {
      label: "Subject starts with",
      description:
        "Only mails whose original subject starts with this text are drafted automatically.",
      placeholder: "Your receipt from",
    },
    allowAiReview: {
      label: "Allow assisted review",
      description:
        "Incomplete documents may go to assisted review instead of waiting for you.",
    },
    isActive: {
      label: "Active",
      description: "Inactive senders are kept but not read.",
    },
    bindings: {
      label: "Mail senders",
    },
    binding: {
      label: "Mail sender",
    },
    vendorName: {
      label: "Supplier",
    },
    companyId: {
      label: "Company",
    },
    canWrite: {
      label: "Can edit",
    },
    accounts: {
      label: "Accounts to book to",
    },
  },
  enums: {
    costDocument: {
      prepaidFunding: "Prepaid top-up",
      supplierExpense: "Supplier expense",
    },
  },
  widget: {
    matchingSection: "Email matching",
    bookingSection: "Booking",
    chooseAccount: "Choose account",
    panelTitle: "Invoices by email",
    panelHint:
      "Mails from these senders are read from the bills mailbox and drafted for this supplier.",
    empty:
      "No mail sender yet. Add the address this supplier sends invoices from.",
    add: "Add mail sender",
    edit: "Edit",
    remove: "Remove",
    active: "Active",
    inactive: "Inactive",
    anyRecipient: "Any address",
    automatic: "Drafts automatically",
    reviewFirst: "Review first",
    back: "Back",
    cancel: "Cancel",
    save: "Save sender",
    saveChanges: "Save changes",
    loading: "Loading mail senders",
    loadFailed: "Mail senders could not be loaded",
    retry: "Try again",
    account: "Account",
    arrivesAt: "Arrives at",
    mode: "Drafting",
  },
  errors: {
    validation: {
      title: "Check the mail sender",
      description: "One or more fields are missing or invalid.",
    },
    network: {
      title: "Connection problem",
      description: "The server could not be reached. Try again.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to manage mail senders.",
    },
    forbidden: {
      title: "No access",
      description: "You need to manage this company's documents to do this.",
    },
    notFound: {
      title: "Mail sender not found",
      description:
        "This mail sender does not exist or belongs to another company.",
    },
    server: {
      title: "Server error",
      description: "The mail sender could not be saved. Try again.",
    },
    unknown: {
      title: "Unexpected error",
      description: "Something went wrong. Try again.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes first.",
    },
    conflict: {
      title: "Already set up",
      description:
        "This supplier already has this sender with the same settings.",
    },
    autoDraftIncomplete:
      "Automatic drafts need the arrival address, the original sender and the subject start.",
    accountUnusable:
      "Choose an active expense account, or a prepaid balance account for top-ups.",
    vendorNotFound:
      "This supplier does not exist or belongs to another company.",
  },
};
