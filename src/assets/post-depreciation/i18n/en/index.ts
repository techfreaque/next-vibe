export const translations = {
  title: "Book depreciation",
  description:
    "Review one asset and month. Confirmation records a book expense in the general ledger. Tax depreciation and projections stay separate.",
  company: "Company",
  asset: "Fixed asset",
  month: "Book month",
  monthHelp: "Enter the month as YYYY-MM.",
  from: "Accrual from",
  through: "Accrual through",
  bookingDate: "Journal date",
  amount: "Book charge",
  receiptAmount: "Original charge",
  currency: "Functional currency",
  debit: "Debit · Depreciation expense",
  credit: "Credit · Accumulated depreciation",
  approvalReference: "Accountant's approval reference",
  preview: "Review entry",
  post: "Post book depreciation",
  confirmHelp: "Check the amount, accounts and journal date before posting.",
  confirm: "I approve these lines for the general ledger.",
  token: "Review reference",
  blocked: "Posting blocked",
  receipt: "Journal history",
  status: "Status",
  posted: "Posted",
  reversed: "Reversed",
  journal: "Original journal entry",
  reversal: "Reversal entry",
  blockers: {
    currency:
      "The asset and its approval must use the company's configured functional currency.",
    precision:
      "Acquisition cost and residual value must be recorded in whole minor units of the functional currency.",
    unsupported:
      "The selected month has no supported commissioned book schedule.",
    zero: "The book charge rounds to zero for this month.",
    future: "Review this month for posting on or after its last day.",
    period:
      "The journal date needs an open accounting period without a conflicting locked or closed period.",
    year: "A completed year-end close covers this journal date or a later date. Ask the accountant to review the adjustment.",
    approval:
      "The accountant must approve a current account pair for this asset, company, country and month.",
    accounts:
      "The approved accounts must still be active, postable and correctly classified in this company's chart.",
  },
  errors: {
    validation: "Check the month, asset and confirmation.",
    signIn: "Sign in to review book depreciation.",
    forbidden: "This company requires an accountant, admin or owner.",
    notFound: "The fixed asset was not found in this company.",
    stale: "Open a fresh review before posting.",
    posted:
      "This asset and month already have a journal entry. Open the review to see its history.",
    history:
      "The journal history has inconsistent links. Ask the accountant to reconcile it.",
    server: "The depreciation request could not be completed.",
    network: "The accounting service is unreachable.",
    unsaved: "Your confirmation has not been submitted.",
  },
};
