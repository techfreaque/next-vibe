export const translations = {
  title: "Connect a bank",
  description:
    "Read-only access. Choose your bank, confirm where it books, approve at your bank. The import starts when you come back.",
  company: "Company",
  ledgerAccount: "Ledger bank account",
  bankCountry: "Bank country",
  bankName: "Bank name",
  psu: "Bank login type",
  personal: "Personal bank account",
  business: "Business",
  start: "Start bank authorization",
  ready: "Authorization ready",
  continueDescription:
    "Review the selected bank and ledger account before continuing.",
  starting: "Starting authorization…",
  authorize: "Continue to your bank",
  unavailable: "Bank authorization could not start. Try again in a moment.",
  bankUnavailable:
    "This bank is unavailable for the selected country or login type. Go back and check your selection.",
  invalidAuthorizationResponse:
    "Enable Banking did not return a usable authorization link. Try again or contact your administrator.",
  redirectNotRegistered:
    "The callback URL is not registered in Enable Banking. Ask your administrator to add it in the Control Panel.",
  applicationAccessDenied:
    "Enable Banking denied the app access. Ask your administrator to check its activation and permissions in the Control Panel.",
  noLinkedAccounts:
    "Enable Banking requires a linked account. Link your bank account to the app in the Control Panel and try again.",
  authorizationRequestRejected:
    "Enable Banking rejected the authorization request. Ask your administrator to check the request details in the Control Panel.",
  forbidden: "You do not have access to this company and bank account.",
  invalidAccount: "This bank consent is unavailable or has expired.",
  expiryTitle: "Bank consent expires soon",
  bankStep: "1 of 4 · Choose your bank",
  ledgerStep: "2 of 4 · Choose the ledger account",
  authorizeStep: "3 of 4 · Authorize read access",
  next: "Choose ledger account",
  back: "Back to bank",
  createAccount: "Create a new bank ledger account",
  noLedger:
    "This company has no bank ledger account yet. We prepared one for you.",
  search: "Search for your bank",
  noBanks: "No banks match. Try another name, country or login type.",
  loading: "Loading bank directory…",
  unconfigured:
    "Ask the server administrator to configure the Enable Banking application ID and signing key.",
  directoryUnavailable:
    "The bank directory is unavailable. Try loading it again.",
  retry: "Retry",
  newLedgerName: "Bank {{bank}}",
  ledgerHint:
    "Every transaction from this bank is booked on this ledger account.",
  ledgerSuggested: "Suggested because the name matches your bank.",
  ledgerCode: "Account code",
  ledgerName: "Account name",
  creatingLedger: "Creating…",
  createLedgerAction: "Create and use",
  cancel: "Cancel",
  authorizeHint:
    "Your bank opens in this tab. After you approve read access, you come back here and the import starts on its own.",
  accountNumber: "Account {{ordinal}}",
  accountTypes: {
    current: "Current account",
    savings: "Savings account",
    card: "Card account",
    loan: "Loan account",
  },
};
