export const translations = {
  title: "Hand over to your tax adviser",
  titleShort: "Tax adviser",
  description:
    "One download with all bookings, customers, suppliers and documents in the DATEV format.",
  company: "Company",
  from: "From",
  to: "To",
  unsupported:
    "DATEV works with the German charts SKR03 and SKR04. This company uses another chart, so hand over the journal export instead.",
  openJournalExport: "Open the journal export",
  back: "Back",
  tag: "DATEV",
  numbersTitle: "Your adviser's numbers",
  numbersHint: "Ask your tax adviser for both numbers. You enter them once.",
  consultantNumber: "Consultant number (Beraternummer)",
  clientNumber: "Client number (Mandantennummer)",
  accountLength: "Digits per account",
  accountLengthHint: "4 is usual. Choose more only if your adviser says so.",
  save: "Save",
  saved: "Saved",
  accountsTitle: "Accounts your adviser does not know",
  accountsHint:
    "Your books use some accounts of their own. Say once which DATEV account each one goes to. If you are not sure, ask your adviser.",
  datevAccount: "DATEV account",
  missingTitle: "Before you send it",
  complete: "Nothing is missing.",
  show: "Show",
  missingNumbers: "Your adviser's two numbers are missing.",
  missingAccounts: "Accounts without a DATEV account: {{count}}",
  missingEuro:
    "Entries without an amount in euro: {{count}}. Add the exchange rate first.",
  missingEntries: "There are no posted entries in this period.",
  missingTooMany:
    "These are too many bookings for one file. Choose a shorter period.",
  draftEntries:
    "Entries still in draft: {{count}}. They are not in the download.",
  openBills: "Bills not approved yet: {{count}}. They are not in the download.",
  draftInvoices:
    "Invoices still in draft: {{count}}. They are not in the download.",
  billsWithoutFile:
    "Bills without a document: {{count}}. Your adviser will ask for them.",
  withoutPartner:
    'Entries that name no customer or supplier: {{count}}. They go to the collective account "Diverse".',
  separateTax:
    "Entries whose tax does not follow from the amounts: {{count}}. They are handed over line by line. Tell your adviser.",
  rounding:
    "DATEV calculates the tax itself. Through rounding it can differ by {{amount}} in total.",
  postedSince:
    "Entries added since the last handover of this period: {{count}}",
  contentsTitle: "In the download",
  bookings: "Bookings",
  partners: "Customers and suppliers",
  documents: "Documents",
  contentsHint:
    "The ZIP holds three DATEV files (bookings, customers and suppliers, account names) and a second ZIP with the documents for DATEV Belege online.",
  prepare: "Create the download",
  preparing: "Creating the download",
  download: "Save the file",
  ready: "The file is ready. Save it and send it to your tax adviser.",
  blocked: "Add what is missing above first.",
  historyTitle: "Handed over so far",
  exportTitle: "Create the DATEV files",
  exportDescription:
    "Creates the DATEV files of a period and records the handover.",
  settingsTitle: "Save the adviser's numbers",
  settingsDescription:
    "Saves the adviser's numbers and which DATEV account the company's own accounts go to.",
  filename: "File name",
  contents: "File",
  invalidRange:
    "The period must lie within one business year and end after it starts.",
  wrongAccount: "{{account}} is not a DATEV account. Enter four digits.",
  numbersFull:
    "There are no free account numbers left for customers or suppliers.",
  documentFailed:
    "The document of {{number}} could not be read, so nothing was created. Open it and check it.",
  tooLarge:
    "The documents of this period are larger than 60 MB. Choose a shorter period.",
  errorInvalid: "Check what you entered.",
  errorForbidden: "You need accountant rights in this company.",
  errorNotFound: "This company was not found.",
  errorServer: "This did not work. Try again.",
  errorUnsaved: "Your changes are not saved yet.",
};
