export const translations = {
  own: {
    add: "Add person",
    hint: "People for whom other amounts apply.",
    title: "Own limits",
  },
  tag: "Limits",
  enums: {
    window: { day: "Day", week: "Week", month: "Month" },
    mode: { buy: "Buy credits", ask: "Ask an administrator" },
    source: { default: "Default", own: "Own limit", none: "No limit" },
    requestStatus: {
      open: "Open",
      approved: "Approved",
      declined: "Declined",
    },
  },
  refused: {
    day: {
      reached:
        "Your daily limit of {{limit}} credits is used up. It starts again {{resetsAt}}.",
      tooLittle:
        "This needs at least {{needed}} credits. Your daily limit of {{limit}} credits has {{left}} left and starts again {{resetsAt}}.",
    },
    week: {
      reached:
        "Your weekly limit of {{limit}} credits is used up. It starts again {{resetsAt}}.",
      tooLittle:
        "This needs at least {{needed}} credits. Your weekly limit of {{limit}} credits has {{left}} left and starts again {{resetsAt}}.",
    },
    month: {
      reached:
        "Your monthly limit of {{limit}} credits is used up. It starts again {{resetsAt}}.",
      tooLittle:
        "This needs at least {{needed}} credits. Your monthly limit of {{limit}} credits has {{left}} left and starts again {{resetsAt}}.",
    },
    ask: "Need more now? Ask for a higher limit: {{url}}",
    contact: "An administrator can raise your limit.",
    message: "{{reason}} {{next}}",
  },
  errors: {
    validation: "Check the marked fields and try again.",
    network: "No connection. Try again.",
    unauthorized: "Sign in to continue.",
    forbidden: "Only administrators can do this.",
    notFound: "This person or request no longer exists.",
    server: "That did not work. Nothing was changed. Try again.",
    unsaved: "Save or discard your changes first.",
    conflict: "This changed in the meantime. Load the page again.",
    amountMissing:
      "Enter an amount for your own limit, or choose another option.",
    alreadyOpen:
      "You already have an open request. You get a mail when it is decided.",
    alreadyDecided: "This request is already decided.",
    notHigher: "Enter more than your current limit of {{limit}} credits.",
    noLimitSet: "You have no limit for this period.",
    onlyAsk:
      "On this platform people buy credits. There is nothing to request.",
    locked: "This platform sells credits. There are no limits to set.",
  },
  fields: {
    mode: "When someone reaches their limit",
    timeZone: "Time zone",
    day: "Credits per day",
    week: "Credits per week",
    month: "Credits per month",
    limits: "Limits",
    locked: "Fixed",
    openRequests: "Open requests",
    user: "Person",
    userId: "Person",
    userIdHint: "Whose limits you want to see",
    daySource: "Limit per day",
    weekSource: "Limit per week",
    monthSource: "Limit per month",
    decision: "Decision",
    requestId: "Request",
    note: "Answer to the person (optional)",
    window: "Which limit?",
    amount: "New limit in credits",
    reason: "What do you need it for?",
    request: "Request",
    exempt: "Not limited",
    applied: "Applied",
  },
  settings: {
    title: "Limits",
    description:
      "How many credits each person may use per day, week and month, and what happens at the limit.",
    changeTitle: "Change limits",
    changeDescription:
      "Set the limits everybody starts with. An amount left out stays as it is, null means no limit.",
    buyHint:
      "People see prices and plans and buy credits themselves. A limit set here still applies.",
    askHint:
      "Prices and plans disappear. People use the credits of their limits and ask you for more. You get a mail.",
    changeMode: "Change under Modules",
    everybody: "Limits for everybody",
    everybodyHint:
      "Set one, two or all three. An empty field means no limit. The first one reached stops the next request, a running answer always finishes. 1 credit stands for {{creditValue}}.",
    openEnd:
      "Without a limit, everybody can use as much as they want at your cost.",
    startsDay: "Starts every day at 00:00",
    startsWeek: "Starts on Monday at 00:00",
    startsMonth: "Starts on the 1st at 00:00",
    timeZoneUnset: "Until you save, UTC applies: days start at 00:00 UTC.",
    timeZoneHint:
      "Midnight in this time zone starts a new day, week and month.",
    save: "Save limits",
    saveNext: "Save and continue",
    back: "Back",
    chooseTimeZone: "Choose a time zone",
    saved: "Saved. The limits apply from the next request on.",
  },
  user: {
    change: "Change limit",
    account: "Open account",
    title: "Limits",
    description: "What this person used and what they may use.",
    changeTitle: "Change a person's limits",
    changeDescription:
      "Give one person their own limit per day, week or month, or decide their open request.",
    used: "{{used}} of {{limit}} credits used",
    usedNoLimit: "{{used}} credits used, no limit",
    resets: "Starts again {{at}}",
    defaultOf: "Default: {{limit}}",
    defaultNone: "Default: no limit",
    exempt: "Administrators are not limited.",
    save: "Save limits",
    saved: "Saved. The limits apply from the next request on.",
  },
  request: {
    asksDay: "{{name}} asks for {{amount}} credits per day",
    asksWeek: "{{name}} asks for {{amount}} credits per week",
    asksMonth: "{{name}} asks for {{amount}} credits per month",
    approve: "Set this limit",
    decline: "Decline",
    decided: "Decided. {{name}} gets a mail.",
  },
  requests: {
    title: "Limit requests",
    description: "Who asks for a higher limit. The oldest request comes first.",
    empty: "No open requests",
    emptyHint: "New requests appear here and reach you by mail.",
    open: "Decide",
  },
  mine: {
    title: "Your limits",
    description: "What you used and when it starts again.",
    unlimited: "You have no limit.",
    exempt: "You are an administrator. Nothing limits you.",
    notEnough: "This needs more credits than your limits have left.",
    formTitle: "Ask for a higher limit",
    postDescription: "Ask the administrators for a higher limit.",
    submit: "Send request",
    waitingDay:
      "You asked for {{amount}} credits per day. You get a mail when it is decided.",
    waitingWeek:
      "You asked for {{amount}} credits per week. You get a mail when it is decided.",
    waitingMonth:
      "You asked for {{amount}} credits per month. You get a mail when it is decided.",
    lastDeclined: "Your last request was declined.",
    lastApproved: "Your last request was approved.",
    contact: "An administrator can raise your limits.",
  },
  success: {
    title: "Done",
    description: "The limits are up to date.",
    sent: "Request sent",
    sentHint: "You get a mail when it is decided.",
  },
  mail: {
    requestSubject: "{{name}} asks for a higher limit",
    reason: "Reason",
    usage: "Usage and limits",
    window: "Period",
    used: "Used",
    limit: "Limit",
    requestButton: "Set or decline the limit",
    approvedSubjectDay: "You can now use {{amount}} credits per day",
    approvedSubjectWeek: "You can now use {{amount}} credits per week",
    approvedSubjectMonth: "You can now use {{amount}} credits per month",
    approvedNone: "Your limit has been removed",
    declinedSubject: "Your limit stays as it is",
    greeting: "Hello {{name}},",
    approvedBody: "your new limit applies right away.",
    declinedBody: "an administrator has declined your request.",
    noteTitle: "Their answer:",
    answerButton: "See your limits",
  },
};
