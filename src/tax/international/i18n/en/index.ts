export const translations = {
  tags: {
    tax: "tax",
    vat: "VAT",
    oss: "OSS",
    withholding: "withholding tax",
  },
  enums: {
    scheme: {
      union: "Union scheme (OSS)",
      nonUnion: "Non-Union scheme (OSS)",
      import: "Import scheme (IOSS)",
    },
    incomeType: {
      dividends: "Dividends",
      interest: "Interest",
      royalties: "Royalties and licences",
      services: "Services by non-residents",
      other: "Other income",
    },
    direction: {
      withheld: "We kept tax back",
      suffered: "Tax was kept back from us",
    },
    basis: {
      statutory: "Statutory rate",
      treaty: "Treaty rate",
      exempt: "Exempt",
      manual: "Rate entered by hand",
    },
    status: {
      open: "Open",
      remitted: "Paid to the tax office",
      credited: "Credited on our return",
      cancelled: "Cancelled",
    },
    exclusion: {
      domestic: "Domestic sale",
      b2b: "Business customer with VAT ID",
      outsideScheme: "Not part of this scheme",
      notTaxed: "No VAT charged",
      noCountry: "Customer country missing",
    },
  },
  fields: {
    companyId: "Company",
    scheme: "Scheme",
    period: "Period",
    periodHelp: "Quarter like 2026-Q3. Import scheme: month like 2026-10.",
    country: "Member state",
    rate: "VAT rate",
    standardRate: "Standard rate there",
    documents: "Documents",
    net: "Taxable amount",
    vat: "VAT",
    rows: "Supplies",
    corrections: "Corrections of earlier periods",
    correctedPeriod: "Corrects",
    excluded: "Not included",
    threshold: "EU threshold",
    thresholdExceeded: "Over the EUR 10,000 threshold",
    csv: "Export (CSV)",
    legalBasis: "Legal basis",
    totalVat: "VAT due",
    direction: "Type",
    counterparty: "Payee or payer",
    payeeName: "Who was paid, or who paid you",
    counterpartyCountry: "Country of residence",
    counterpartyCountryHelp:
      "Where the other party is resident for tax, for example US or CZ.",
    incomeType: "Income type",
    paymentDate: "Payment date",
    currency: "Currency",
    gross: "Gross amount",
    treatyRatePercent: "Treaty rate (%)",
    treatyRateHelp: "Only with a valid residence certificate of the payee.",
    exempt: "Exempt (EU directive or decision)",
    nonCooperative: "Payee in a non-cooperative jurisdiction",
    manualRatePercent: "Rate withheld (%)",
    manualRateHelp:
      "For tax withheld from you, or where your country has no statutory rate for this income.",
    certificateRef: "Certificate or decision reference",
    sourceDocumentId: "Bill or invoice",
    basis: "Basis",
    appliedRate: "Rate",
    withheld: "Tax withheld",
    netPaid: "Paid out",
    dueDate: "Due",
    status: "Status",
    settledOn: "Paid or credited on",
    settlementRef: "Payment or return reference",
    correctsRecordId: "Entry to correct",
    correctsRecordIdHelp: "The wrong entry this one replaces.",
    correctionReason: "What was wrong?",
    correctionReasonHelp:
      "Stays with the entry, so anyone checking the books can see why.",
    year: "Year",
    records: "Records",
    toRemit: "Still to pay to the tax office",
    remitted: "Paid to the tax office",
    creditable: "Creditable tax withheld from us",
    profileId: "Country rules",
  },
  oss: {
    title: "OSS and IOSS return",
    titleShort: "OSS / IOSS",
    description:
      "VAT on sales to consumers in other EU countries, per country and rate, with corrections of earlier periods and a CSV for the return.",
    success: "OSS figures ready",
    currentPeriod: "Current period",
    openCustomers: "Open customers",
    missingCountry:
      "{{count}} sales have no customer country. Add the country to these customers, or VAT may be missing here.",
    noSupplies: "No sales to consumers in other EU countries in this period.",
    rateMismatch:
      "Rate differs from the standard rate. Check that a reduced rate applies.",
  },
  withholdingList: {
    title: "Withholding tax register",
    titleShort: "Withholding tax",
    description:
      "Tax you withheld from payments abroad and still have to pay, and tax withheld from you that you can credit.",
    success: "Register loaded",
    empty: "No withholding tax recorded yet.",
    emptyHint:
      "Tax that is kept back when money goes abroad. Record a payment and see the rate, the tax and the due date.",
    add: "Record a payment",
  },
  withholdingGet: {
    title: "Withholding tax entry",
    titleShort: "Entry",
    description:
      "One payment with the tax kept back, its due date and whether it is settled.",
    success: "Entry loaded",
    markPaid: "Mark as paid",
    markCredited: "Mark as credited",
    markOffset: "Mark as settled",
    correct: "Correct",
    reverse: "Cancel entry",
    reversedOn: "Cancelled on {{date}}",
    counterEntry: "Counter entry",
    counterEntryHelp:
      "Takes back an entry that was already settled. The tax office owes you this amount or offsets it.",
    openCounterEntry: "Open the counter entry",
    originalEntry: "Open the original entry",
    replacedEntry: "Open the entry it replaced",
    correctedEntry: "Open the corrected entry",
  },
  withholdingCreate: {
    title: "Record withholding tax",
    titleShort: "Record",
    description:
      "Enter the payment. The rate comes from your country rules, a treaty or an exemption; the tax and the due date are worked out for you.",
    success: "Withholding tax recorded",
    submit: "Record",
  },
  withholdingCorrect: {
    title: "Correct the entry",
    description:
      "Change what was wrong and save. The old entry stays visible as cancelled. If its tax was already paid or credited, a counter entry takes it back and only the difference stays open.",
    submit: "Save correction",
  },
  withholdingReverse: {
    title: "Cancel this entry",
    titleShort: "Cancel",
    description:
      "If the tax is still open, the entry is marked as cancelled. If it was already paid or credited, the entry stays and a counter entry takes the amount back. Nothing is deleted.",
    success: "Entry cancelled",
    submit: "Cancel entry",
  },
  withholdingRemit: {
    title: "Mark as paid or credited",
    titleShort: "Settle",
    description:
      "Record when the withheld tax reached the tax office, or on which return you credited tax withheld from you.",
    success: "Record settled",
    submit: "Save",
  },
  draft: {
    title: "Draft for your tax advisor",
    notice:
      "Rates and rules are drafts. Have your tax advisor check them before you file or pay.",
  },
  errors: {
    validation: {
      title: "Invalid input",
      description: "Check the fields and try again.",
    },
    unauthorized: {
      title: "Not signed in",
      description: "Sign in to use the tax registers.",
    },
    forbidden: {
      title: "No access",
      description: "Your role in this company does not allow this.",
    },
    notFound: {
      title: "Not found",
      description: "The company or record was not found.",
    },
    conflict: {
      title: "Conflict",
      description: "The data changed in the meantime. Reload and try again.",
    },
    network: {
      title: "Network error",
      description: "The server cannot be reached. Try again.",
    },
    server: {
      title: "Server error",
      description: "Something went wrong on our side. Try again in a moment.",
    },
    unknown: {
      title: "Unexpected error",
      description: "An unexpected error occurred.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes before leaving.",
    },
    noCountry: "Set the company's country first.",
    periodFormat:
      "Use a quarter like 2026-Q3, or a month like 2026-10 for the import scheme.",
    schemeNotApplicable:
      "This scheme does not apply to a company established in {{country}}.",
    tooMany: "Too many documents in this period. Pick a shorter period.",
    noRate:
      "There is no statutory rate for this income in {{country}}. Enter the rate withheld.",
    treatyAboveStatutory:
      "A treaty rate cannot be higher than the statutory rate.",
    certificateRequired:
      "A treaty rate or exemption needs the residence certificate or decision reference.",
    manualRateRequired: "Enter the rate the payer withheld from you.",
    notConfigured:
      "Withholding rules for {{country}} are not set up yet. Enter the rate withheld by hand.",
    alreadySettled: "This record is already settled.",
    reasonRequired: "Say what was wrong with the old entry.",
    alreadyReversed: "This entry was already cancelled or is a counter entry.",
  },
};
