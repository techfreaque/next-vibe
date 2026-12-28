export const translations = {
  title: "EC sales list",
  description:
    "Sales to businesses in other EU countries, one line per customer VAT ID.",
  company: "Company",
  coverage:
    "Only invoices sent from here are counted. Add sales recorded elsewhere yourself.",
  chooseCompany: "Select a company to review its EC sales.",
  jurisdiction: "Tax jurisdiction",
  period: "Reporting period",
  periodFormat: "Enter a month (2026-10) or quarter (2026-Q4).",
  issuer: "Your VAT ID, if you have several",
  loaded: "EC sales list ready",
  back: "Back",
  vatReturn: "VAT return",
  dateRange: "{{from}} to {{to}}",
  filingVatId: "Sold under VAT ID {{vatId}}",
  groups: "Sales by recipient",
  unresolved: "Invoices to review",
  noGroups: "No EU business sales in this period",
  vies: "The VAT IDs come from the invoices. Nobody has checked them against the EU register (VIES).",
  originalInvoice: "Original invoice",
  tags: {
    tax: "Tax",
    eu: "Intra-EU sales",
  },
  categories: {
    goods: "Intra-EU goods",
    services: "Reverse-charge services",
    triangular: "Triangular trade",
  },
  availability: {
    review: "Slovak filing XML is available after you review the evidence.",
    unresolved:
      "Sort out the invoices below first, then the XML file can be prepared.",
    empty: "Nothing to report for this period.",
    roundingReview:
      "These sales net to zero or round to zero euros. Review the documents before filing manually.",
    profile:
      "For this country you get the figures here and file them yourself on the tax office website. There is no ready-made file.",
    jurisdiction: "This company has no configured EU tax jurisdiction.",
    period: "The official form is unavailable for this period.",
    frequency:
      "Check the filing frequency and VAT registration for this period.",
    open: "The selected reporting period is still open.",
    schema: "The official Slovak XML schema is unavailable.",
  },
  issues: {
    snapshot: "The tax details saved when this invoice was sent are missing.",
    original:
      "This credit note is not clearly linked to the invoice it corrects.",
    issuer:
      "Your VAT ID or its country is missing on this invoice, or the two do not match.",
    recipient: "The customer's VAT ID is missing or does not fit an EU sale.",
    regime:
      "VAT treatment conflicts with the regime effective on the supply date.",
    void: "An issued invoice was voided. Confirm the related tax adjustment.",
    notice:
      "The date the recipient received notice of this correction needs evidence.",
    amount: "The invoice total does not match its lines without VAT.",
    currency: "The exchange rate to euros is missing for this invoice.",
    advance:
      "An advance was recorded on a service. Review its taxable amounts and dates.",
    taxPoint:
      "There is insufficient evidence for the date on which VAT became chargeable.",
  },
  filing: {
    title: "Prepare Slovak filing XML",
    description:
      "Create an original SVDPHv20 statement from reviewed invoices.",
    reference: "Filing workpaper reference",
    confirm:
      "I reconciled this VAT registration and period for its original filing.",
    checklist:
      "Check dated VAT registrations and supply evidence, credit notifications, service advances and the filing frequency. Confirm the records cover the full filing, including any transactions outside invoicing. Use the authority’s form for call-off stock, own-stock transfers, tax representation and amendments.",
    download: "Download XML",
    copy: "Copy XML",
    copied: "XML copied",
    copyError: "Could not copy XML",
    ready: "Validated SVDPHv20 XML",
    evidence: "Filing evidence",
    prepare: "Validate and prepare XML",
  },
  errors: {
    validation: "Check the reporting period, VAT ID and filing evidence.",
    unauthorized: "Sign in to view the EC sales list.",
    forbidden: "You do not have access to this company or filing action.",
    notFound: "Company unavailable.",
    conflict: "The filing evidence changed. Reload the report.",
    server: "The EC sales list could not be prepared.",
    network: "Check your connection and try again.",
    unknown: "The request could not be completed.",
    unsaved: "You have unsaved changes.",
    tooMany: "This selection exceeds the supported number of invoices.",
    review: "Confirm the review and provide the filing workpaper reference.",
    xml: "The official XML could not be validated. No file was produced.",
  },
};
