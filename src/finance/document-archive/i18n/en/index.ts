export const translations = {
  attachBillFile: "Attach bill file or photo",
  list: {
    search: "Supplier, bill number or file",
    title: "Bill archive",
    description:
      "Original files of your supplier bills, kept for your records.",
    empty: "No bill files for this year yet.",
  },
  register: {
    title: "Register original",
    description: "Choose the original PDF, XML, JPG or PNG file, up to 2 MiB.",
  },
  original: {
    title: "Check and download",
    description: "Verify the stored file before downloading it.",
    provenance: "Registration details",
  },
  export: {
    title: "Download year",
    description:
      "Download ZIP volumes with original files, an index and SHA-256 checksums.",
    more: "Save this volume, then continue with the next one.",
    complete: "This is the final volume.",
  },
  hold: {
    title: "Legal hold and retention",
    description: "Record the reason and any case reference for this change.",
    clear: "No active legal hold",
  },
  retention: {
    unconfirmed: "The retention date is still to be confirmed.",
    jurisdiction:
      "Confirm the applicable jurisdiction and retention rules. Keep this original pending review.",
    date: "Check which law applied on the document date. Keep this original pending review.",
    category:
      "Have an accountant confirm the document category and accounting period. Keep the original pending review.",
    extensions:
      "Ask an accountant to check VAT, audit and other rules that may extend the minimum period.",
    vatAct: "Slovak VAT Act, section 76",
  },
  actions: {
    back: "Back",
    search: "Search",
    first: "First page",
    next: "Continue",
    saved: "Saved in the archive",
    reused: "These bytes are already registered on this bill.",
    download: "Download file",
    downloadStarted: "Download started. Check your downloads.",
    openBill: "Open supplier bill",
    place: "Place legal hold",
    release: "Release legal hold",
    browserFiles: "Use the web workspace to upload or download original files.",
  },
  fields: {
    company: "Company",
    bill: "Supplier bill",
    id: "Original ID",
    sequence: "Archive sequence",
    date: "Bill date",
    year: "Year",
    supplier: "Supplier",
    amount: "Amount",
    currency: "Currency",
    filename: "Filename",
    file: "Original file",
    format: "Detected format",
    bytes: "Size in bytes",
    digest: "SHA-256 checksum",
    country: "Registered company country",
    profile: "Retention profile",
    act: "Legal source",
    minimumThrough: "Minimum retention through",
    review: "Retention review",
    held: "Legal hold active",
    recordedAt: "Database timestamp (UTC)",
    actor: "Recorded by",
    formerMember: "Somebody who is no longer here",
    platform: "Entry platform",
    search: "Supplier, bill number, date, amount or filename",
    accountingDocument:
      "This original is the accounting document for the posted bill.",
    reused: "Existing original",
    count: "Originals in this volume",
    reason: "Reason or case reference",
  },
  errors: {
    forbidden: "Your company role does not allow this archive action.",
    missing: "No matching record or original is available.",
    invalid: "Check the archive fields and use a supported file up to 2 MiB.",
    conflict:
      "The hold changed. Reopen the original and check its latest status.",
    integrity:
      "The stored bytes failed verification. Contact the archive administrator.",
    server: "The archive could not complete this action.",
    unsaved: "Your changes have not been saved.",
  },
};
