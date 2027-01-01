export const translations = {
  event: {
    fraudRule: "A fraud rule matched",
    flagged: "A payment was flagged",
    manyMethods: "Several payment methods tried",
    refunded: "Payment refunded",
    disputed: "Card dispute",
    held: "Reserved payment not decided",
  },
  flaggedBy: {
    issuer: "The card issuer",
    resolutionCenter: "The customer, in Whop's Resolution Center,",
  },
  trigger: {
    manual: "An admin started the refund.",
    blockedCard:
      "The card belongs to an account that is blocked from card payments, so the app refunded it.",
    riskRule: "A fraud rule refunded it.",
    flagged:
      "The bank or the customer flagged a payment of this account, so the app refunded it.",
    issuerAlert:
      "The card issuer warned of fraud, and the provider refunded it.",
    provider: "The payment provider refunded it on its own.",
    admin: "An admin refunded it.",
    duplicate:
      "The customer paid twice when changing the card, so the app refunded one payment.",
    standard: "The payment provider reported the refund.",
  },
  deleted: "deleted account",
  noAmount: "unknown amount",
  noDeadline: "no deadline given",
  steps: {
    dossier: {
      title: "Look at every card attempt of the account",
      effect:
        "Shows cards, names, addresses and linked accounts. Changes nothing.",
      link: "Open the account's payments",
    },
    refund: {
      title: "Give back {{amount}}",
      effect:
        "Choose this if the attempts below do not look like one real person. Sends the money back to the card, ends the plan, takes back the unused credits, blocks card payments on the account and tells the customer. Cannot be undone.",
      link: "Open the refund",
    },
    keep: {
      title: "Keep the money",
      effect:
        "Choose this if it looks like one real person. Closes this case and changes nothing else.",
      link: "Close the case",
      note: "Checked: one real person, we keep the payments.",
    },
    block: {
      undoReason: "Checked: one real person.",
      title: "Stop card payments on this account",
      effect:
        "Choose this if the attempts below look like stolen cards. The account keeps its credits and can still pay with crypto.",
      link: "Open the block",
      reason:
        "Several payment methods within minutes, looks like stolen cards.",
    },
    sweep: {
      title: "Decide the reserved payment now",
      effect:
        "Checks every reserved payment again and then charges or releases it. A charged payment can be refunded later.",
      link: "Open the check",
    },
    dispute: {
      title: "Answer the dispute by: {{deadline}}",
      effect:
        "Shows the dispute, its reason and our evidence. The answer itself is given at the payment provider.",
      link: "Open the dispute",
    },
    told: {
      title: "Look whether the customer got the mail",
      effect:
        "Shows our sent mails to {{email}}. If none is about the refund, write to them. A second mail does no harm.",
      link: "Open sent mails",
      close: "Close the case once the customer knows",
      closeEffect: "Closes this case and changes nothing else.",
      closeNote: "The customer knows about the refund.",
    },
  },
  figures: {
    attempts: "Card attempts",
    amount: "Amount",
    paid: "Paid by this account so far",
    score: "Risk score",
    fee: "Fee that stays with the provider",
    told: "Customer told",
    yes: "yes",
    no: "no",
    deadline: "Answer by",
    account: "Account",
    payments: "Payments",
  },
  cases: {
    decided: {
      subject: "Settled: account {{account}}",
      summary: "Nothing is left to decide about account {{account}}.",
    },
    fraudRule: {
      subject: "Decide on {{amount}}: a fraud rule matched account {{account}}",
      summary:
        "A fraud rule matched a card payment of account {{account}}. The money is still with us. Keep it or give it back?",
      ifNothing:
        "We keep the money. If the cardholder reports the payment, the bank takes it back and charges us a fee.",
    },
    flagged: {
      subject: "Decide on {{amount}}: account {{account}} was flagged",
      summary:
        "{{who}} flagged a payment of account {{account}}. Payments the app refunds on its own: {{returning}}. Payments that wait for you: {{count}}.",
      ifNothing:
        "We keep the money. If the cardholder reports the payment, the bank takes it back and charges us a fee.",
    },
    flaggedReturned: {
      subject: "Account {{account}} was flagged, nothing to decide",
      summary:
        "{{who}} flagged a payment of account {{account}}. No other payment waits for you. Payments the app refunds on its own: {{returning}}.",
      ifNothing: "Nothing. You get a mail for each refund.",
    },
    methodsPaid: {
      subject:
        "Decide on {{amount}}: account {{account}} tried several payment methods",
      summary:
        "Account {{account}} tried several payment methods within minutes, and {{amount}} was charged. Keep it or give it back?",
      ifNothing:
        "We keep the money. If the cardholder reports the payment, the bank takes it back and charges us a fee.",
    },
    methodsUnpaid: {
      subject:
        "Account {{account}} tried several payment methods, nothing was charged",
      summary:
        "Account {{account}} tried several payment methods within minutes. No attempt went through, so there is nothing to refund.",
      ifNothing:
        "The account can try again. Each card payment that goes through gets a risk score. The case closes after a day without new attempts.",
    },
    refunded: {
      subject: "{{amount}} refunded to account {{account}}",
      summary:
        "{{amount}} went back to account {{account}}. Nothing is left to do.",
      ifNothing: "Nothing. The refund is recorded.",
    },
    refundedUntold: {
      subject:
        "{{amount}} refunded to account {{account}}, customer may not know",
      summary:
        "{{amount}} went back to account {{account}}, but we cannot confirm that the customer got our mail.",
      ifNothing: "The customer may be surprised by the refund and write to us.",
    },
    disputed: {
      subject: "Card dispute over {{amount}}, account {{account}}",
      summary:
        "The bank of account {{account}} disputes {{amount}}. Answer by: {{deadline}}.",
      ifNothing:
        "Without an answer the bank usually decides for the cardholder, and the money is gone.",
    },
    disputeClosed: {
      subject: "Card dispute over {{amount}} is closed, account {{account}}",
      summary:
        "The dispute over {{amount}} of account {{account}} is closed. Nothing is left to answer.",
      ifNothing: "Nothing.",
    },
    held: {
      subject: "{{amount}} reserved for {{minutes}} minutes, not decided",
      summary:
        "A card payment of account {{account}} is reserved but neither charged nor released.",
      ifNothing:
        "The app tries again by itself. After {{hours}} hours Whop charges the card, decided or not.",
    },
  },
};
