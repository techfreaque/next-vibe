export const translations = {
  mail: {
    amountState: "Reserved card payment of {{amount}}: {{state}}.",
    state: "Reserved card payment: {{state}}.",
    failed: "Decision could not be confirmed",
    age: "Time reserved",
    risk: "Risk score",
    account: "Account",
    plan: "Plan",
    why: "Why it happened",
    needs: "Needs you",
    review:
      "Review the authorization in Payment risk. Confirm whether Whop captured it or is still holding it.",
    done: "No further action",
    voidNext:
      "The authorization was cancelled. No card charge needs reversing.",
    handled: "The authorization has been handled.",
  },
  title: "Whop payment holds",
  description: "Find held card payments and complete their capture or void.",
  dryRun: "Preview only",
  submit: "Check holds",
  matched: "Open holds",
  handled: "Decisions sent",
  overdue: "Overdue holds",
  overdueAlert:
    "A Whop card authorization has been open for more than {{minutes}} minutes.",
  error: "Whop holds could not be checked.",
};
