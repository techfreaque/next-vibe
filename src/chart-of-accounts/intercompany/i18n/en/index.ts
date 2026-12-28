export const translations = {
  tags: {
    intercompany: "Intercompany",
  },
  fields: {
    companyId: "Company",
    partnerCompanyId: "Partner company",
    partnerCompanyIdHint: "Another company of the same owner.",
    receivableAccountId: "Due from partner",
    receivableAccountIdHint:
      "Asset account for what the partner owes this company.",
    payableAccountId: "Due to partner",
    payableAccountIdHint:
      "Liability account for what this company owes the partner. May be the same clearing account.",
    currency: "Currency",
    date: "Date",
    datePlaceholder: "YYYY-MM-DD",
    amount: "Amount",
    description: "Text",
    offsetAccountId: "Counter account (this company)",
    partnerOffsetAccountId: "Counter account (partner)",
    transactionId: "Intercompany posting",
    from: "From",
    asOf: "As of",
  },
  links: {
    title: "Intercompany partners",
    titleShort: "Intercompany partners",
    description:
      "Map every other company of the same owner to a due-from and a due-to account. Postings between two companies need the mapping on both sides.",
    success: "Partners loaded",
    partners: "Partner companies",
    show: "Show partners",
    empty: "No other company of this owner",
    emptyHint:
      "Intercompany accounting needs at least two companies with the same owner that you are a member of.",
    state: "State",
    notMapped: "Not mapped",
    ready: "Ready",
    partnerMissing: "Partner side missing",
    edit: "Map accounts",
  },
  linkSave: {
    title: "Map an intercompany partner",
    titleShort: "Partner mapping",
    description:
      "Choose the accounts in this company's chart that hold the balance with the partner company.",
    success: "Mapping saved",
    submit: "Save mapping",
  },
  post: {
    title: "Intercompany posting",
    titleShort: "New intercompany posting",
    description:
      "Books both companies at once: this company gets a receivable, the partner a payable. Either both entries post or neither does.",
    success: "Both companies booked",
    submit: "Book both companies",
    companyHint: "The company that charges or lends.",
    partnerHint: "The company that owes the amount.",
    amountHint: "Positive amount in the posting currency.",
    currencyHint: "Empty means this company's currency.",
    descriptionHint: "Shown on both journal entries.",
    offsetHint: "Revenue, bank or other account in this company.",
    partnerOffsetHint: "Expense, bank or other account in the partner company.",
    companyEntry: "Entry in this company",
    partnerEntry: "Entry in the partner company",
    entryDescription: "Intercompany {{partner}}: {{text}}",
    sectionCompanies: "Companies",
    sectionAmount: "Amount",
    sectionAccounts: "Counter accounts",
  },
  list: {
    title: "Intercompany postings",
    titleShort: "Intercompany postings",
    description:
      "Every mirrored posting of this company with its partners, newest first.",
    success: "Postings loaded",
    transactions: "Postings",
    show: "Show postings",
    empty: "No intercompany postings yet",
    emptyHint: "Book one with New intercompany posting.",
    direction: {
      receivable: "Receivable",
      payable: "Payable",
    },
    directionLabel: "Side",
    entry: "Journal entry",
    reversed: "Reversed",
    otherCompany: "Other company",
  },
  reverse: {
    title: "Reverse an intercompany posting",
    titleShort: "Reverse",
    description:
      "Reverses both journal entries of a mirrored posting in one step.",
    success: "Both entries reversed",
    submit: "Reverse both entries",
    dateHint:
      "Empty means today. Must fall in an open period in both companies.",
    entryDescription: "Reversal: {{text}}",
    which: "Posting",
    choose: "Choose a posting",
    noneTitle: "Nothing to reverse",
    noneBody:
      "This company has no open posting with another of your companies.",
  },
  elimination: {
    title: "Intercompany elimination",
    titleShort: "Elimination",
    description:
      "For consolidation: checks that every pair of companies agrees on their balance, and lists the lines that remove intercompany balances, revenue and expense.",
    success: "Elimination ready",
    show: "Show elimination",
    companyHint:
      "Any company of the group. All companies of the same owner you can open are included.",
    fromHint:
      "Start of the period for revenue and expense. Empty means 1 January.",
    asOfHint: "Balance date. Empty means today.",
    companies: "Companies",
    hiddenCompanies: "Companies you cannot open",
    pairs: "Balances per company pair",
    balanceLines: "Eliminate balances",
    resultLines: "Eliminate revenue and expense",
    openDifferences: "Open differences",
    noLines: "Nothing to eliminate",
    noLinesHint: "No intercompany amounts in this period.",
    debit: "Debit",
    credit: "Credit",
    account: "Account",
    differences: "{{count}} company pairs do not agree",
    allMatched: "Every company pair agrees",
    scope: "{{count}} companies, {{from}} to {{asOf}}",
    hidden:
      "Companies of this owner left out because you are not a member: {{count}}",
    noPairs: "No mapped company pairs",
    noPairsHint: "Map intercompany partners first.",
    pair: "Companies",
    companyView: "First company",
    partnerView: "Second company",
    difference: "Difference",
    status: {
      matched: "Agrees",
      mismatch: "Difference",
      linkMissing: "One side not mapped",
      currency: "Different currencies",
    },
  },
  errors: {
    validation: {
      title: "Check your input",
      description: "Some fields are missing or invalid.",
    },
    network: {
      title: "Connection problem",
      description: "The request did not reach the server. Try again.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to use intercompany accounting.",
    },
    forbidden: {
      title: "Not allowed",
      description: "You are not a member of this company.",
    },
    notFound: {
      title: "Not found",
      description: "This intercompany posting does not exist.",
    },
    server: {
      title: "Intercompany accounting failed",
      description: "The request could not be completed. Try again.",
    },
    unknown: {
      title: "Something went wrong",
      description: "An unexpected error happened. Try again.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes first.",
    },
    conflict: {
      title: "Changed meanwhile",
      description: "Someone else changed this. Reload and try again.",
    },
    partnerNotInGroup:
      "The partner must be another company of the same owner that you are a member of.",
    accountNotInCompany:
      "Both accounts must be active, postable accounts of this company.",
    receivableNotAsset: "The due-from account must be an asset account.",
    payableNotBalance:
      "The due-to account must be a liability or asset account.",
    bookBoth: "You need owner, admin or accountant rights in both companies.",
    linkMissing: "Map the intercompany accounts in {{company}} first.",
    offsetNotInCompany:
      "The counter account must be an active, postable account of {{company}}.",
    noOpenPeriod: "{{company}} has no open period for {{date}}.",
    noOpenPeriodPlain: "No open period for {{date}} in one of the companies.",
    postFailed:
      "The entries could not be posted. Check the accounts and the exchange rate.",
    alreadyReversed: "This posting is already reversed.",
    fromAfterAsOf: "The start date must not be after the balance date.",
  },
};
