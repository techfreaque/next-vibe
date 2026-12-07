export const translations = {
  title: "EC sales list",
  description: "Review intra-EU sales by recipient VAT ID and tax category.",
  company: "Company",
  coverage:
    "The report covers issued invoices. Reconcile any reportable transactions recorded elsewhere.",
  chooseCompany: "Select a company to review its EC sales.",
  jurisdiction: "Tax jurisdiction",
  period: "Reporting period",
  periodFormat: "Enter a month (2026-10) or quarter (2026-Q4).",
  issuer: "Issuer VAT ID",
  loaded: "EC sales list ready",
  back: "Back",
  vatReturn: "VAT return",
  dateRange: "{{from}} to {{to}}",
  filingVatId: "Issuer VAT ID {{vatId}}",
  groups: "Sales by recipient",
  unresolved: "Invoices to review",
  noGroups: "No classified sales in this period",
  vies: "VAT IDs come from issued documents. VIES status is unverified.",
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
    unresolved: "Resolve the outstanding evidence before preparing filing XML.",
    empty: "There are no reportable rows for this issuer and period.",
    roundingReview:
      "These sales net to zero or round to zero euros. Review the documents before filing manually.",
    profile:
      "This country has an invoice review only. Official filing XML is unavailable.",
    jurisdiction: "This company has no configured EU tax jurisdiction.",
    period: "The official form is unavailable for this period.",
    frequency:
      "Check the filing frequency and VAT registration for this period.",
    open: "The selected reporting period is still open.",
    schema: "The official Slovak XML schema is unavailable.",
  },
  issues: {
    snapshot: "Issued invoice is missing its legal snapshot.",
    original:
      "Original issued invoice or credit-note link is missing or inconsistent.",
    issuer: "Issuer VAT ID or registration country is missing or inconsistent.",
    recipient:
      "Recipient VAT ID is missing or outside this transaction’s EU VAT scope.",
    regime:
      "VAT treatment conflicts with the regime effective on the supply date.",
    void: "An issued invoice was voided. Confirm the related tax adjustment.",
    notice:
      "The date the recipient received notice of this correction needs evidence.",
    amount: "The issued total and zero-VAT source lines do not reconcile.",
    currency: "Statutory EUR conversion evidence is missing.",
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
