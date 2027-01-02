export const translations = {
  possibleDuplicateBookings:
    "The bookings could overlap with an earlier import. Review the ledger bank account before trying again. No bookings were saved.",
  privacyBeforeImport:
    "Set privacy choices before previewing or importing bookings.",
  previewResult: "Preview result",
  importResult: "Import result",
  bookingDay: "Booking day {{date}}",
  bookingWindow: "Booking period {{from}} to {{to}}",
  providerBookings: "Provider bookings checked",
  eligibleBookings: "Eligible business bookings",
  savedBookings: "Booked",
  previewPrivacyResult:
    "Discarded bookings did not qualify under your privacy rules. Bill matching runs when you save. Ambiguous matches stay unmatched.",
  importPrivacyResult:
    "Discarded bookings did not qualify under your privacy rules. Ambiguous bill matches stay unmatched.",
  setup: "Set up bank feed",
  setupHint:
    "Save the ledger account and start date, then set privacy choices. Setup reads no transactions.",
  privacyAction: "Set privacy choices",
  privacyRequired: "Save privacy choices before reading bank transactions.",
  setupSaved: "Bank feed saved. You can now set the supplier rules.",
  supplierTotals: "Matched supplier totals for this period",
  errors: {
    validation: {
      title: "Check your input",
      description:
        "Choose a company and an active posting bank account in its currency.",
    },
    network: {
      title: "Network error",
      description: "Check your connection and try again.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to use bank reconciliation.",
    },
    forbidden: {
      title: "Access denied",
      description: "Your company role does not allow this action.",
    },
    notFound: {
      title: "Bank transaction or account unavailable",
      description: "Check the selected company and bank account.",
    },
    server: {
      title: "Bank operation failed",
      description:
        "Try again. An unsuccessful operation leaves the records unchanged.",
    },
    unknown: {
      title: "Unexpected bank error",
      description: "Try again.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Your changes are still in this form.",
    },
    conflict: {
      title: "Bank reconciliation conflict",
      description: "Refresh the statement and review the selected entry.",
    },
  },
  maintenance: "Bank feed maintenance",
  maintenanceHint:
    "Clear expired private details, notify account owners before consent expires and update opted-in feeds.",
  completed: "Feeds updated",
  failedFeeds: "Feeds needing attention",
  notified: "Consent reminders sent",
  syncEnabled: "Daily bank sync switched on",
  matchedOnly: "Keep only supplier-rule matches",
  discardedCount: "Discarded",
  autoMatched: "Matched to bills",
  discardHint:
    "When on, movements without a business rule are dropped without a trace. Leave it off: they wait in the review inbox for 30 days.",
  company: "Company",
  account: "Ledger bank account",
  start: "First booking day",
  daily: "Sync daily",
  connect: "Connect bank",
  review: "Review transactions",
  held: "Waiting for review",
  privateCount: "Private",
  connected:
    "Your first import starts now. It reads up to a year of booked transactions while the bank still serves them.",
  failed: "The connection could not be completed. Try connecting again.",
  consentFailure: {
    attemptUnavailable:
      "This bank login link expired or was already used. Choose Connect bank to start a new one.",
    denied:
      "The bank login was cancelled or declined. Choose Connect bank to try again.",
    noLinkedAccounts:
      "The bank login worked, but no account came back. If the bank showed an account list, select at least one. If it showed none, an admin must first link this bank to the Enable Banking application (Control Panel, Link accounts). Then connect again.",
    forbidden:
      "Only a company admin can connect a bank. Ask an admin to connect it.",
    ledgerAccountUnavailable:
      "The ledger bank account you chose is inactive or no longer a postable bank account. Pick an active one and connect again.",
    bankMismatch:
      "The bank confirmed a different bank or account type than you picked. Choose the exact bank and Personal or Business, then connect again.",
    consentExpired:
      "The bank granted access that has already ended. Connect again to get a new consent.",
    providerUnavailable:
      "The bank or Enable Banking did not answer. Wait a few minutes, then connect again.",
    providerRejected:
      "Enable Banking rejected the bank's answer. Connect again. If it fails twice, contact support with the time of the attempt.",
    applicationAccessDenied:
      "Enable Banking refused access for this application. Check the application status, then connect again.",
    invalidSession:
      "The bank sent account details we could not read. We logged the cause. Contact support with the time of the attempt.",
    unexpected:
      "The connection could not be saved. We logged the cause. Try again in a few minutes.",
  },
  check: "Test the bank link service",
  active: "Application active for account information.",
  inactive: "Application inactive for account information.",
  appUnavailable: "Application status unavailable.",
  linking:
    "Connect a bank to import its booked transactions. Business transactions go to your books, unknown ones wait for your review.",
  pick: "Select an account to preview its booked transactions.",
  finishPeriod: "Finish this period",
  apply: "Apply import",
  previewAction: "Preview import",
  dailyHint:
    "Choose a start date and review supplier matches before applying an import.",
  importFile: "Import a file instead",
  title: "Connected bank accounts",
  description: "Your bank sends new transactions here by itself.",
  select: "Choose a bank feed",
  preview: "Preview only",
  sync: "Sync bank transactions",
  connection: "Bank connection",
  consentUntil: "Consent valid through",
  period: "Booking period",
  imported: "Imported",
  skipped: "Already imported",
  unavailable:
    "This bank feed is unavailable. Check the connection and account permissions.",
  consent: "Bank consent expired. Renew it with the bank before syncing.",
  rateLimit: "The bank is busy. Try again later.",
  invalidResponse:
    "The bank returned an incomplete statement. The checkpoint was kept.",
  windowTooLarge:
    "This window contains too many movements. Import a smaller statement file.",
  empty: "No connected bank accounts",
  noBookings: "No bookings in this period.",
  newBookings: "New bookings",
  through: "Last imported booking day",
  viewTransactions: "View imported transactions",
  connectedTitle: "Bank connected",
  failedTitle: "Bank not connected",
  connectAgain: "Connect again",
  bookedInto: "Books into {{account}}",
  notInBooks: "Not in your books yet",
  mapHint:
    "Choose the ledger bank account this account books into. The import starts right after.",
  mapAction: "Book into this account",
  importFirst: "Import history",
  importNew: "Import new transactions",
  importRunning: "Importing booked transactions since {{date}}…",
  importRunningNew: "Importing new transactions…",
  importRunningHint: "This takes up to a minute. You can stay on this page.",
  importFailed: "Import stopped",
  nextReview:
    "Next: sort the transactions your rules did not recognize ({{count}}).",
  nextMatch:
    "Next: match the open bank transactions to bills and invoices ({{count}}).",
  nextDone:
    "All imported transactions are matched. New ones arrive with the next import.",
  reviewAction: "Review now ({{count}})",
  matchAction: "Match transactions ({{count}})",
  balances: {
    title: "Bank balance check",
    titleShort: "Balance check",
    description:
      "Compares the balance your bank reports with your books, day by day. Private payments count only as a daily total.",
    from: "From",
    to: "To",
    feeds: "Bank accounts",
    rangeInvalid:
      "Pick a start date before the end date, at most 400 days apart.",
    booksInto: "Books into {{account}}",
    latest: "Bank balance {{amount}} on {{date}}",
    types: {
      CLBD: "Closing balance of that day",
      ITBD: "Booked so far that day",
      XPCD: "Includes payments still pending",
    },
    noBalance: "No bank balance stored yet. The next bank sync reads it.",
    needTwo:
      "The check starts once balances from two different days are stored. The daily sync adds one each day.",
    mismatchSummary:
      "Days with a difference: {{count}}. Look for a missing or wrong booking on those days.",
    allMatch: "Every day matches. Bank and books agree.",
    table: "Daily balance check for {{name}}",
    columns: {
      day: "Day",
      balance: "Bank balance",
      bankChange: "Bank change",
      ledgerChange: "Booked",
      privateSum: "Private",
      notBooked: "Not booked yet",
      difference: "Result",
    },
    total: "{{from}} to {{to}}",
    compact: "Bank {{bank}} · booked {{booked}} · private {{private}}",
    matches: "Matches",
    off: "Off by {{amount}}",
    formula:
      "Bank change = booked + private + not booked yet. Not booked yet covers bank transactions without a booking and payments waiting for your review.",
    noFeeds: "No bank feed set up",
    noFeedsHint:
      "Connect a bank under Bank accounts. The balance check starts with the first sync.",
    openCheck: "Check balances",
  },
  wallet: {
    title: "Read crypto wallet",
    description:
      "Puts your Revolut crypto transactions into your review inbox. Nothing is booked.",
    from: "From",
    action: "Read wallet",
    read: "Transactions read",
    new: "New",
    known: "Already in the inbox or decided",
    unpriced: "Without a EUR value",
    notConfigured: "No crypto wallet is set up for this bank connection.",
    checkInput: "Choose a start date that is not in the future.",
    refused:
      "Revolut refused the wallet key. Check that it is active and may read transactions.",
    unavailable:
      "Revolut did not return the full list. Nothing was saved. Try again in a few minutes.",
  },
};
