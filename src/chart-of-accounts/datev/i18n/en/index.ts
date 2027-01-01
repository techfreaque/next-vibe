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
  importTitle: "Enter bookings from your adviser",
  importDescription:
    "Reads a DATEV booking file (EXTF) from your tax adviser, shows every booking and enters them after you confirm.",
  importSection: "Bookings from your adviser",
  importSectionHint:
    "Did your adviser send a DATEV file with closing entries or wages? Check it here and enter it.",
  importFile: "DATEV file",
  importFileHint:
    "The booking file your adviser exported, as base64. Its name usually starts with EXTF_Buchungsstapel.",
  importChoose: "Choose the file",
  importOther: "Choose another file",
  importDrop: "Usually named EXTF_Buchungsstapel….csv",
  importEnter: "Enter the bookings",
  importEntering: "Entering the bookings",
  importEntered: "Entered",
  importKnown: "Already in your books: {{count}}. They are left out.",
  importNewAccounts: "These accounts are added to your chart of accounts:",
  importDone: "The bookings are in your books: {{count}}",
  importShow: "Show the entries",
  importCheck: "File check",
  importRows: "Bookings in the file",
  importMore: "Shown are the first {{count}}.",
  importTaxNote:
    "The VAT of these bookings is not added to your VAT return. Agree with your tax adviser who reports it.",
  importOpenItems:
    "Payments in the file do not settle open invoices. Match those at the bank.",
  importDay: "Date",
  importText: "Text",
  importDebit: "Debit",
  importCredit: "Credit",
  importAmount: "Amount",
  importTax: "Tax",
  importNotDatev:
    "This is not a DATEV file. Ask your adviser for the booking batch in the DATEV format.",
  importOtherKind:
    "This DATEV file holds {{kind}}, not bookings. Ask your adviser for the booking batch.",
  importTooMany:
    "A file can hold at most {{max}} bookings. Ask for shorter periods.",
  importBlocked:
    "These bookings cannot be entered yet. Check the file to see why.",
  importTooLarge: "The file is larger than 4 MB.",
  issueClient:
    "The file is for another client ({{values}}). Check that it is yours.",
  issueChart:
    "The file uses {{values}}, your books use the other chart. Ask your adviser for a file in your chart.",
  issueImported: "You already entered this file.",
  issueUnreadable: "Lines without a valid amount, account or date: {{values}}",
  issueEuro: "Lines in another currency without the amount in euro: {{values}}",
  issueAccounts:
    "These accounts are not in your books: {{values}}. Add them in the chart of accounts, then choose the file again.",
  issueKeys:
    "Tax keys we cannot enter, line (key): {{values}}. Ask your adviser to send these lines with separate tax accounts.",
  issuePeriod: "There is no open accounting period for these days: {{values}}",
};
