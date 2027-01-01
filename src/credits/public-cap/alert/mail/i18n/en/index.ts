export const translations = {
  briefWait: "Free requests briefly waited",
  hourClosed: "The hourly free allowance ran out",
  resumed: "Free requests slowed as access resumed",
  onPace:
    "No action needed. The daily pool is on pace at {{percent}} used as of {{time}}.",
  delayed: "Delayed attempts",
  previousHour: "Previous hour: {{count}}",
  visitors: "Visitors delayed",
  waitOffered: "Wait offered",
  waitMax: "Up to {{duration}}",
  abandoned: "No chat activity recorded within {{hours}} hours",
  notMeasured: "Not measured",
  delayedByHour: "Delayed attempts by hour",
  peak: "Peak demand at {{time}}, with {{count}} delayed attempts.",
  quotaUsed: "Free allowance used",
  reviewPace:
    "Review today's allowance if free access needs to last until the reset.",
  projection: "At this pace, it runs out around {{time}}.",
  monitor: "No action needed now.",
  closed: "Free access resumes at {{time}}. Paid credits still work.",
  pace: "Credits per hour",
  action: "What to do",
  review:
    "Review the allowance if free access needs to reopen before the reset.",
  zone: "Time zone",
  reset: "Pool reset",
  allowance: "Credit allowance",
  report: {
    runsOut: {
      subject:
        "Free credits run out about {{time}}, about {{count}} new people would get no answer",
      subjectShort: "Free credits run out about {{time}}",
      summary:
        "At {{now}}, {{used}} of {{cap}} free credits for today are used. At the speed of the last hours the rest lasts until about {{time}}, {{hours}} hours before the reset at {{reset}}.",
      ifNothing:
        "From about {{time}} until {{reset}} nobody gets free answers. Buyers are not affected.",
    },
    usedUp: {
      subject: "Free credits are used up, no free answers until {{reset}}",
      summary:
        "All {{cap}} free credits for today were gone at {{time}}. Free chat opens again at {{reset}}.",
      ifNothing:
        "Free chat stays closed until {{reset}}. Buyers are not affected.",
    },
    solved: {
      subject: "Solved: free credits are enough again",
      summary:
        "{{used}} of {{cap}} free credits were used. {{count}} new people got no answer that day.",
    },
    effects: {
      without: "New people without an answer today",
      waited: "People coming back who had to wait today",
      people: "People with free answers",
      signups: "New accounts",
      buyers: "Free credits buyers used today",
      all: "All free credits today, buyers included",
      allOf: "{{total}} of at most {{ceiling}}",
      cost: "Cost of the free credits",
      newPerHour: "New people answered per hour",
    },
    cause: {
      people:
        "More people than yesterday at this time: {{now}} instead of {{before}}.",
      use: "Each person uses more than yesterday: {{now}} credits instead of {{before}}.",
      cap: "People and use are like yesterday. {{cap}} credits a day are too few for that.",
      unknown: "There is no usage from yesterday to compare with.",
      group: "{{name}}: {{now}} credits, yesterday {{before}}",
    },
    raise: {
      title: "Raise the free credits to {{cap}} a day",
      effect:
        "Works at once and stays until it is changed. Costs up to {{usd}} more a day.",
      enough: "At the current speed that lasts until the reset.",
      short:
        "Even then they run out about {{time}}. More than {{limit}} needs the owner’s yes.",
      link: "Change the amount",
    },
    waves: {
      title: "Check if the new accounts are real people",
      effect:
        "{{now}} new accounts today, {{before}} yesterday. Lists sign-up waves of the last 2 days and changes nothing.",
      link: "Sign-up waves",
    },
    look: {
      title: "See who uses the free credits",
      effect: "Shows today’s numbers and changes nothing.",
    },
  },
};
