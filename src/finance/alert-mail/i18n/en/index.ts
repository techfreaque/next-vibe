export const translations = {
  metric: {
    balance: "Balance",
    threshold: "Threshold",
    elapsed: "Elapsed hours",
    runway: "Estimated hours remaining",
    spend: "Spend",
    cost: "Provider cost",
    charged: "Charged to customers",
    billed: "Billed credits",
    count: "Checkouts without payment",
    rate: "Rate",
    average: "Recent daily average",
    disputes: "Disputes",
    refunds: "Refunds",
    cancellations: "Paid subscriptions ended",
    cap: "Spend cap",
    margin: "Net margin",
    ledger: "Ledger cost",
    unexplained: "Unexplained difference",
    unavailable: "The provider balance could not be read.",
    emptyHosts:
      "{{provider}} has no credit left with its own hosts: {{hosts}}. Input and output per 1M tokens now: {{prices}}. Our balance is fine, so write to {{provider}}.",
    exhausted:
      "The provider is refusing calls because its allowance is exhausted.",
    topUp:
      "Check the wallet and API key limit, then top up or raise the key limit as needed.",
  },
  action: "What to do",
  buyers: "Buyers",
  paid: "Paid checkouts",
  declined: "Bank declines",
  sincePaid: "Hours since last payment",
  margins: "Check pricing and provider charges for the biggest contributors.",
  spend:
    "Check the provider’s recent spend and the corresponding usage ledger.",
  refunds: "Review the refund reasons for a common cause.",
  disputes: "Open the disputed payments and check their response deadlines.",
  cancellations:
    "Check why paid terms ended, including failed renewals and expired prepaid terms.",
  billing: "Compare the provider bill with the usage ledger.",
  checkout: "Check the card checkout and payment webhooks.",
  checkoutDeclined:
    "Review what the unfinished checkouts have in common. Some attempts reached the bank.",
};
