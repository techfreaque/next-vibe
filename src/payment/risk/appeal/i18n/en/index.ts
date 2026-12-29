export const translations = {
  tag: "Protective refund appeals",
  customer: {
    title: "Card payment appeals",
    refundedTitle: "We refunded {{amount}}",
    voidedTitle: "We cancelled a payment of {{amount}}",
    paidOn: "Card payment of {{date}}",
    description:
      "See card payments we refunded or cancelled for security reasons and track your appeals.",
    appeal: "Appeal with ID check",
    decidedOn: "Decision recorded on {{date}}",
    reason:
      "We refunded this payment because we couldn't confirm the cardholder made it.",
    reasonVoided:
      "We cancelled this payment before charging your card because we couldn't confirm the cardholder made it.",
    notStarted: "Not started",
    approved: "You can make a new card purchase.",
    denied: "You can still pay with crypto and use the free plan.",
  },
  submit: {
    title: "Appeal a payment decision",
    description:
      "Enter the card details for this payment. Upload an ID that shows the cardholder’s name and a selfie holding the ID and the handwritten code. You can cover everything on the ID except your name and photo.",
    cardLast4: "Last four digits of the card",
    issuerCountry: "Card issuer country",
    countryHelp: "Use the two-letter country code, such as US or DE.",
    documentType: "Type of ID",
    document: "Photo of your ID",
    selfie: "Selfie with your ID and code",
    privacy:
      "A person reviews your appeal and compares the photos. We keep the photos in our database until the decision, then delete them. No AI provider receives them.",
    consent:
      "I consent to a person comparing my face in the selfie with my ID photo for this appeal.",
    message: "What happened?",
    send: "Send appeal",
    done: "Your appeal is on file.",
  },
  review: {
    title: "Protective refund appeals",
    description:
      "Review customer appeals for payments refunded for security reasons.",
    allStatuses: "All statuses",
    clearFilters: "Clear filters",
    empty: "No appeals match these filters.",
    customer: "Account ID",
    identity: "ID check for this refund",
    openProof: "Open proof",
    proofInstructions:
      "Check the cardholder name against the ID, compare the photos, and verify the handwritten code before deciding.",
    cardMatched: "The submitted card digits and issuer country match.",
    cardUnverified: "The submitted card details could not be verified.",
    noIdentity: "None on file",
    submittedAt: "Appeal received",
    decidedAt: "Decision recorded",
    reviewer: "Reviewer ID",
    deletedReviewer: "Deleted account",
    decide: "Decide appeal",
    decideDescription: "Record the outcome and the reason for the review.",
    note: "Review note",
    noteHint:
      "Summarize the evidence behind your decision. This note is internal.",
    save: "Record decision",
    saved: "Decision recorded.",
  },
  fields: {
    transaction: "Payment ID",
    status: "Status",
    page: "Page",
    more: "More results",
    appealId: "Appeal ID",
    decision: "Decision",
  },
  status: {
    pending: "Waiting for review",
    approved: "Approved",
    rejected: "Denied",
  },
  decision: {
    approve: "Approve appeal",
    reject: "Deny appeal",
  },
  paging: {
    previous: "Previous page",
    next: "Next page",
  },
  errors: {
    webOnly: "Open this appeal in the app to continue.",
    cardUnavailable: "We could not retrieve the card details for this payment.",
    proofRequired:
      "Approval requires a document, a selfie and matching card details.",
    validation: "Check the fields and try again.",
    network: "Connection lost. Try again.",
    unauthorized: "Sign in to continue.",
    forbidden: "You need admin access to review appeals.",
    notFound: "We couldn't find this appeal.",
    ineligible: "This payment is unavailable for a refund appeal.",
    selfReview: "Another admin must review your appeal.",
    conflict: "A decision is already on file for this appeal.",
    server: "We couldn't complete the request. Try again.",
    unsaved: "You have unsaved changes.",
  },
};
