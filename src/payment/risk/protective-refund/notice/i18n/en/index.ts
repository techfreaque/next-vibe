export const translations = {
  list: {
    reason: "Delivery problem",
    since: "Case opened",
    title: "Refund notices with problems",
    description:
      "Customers we refunded for fraud protection who still have no working notice: the mail bounced, was abandoned, or never went out.",
    empty: "Every refunded customer has a notice.",
  },
  settle: {
    title: "Settle refund notice",
    description:
      "Record a notice you sent by hand, or send the standard notice again. A notice that is on record as sent is never sent twice.",
    caseId: "Refund case",
    action: "What to do",
    actionHelp:
      "Record needs the message ID of the mail you sent. Resend uses the standard text in the customer's language.",
    messageId: "Message ID",
    messageIdHelp:
      "From the mail tool's answer. The mail must have gone to this customer and must not have bounced.",
    submit: "Settle notice",
    done: "The notice is settled.",
    queued:
      "The mail provider's limit is reached. The notice goes out on the next run, within 30 minutes.",
  },
  problem: {
    bounced: "Mail bounced",
    abandoned: "Sending abandoned",
    notSent: "Never sent",
    unfinished: "Refund not finished",
  },
  action: {
    record: "Record a mail sent by hand",
    resend: "Send the standard notice again",
  },
  errors: {
    forbidden: "Administrator access required.",
    missing: "This case has no open notice problem.",
    noMail: "No delivered mail with this message ID to this customer.",
    conflict: "This notice was sent or settled in the meantime.",
    alreadySent:
      "This mail is on record as sent. Record it with its message ID instead.",
    ownText:
      "The standard text does not fit: not every payment in this case was refunded by us. Write to the customer, then record that mail.",
    unconfirmed:
      "The mail server did not confirm the notice. Check the error log before you try again.",
    failed: "The refund notice could not be processed.",
  },
};
