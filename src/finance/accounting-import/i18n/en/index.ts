export const translations = {
  title: "Accounting import",
  description:
    "Review received invoices from a POHODA XML 2.0 export and create supplier bill drafts.",
  company: "Company",
  currency: "Source accounting currency",
  currencyHelp:
    "Enter the currency used for domestic amounts in the export, such as EUR or CZK.",
  file: "POHODA XML file",
  base64: "Base64-encoded XML file",
  preview: "Preview import",
  review: "Import review",
  reviewHelp:
    "Totals include rows whose source lines and summary agree. Review each row before creating its draft.",
  sourceUnit: "Source company registration number",
  pack: "Export batch ID",
  sourceCount: "Source records",
  reconciledCount: "Reconciled records",
  readyCount: "Ready to import",
  appliedCount: "Drafts created",
  bookNumber: "POHODA document number",
  date: "Invoice date",
  dueDate: "Due date",
  vendor: "Matched supplier",
  kind: "Document type",
  receivedInvoice: "Received invoice",
  sourceId: "Source record ID",
  net: "Net",
  tax: "Tax",
  gross: "Total",
  apply: "Create draft bill",
  applyHelp:
    "Create one draft for this invoice in the selected company. Posting and payment remain separate steps.",
  confirm: "Confirm draft creation",
  cancel: "Cancel",
  applied: "Draft created",
  appliedHelp:
    "The draft is linked to its source record and reconciled totals.",
  openBill: "Open bill",
  token: "Review token",
  buyer: "Buyer",
  supplierTaxId: "Supplier tax identifiers",
  taxDate: "Tax date",
  accountingDate: "Accounting date",
  lineItems: "Invoice lines",
  issues: {
    fields:
      "Required invoice fields or party identifiers are missing or inconsistent.",
    kind: "This document type is outside the received invoice import.",
    date: "Check the invoice, tax, accounting and due dates.",
    amount: "The line amounts, tax or document totals do not reconcile.",
    mapping:
      "This invoice uses an unsupported field, reference or tax mapping.",
    duplicate:
      "This export contains another record with the same invoice identifier.",
    vendor:
      "Tax identifiers must match exactly one active supplier in this company.",
    currency:
      "The draft requires a supported currency that matches the company currency.",
    conflict: "An existing draft or import conflicts with this invoice.",
  },
  errors: {
    format:
      "Choose a supported POHODA 2.0 invoice export in UTF-8 or Windows-1250.",
    company: "The export registration number must match the selected company.",
    file: "Choose an XML file up to 512 KiB.",
    review:
      "Run the preview again and confirm the draft for the current review.",
    conflict: "This invoice conflicts with an existing bill or source record.",
    forbidden: "You need accounting access to this company.",
    server: "The accounting import could not be completed.",
  },
  band: {
    none: "No VAT",
    low: "Reduced rate",
    high: "Standard rate",
    third: "Third rate",
  },
};
