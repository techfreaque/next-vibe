export const translations = {
  credits: "{{count}} credits",
  unknown: "unknown",
  more: "{{count}} more",
  open: "Open {{provider}}",
  nothingEarned: "nothing earned",
  allModels: "All models",
  allProviders: "All providers",
  steps: {
    topUp: {
      title: "Top up {{amount}} at {{provider}}",
      effect:
        "Together with the rest, that lasts about {{covers}} at the current use. Only Max can pay. What is paid in stays there.",
    },
    assign: {
      title: "Assign {{unassigned}} to the API key at {{provider}}",
      effect:
        "The credits are bought, but calls can only use what is on the key. Costs nothing.",
    },
    reread: {
      title: "Read the balances again",
      effect:
        "Do this after the payment. This case ends by itself within an hour once the money lasts {{enough}}.",
      link: "Read balances",
    },
    usage: {
      title: "See who uses {{provider}}",
      effect:
        "Shows people, models and cost of the last 7 days. Changes nothing.",
      link: "Open the usage report",
    },
    compare: {
      title: "Compare the calls listed at {{provider}} with ours",
      effect:
        "Look for times and models we do not know. If you find some, create a new key there, put it into {{setting}} on both servers and delete the old one. That stops a stolen key at once.",
    },
    key: {
      title: "Check the access at {{provider}}",
      effect:
        "Sign in and see whether the key still works. Its setting is {{setting}}.",
    },
    write: {
      title: "Write to {{provider}}",
      effect:
        "Tell them that their credit at {{hosts}} is used up. Only they can fill it.",
    },
    absorbed: {
      title: "See what we paid and charged to nobody",
      effect:
        "Lists failed and stopped answers per provider and day. Changes nothing.",
      link: "Open absorbed costs",
    },
    margins: {
      title: "Calculate the margin of every model again",
      effect:
        "Shows cost and income per provider and model for the last full day. Changes nothing.",
      link: "Open the margin check",
    },
    prices: {
      title: "Compare our prices with the providers' prices",
      effect:
        "Shows which list prices are out of date. With --write it puts the new ones into the code, and they go live with the next release.",
    },
    reconcile: {
      title: "Compare the last 3 days again",
      effect:
        "Shows billed and booked amounts per model. Late bookings disappear from the list. Stores nothing.",
      link: "Open the comparison",
    },
    refunds: {
      title: "Look at the refunds of the last 7 days",
      effect:
        "Shows who got money back and for which payment. Changes nothing.",
      link: "Open the refunds",
    },
    disputes: {
      title: "Answer the disputes",
      effect:
        "Shows every open dispute with the day the bank needs our answer.",
      link: "Open the disputes",
    },
    cancellations: {
      title: "Look at the plans that ended",
      effect:
        "Shows who left, on which plan and how they paid. Changes nothing.",
      link: "Open the ended plans",
    },
    supplier: {
      title: "Find the payments for these receipts",
      effect:
        "Shows the receipts that wait for the bank. Import the newest bank statement or assign the payment by hand.",
      link: "Open the receipts",
    },
    checkout: {
      title: "Count the checkouts again",
      effect: "Shows how many buyers tried and how many paid. Sends nothing.",
      link: "Count again",
    },
    attempts: {
      title: "Look at the latest card attempts",
      effect:
        "Shows each attempt with the answer of the bank. Changes nothing.",
      link: "Open the attempts",
    },
    topUpOpen: {
      title: "Top up at {{provider}}",
      effect: "Only Max can pay. What is paid in stays there.",
    },
    freeLimit: {
      title: "Look at today's limit for free credits",
      effect: "Shows how much of it is used and who uses it. Changes nothing.",
      link: "Open the limit",
    },
  },
  cause: {
    unassigned:
      "{{unassigned}} of bought credits are not on the API key, so calls cannot use them.",
    autoTopUpFailed:
      "The automatic top-up should run below {{trigger}}, but it failed.",
    autoTopUpDue:
      "The balance is below {{trigger}}, and the automatic top-up has not come in yet.",
    moreUse:
      "More use than normal: {{spend}} in the last 24 hours instead of {{normal}}.",
    normalUse: "Normal use. The last top-up is almost used up.",
    unreadable: "The provider answered: {{reason}}",
    hosts:
      "{{provider}} passes our calls on to other hosts, and its own credit at {{hosts}} is used up. Ours is fine.",
    unexplained: "Calls that we did not record, or somebody else uses our key.",
    absorbed:
      "{{absorbed}} went into answers that nobody was charged for. The prices are not the cause.",
    onePerson: "One account makes {{share}} of it.",
    manyPeople:
      "Several people use more at the same time. Accounts: {{accounts}}.",
    nothingBooked: "We booked nothing for these models on that day.",
    bookedLess: "The provider billed more than we booked.",
    bookedMore: "We booked more than the provider billed.",
    declined: "The banks declined {{declines}} attempts.",
    notReached:
      "No attempt reached a bank. The checkout page or the messages from the payment provider may be broken.",
    usedUp: "Normal use. The last top-up is used up.",
    free: "{{freeShare}} of it ran on free credits, which we pay for.",
  },
  ifNothing: {
    bookedMore:
      "Nobody loses money. The margin we show is lower than the real one by this amount.",
    stop: "Models that stop, because no other provider has them ({{stopCount}}): {{stopNames}}.",
    noStop: "No model stops, because other providers have them all.",
    move: "Models that switch to another provider, which can cost more: {{moveCount}}.",
    unreadable:
      "We would not see it if the money there ran out, and calls would fail without a warning.",
    hosts: "The models keep answering, but each answer costs us more.",
    covered:
      "Nothing breaks, the income covers it. The balance of {{left}} only ends sooner.",
    loss: "We lose money with each of these answers.",
    unexplained:
      "If it is a stolen key, it goes on until the money there is gone.",
    search:
      "Web search goes on with another search engine. Only people who picked {{provider}} themselves get an error.",
    searchStops: "Web search stops, because no other search engine is set up.",
  },
  proof: {
    calls: "Calls: {{calls}}, accounts: {{accounts}}",
    split:
      "Explained by our own records: {{explained}}. Still being booked: {{timing}}. Unexplained: {{unexplained}}",
    estimate:
      "The cost is calculated from our own records, because the provider does not publish it",
    read: "Balance read on {{time}}: {{left}}",
    prices: "Prices per 1M tokens, input/output: {{prices}}",
    lastPaid: "Last payment: {{time}}",
  },
  over: {
    money: {
      subject: "{{provider}}: {{left}} lasts {{lasts}}",
      summary: "That is enough at the current use. Nothing is left to do.",
    },
    subject: "{{provider}}: back to normal",
    named: "Over: {{subject}}",
    summary: "The checks no longer find it. Nothing is left to do.",
  },
  figures: {
    left: "Left",
    lasts: "Lasts",
    daySpend: "Spent in 24 hours",
    stop: "Models that would stop",
    paid: "Paid by our users",
    loss: "Loss",
    unexplained: "Unexplained",
    limit: "Warning limit",
    topAccount: "Largest account",
    window: "Period",
    missing: "Missing to the target",
    margin: "Margin of {{name}}",
    billed: "Billed by the provider",
    booked: "Booked by us",
    refunded: "Refunded to customers",
    sales: "Sales that day",
    protective: "Fraud protection refunds",
    disputes: "Disputes",
    atRisk: "Money at risk",
    ended: "Plans ended",
    receipts: "Receipts without payment",
    buyers: "Buyers who tried",
    paying: "Buyers who paid",
    cost: "Paid to providers",
    earned: "Earned",
  },
  tables: {
    below: "Below the target",
    gaps: "Billed above our list price",
    perModel: "Per model",
    margin: "Margin",
    cost: "Cost",
    earned: "Earned",
    why: "Why",
    host: "Host",
    listed: "At list price",
    billed: "Billed",
    answers: "Answers",
    difference: "Difference",
  },
  cases: {
    low: {
      subject: "{{provider}} is empty in {{lasts}}: {{left}} left",
      summary:
        "{{provider}} has {{left}} left and uses {{rate}}. That lasts {{lasts}}.",
    },
    spent: {
      subject: "{{provider}} is empty",
      summary:
        "The balance at {{provider}} is {{left}}. Calls there fail until we top up.",
    },
    empty: {
      subject: "{{provider}} refuses our calls: the money is used up",
      summary:
        "{{provider}} has turned down calls since {{since}}, because our money there is used up. Left: {{left}}.",
    },
    unreadable: {
      subject: "{{provider}}: no balance reading for {{stale}}",
      summary:
        "We have not been able to read the balance at {{provider}} for {{stale}}.",
    },
    hosts: {
      subject: "{{provider}} is out of credit at a host: answers cost more",
      summary:
        "{{provider}} has no credit left at {{hosts}} and uses dearer hosts for our calls.",
    },
    covered: {
      subject: "{{provider}}: {{ratio}} times the usual spending, covered",
      summary:
        "{{provider}} cost {{spend}} in {{hours}}, {{normal}} is normal. Our users paid {{billed}} for it, so we lose nothing.",
    },
    coveredNew: {
      subject: "{{provider}}: {{spend}} in {{hours}}, covered",
      summary:
        "{{provider}} cost {{spend}} in {{hours}}. In the week before, nobody used it. Our users paid {{billed}} for it, so we lose nothing.",
    },
    loss: {
      subject: "{{provider}}: {{loss}} lost in {{hours}}",
      summary:
        "{{provider}} cost {{spend}} in {{hours}}, but our users paid only {{billed}} for it.",
    },
    unexplained: {
      subject: "{{provider}}: {{unexplained}} spent without an explanation",
      summary:
        "{{provider}} took {{spend}} from our balance in {{hours}}. Our records do not explain {{unexplained}} of it.",
    },
    margin: {
      subject: "{{name}} earns {{margin}} instead of {{target}}",
      summary:
        "On {{day}}, {{missing}} is missing to the target of {{target}}. Providers or models below it: {{count}}.",
      cause: "The prices do not cover the cost.",
      ifNothing: "The same loss comes back every day these models are used.",
    },
    listPrice: {
      subject: "{{name}} costs more than our list price, {{missing}} a day",
      summary:
        "On {{day}}, hosts billed more than the price we show: {{count}}. Our users pay the shown price, so we paid {{missing}}.",
      cause:
        "The provider changed its price, and our list still has the old one.",
      ifNothing: "We pay the difference for every answer.",
    },
    dayMargin: {
      subject: "{{day}}: margin of {{margin}}",
      summary:
        "On {{day}} the providers cost more of our income than planned. Left over: {{amount}}.",
      cause:
        "Free use, answers nobody was charged for, or prices that are too low.",
      ifNothing: "The same can happen again tomorrow.",
    },
    billingGap: {
      subject: "{{provider}} and our books differ by {{amount}}",
      summary:
        "The bill of {{provider}} for {{day}} and our records differ. Models: {{count}}. The largest difference: {{name}}.",
      cause: "Some calls were billed but not booked.",
      ifNothing:
        "The margin we show is wrong by this amount, and such calls stay unpaid.",
    },
    refunds: {
      subject: "{{rate}} of the payments of {{day}} were refunded",
      summary:
        "{{refunded}} of {{paid}} payments of {{day}} were given back, {{amount}} in total. Fraud protection refunds are not counted.",
      cause: "Not known yet. The reasons are in the refunds.",
      ifNothing:
        "Nothing breaks. If there is a common cause, more people will ask for their money.",
    },
    disputes: {
      subject: "{{count}} card disputes on {{day}}: {{amount}}",
      summary:
        "On {{day}}, {{count}} cardholders disputed a payment, {{amount}} in total.",
      cause: "Stolen cards, or customers who did not recognise the charge.",
      ifNothing:
        "Without an answer the bank usually decides for the cardholder. Too many disputes can cost us the card checkout.",
    },
    cancellations: {
      subject: "{{count}} paid plans ended on {{day}}, {{normal}} is normal",
      summary:
        "On {{day}}, {{count}} customers lost their paid plan. {{normal}} a day is normal.",
      cause:
        "Cancelled plans that reached their last day, and failed renewals.",
      ifNothing: "The customers are gone, and we do not know why.",
    },
    supplier: {
      subject: "{{supplier}}: {{count}} receipts without a payment",
      summary:
        "{{count}} receipts of {{supplier}} have no payment in the bank, the oldest from {{since}}.",
      cause:
        "The bank statement is not imported yet, or the payment came from another account.",
      ifNothing:
        "The books stay open for these receipts, and the costs are missing in the bank reconciliation.",
    },
    checkout: {
      subject: "Nobody has paid with {{provider}} for {{lasts}}",
      summary:
        "{{buyers}} buyers tried to pay with {{provider}} and nobody finished. Normally {{normal}} of them pay.",
      cause: "The checkout does not finish.",
      ifNothing: "We lose every sale as long as the checkout is broken.",
    },
    lowUnknown: {
      subject: "{{provider}} is running low: {{left}} left",
      summary:
        "{{provider}} has {{left}} left. The warning limit is {{threshold}}.",
    },
  },
  marginCauses: {
    shownPrice: "Cost above the shown price",
    paidPrice: "Paid price below target",
    ledgerMargin: "Booked usage below target",
    absorbed: "Failed or uncharged requests",
    unsettled: "Provider receipts missing from the ledger",
    unexplained: "Unexplained wallet debits",
  },
  perHour: "{{amount}} an hour",
  perDay: "{{amount}} a day",
};
