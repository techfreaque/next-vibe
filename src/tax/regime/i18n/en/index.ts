export const translations = {
  errors: {
    validation: {
      title: "Validation error",
      description:
        "Check the company country, VAT treatment and effective date.",
    },
    unauthorized: {
      title: "Unauthorized",
      description: "You must be logged in",
    },
    forbidden: {
      title: "Forbidden",
      description:
        "Only company owners and administrators can change the VAT regime.",
    },
    notFound: { title: "Not found", description: "Company not found" },
    conflict: {
      title: "Effective date already used",
      description: "This company already has a VAT regime for that date.",
    },
    server: {
      title: "Server error",
      description: "An internal error occurred",
    },
    network: {
      title: "Network error",
      description: "A network error occurred",
    },
    unknown: {
      title: "Unknown error",
      description: "An unexpected error occurred",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "You have unsaved changes",
    },
  },
  reviewDescription:
    "See which VAT rules apply to this company on the selected date.",
  view: "Review VAT regime",
  asOf: "As of",
  change: "Change tax regime",
  regimes: {
    standard: "Standard VAT",
    german: "Germany: small business (§ 19 UStG)",
    austrian: "Austria: small business (§ 6 Abs. 1 Z 27 UStG)",
    slovak: "Slovakia: business not registered for VAT",
    slovakSection7: "Slovakia: registered for VAT under § 7 (not a VAT payer)",
    slovakSection7a:
      "Slovakia: registered for VAT under § 7a (not a VAT payer)",
  },
  title: "Company VAT regime",
  description: "Choose the VAT treatment for documents from an effective date.",
  company: "Company",
  from: "Effective from",
  save: "Save tax regime",
  regime: "VAT treatment",
  saved: "The tax regime applies from the selected date.",
  conflict: "Choose a different date or review the existing election.",
  foreign:
    "Check foreign services with your tax adviser. Reverse charge can apply even under the small-business exemption.",
  saleConflict:
    "Sales VAT conflicts with the company exemption. Review the lines before issuing this invoice.",
  choose: "Choose a VAT treatment",
  back: "Back",
  appliesOn: "VAT treatment on {{date}}",
  invoiceText: "Text on invoices",
  savedTitle: "{{regime}} applies from {{date}}",
  pickCompany: {
    title: "Choose a company",
    message: "See which VAT rules apply to its invoices on any date.",
  },
  hints: {
    standard:
      "Invoices charge VAT at the company tax rates. Supplier VAT is deductible.",
    german: "Invoices carry no VAT and state the § 19 UStG exemption.",
    austrian:
      "Invoices carry no VAT and state the Austrian small-business exemption.",
    slovak:
      "Invoices carry no VAT because the business is not registered for VAT.",
    slovakSection7:
      "Domestic invoices carry no VAT. EU purchases of goods above the threshold are taxed by you through your SK VAT ID.",
    slovakSection7a:
      "Domestic invoices carry no VAT. Services to EU businesses use reverse charge with your SK VAT ID.",
  },
  restate: {
    label: "Book the VAT of past sales",
    hint: "Sales already invoiced without VAT in this period owe the VAT inside their price. Issued invoices stay as they are.",
    dryRun: "Show the effect only",
    dryRunHint: "Calculates everything and changes nothing.",
    title: "Past sales",
    previewTitle: "Preview: {{documents}} past sales",
    appliedTitle: "VAT booked for {{documents}} past sales",
    openTitle: "{{documents}} past sales still have no VAT",
    openHint: "Save again with “Book the VAT of past sales” switched on.",
    unchanged: "Nothing has been changed.",
    own: "{{count}} purchases by the owner are left out.",
    documents: "Sales",
    gross: "Paid",
    vat: "VAT inside",
    total: "Total",
    basis: {
      home: "Home country",
      euConsumerBelowThreshold: "EU consumers below EUR 10,000",
      euConsumerOss: "EU consumers with their country's VAT (OSS)",
      euBusiness: "EU businesses (reverse charge)",
      outsideEu: "Outside the EU",
      countryUnknown: "Country unknown, taxed at home",
    },
    blocked: {
      noRules: "There are no VAT rules for the company country.",
      exchangeRate: "An exchange rate is missing for one of the sales.",
      accounts:
        "A sale has no revenue booking, or the chart lacks the revenue accounts of a VAT payer.",
      periodClosed: "An accounting period of these sales is closed.",
    },
  },
};
