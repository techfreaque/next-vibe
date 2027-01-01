import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/en";

export const translations = {
  ...analyticsTranslations,
  margin: {
    title: "Value and margin",
    description:
      "What the used credits are worth, what they cost and who paid for them.",
  },
  get: {
    title: "Usage and cost",
    titleShort: "Usage and cost",
    description: "Who uses AI, with which model and what it costs, day by day.",
    tags: {
      usage: "credit usage",
      margin: "margin",
    },
    fields: {
      actor: {
        label: "Spender",
        description: "Accounts, guests (no account), or both",
      },
      creditKind: {
        label: "Credits",
        description: "Free monthly allowance, pack credits, or both",
      },
      model: {
        label: "Model",
        description: "Only spend on this model id",
      },
      feature: {
        label: "Feature",
        description: "Only spend on this feature (chat, Generate Image, ...)",
      },
      provider: {
        label: "Provider",
        description:
          "Only usage this provider bills us for, by its key, like openrouter",
      },
      person: {
        label: "Person",
        description: "Only what this person used",
      },
      peopleBy: {
        label: "Sort people by",
        description: "The column that orders the list of people.",
      },
      peopleDescending: {
        label: "Largest first",
        description: "Off: the smallest value first.",
      },
      includeInternal: {
        label: "Include admin accounts",
        description: "Count what administrators use too",
      },
    },
    response: {
      personLimits: "Limits of the person",
      window: "Period",
      appliedFilters: "Applied filters",
      kpis: "Key figures",
      spendByActor: "Spend by spender",
      spendByKind: "Spend by credit kind",
      costVsSpend: "Spend value vs provider cost",
      byModel: "By model",
      byFeature: "By feature",
      byProvider: "Providers",
      featureLabels: "Feature names",
      topSpenders: "Top spenders",
    },
    errors: {
      validation: {
        title: "Invalid filters",
        description: "Check the period and filters and try again.",
      },
      unauthorized: {
        title: "Sign in required",
        description: "Sign in as an admin to see credit usage.",
      },
      forbidden: {
        title: "Admins only",
        description: "Only admins can see credit usage.",
      },
      notFound: {
        title: "Nothing found",
        description: "No usage data matches this request.",
      },
      server: {
        title: "Report failed",
        description: "The credit usage report could not be built. Try again.",
      },
      unknown: {
        title: "Unexpected error",
        description: "Something went wrong while loading the report.",
      },
      network: {
        title: "Connection error",
        description: "The server could not be reached.",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "Apply or discard your filter changes first.",
      },
      conflict: {
        title: "Data conflict",
        description: "The data changed while loading. Refresh the report.",
      },
    },
    success: {
      title: "Report ready",
      description: "Credit usage loaded",
    },
  },
  widget: {
    counted: "Counted: {{groups}}",
    group: {
      admins: "Administrators",
      noAdmins: "without administrators",
    },
    extra: {
      creditsPurchased: "Credits bought",
      creditsUnused: "Paid credits not used yet",
      nothingRecorded: "Nothing recorded",
      paidShareHint2:
        "Purchased packs and subscriptions, of spend with known funding; {{missing}} has origin missing",
      costedPct: "Costed %",
      paidShare: "Paid share",
      paidShareHint:
        "Spend from purchased packs and subscriptions; total value {{value}}",
      freeCostHint3:
        "Provider cost of {{credits}} free credits; cost recorded on {{coverage}} of spend",
      fundGrants: "Grants",
      boughtPct: "Purchased %",
      subPct: "Sub %",
      grantsPct: "Grants %",
      unknownPct: "Origin missing %",
      fundingChart: "Spend by funding",
      fundingNote:
        "Which bucket paid each charge: free allowance, signup / newsletter bonus, purchased packs, subscription, referral credits or admin grants. Stamped at charge time; origin missing only on older charges.",
      fundAllowance: "Free allowance",
      fundPurchased: "Purchased",
      fundSubscription: "Subscription",
      fundBonus: "Bonus grants",
      fundEarned: "Referral earnings",
      fundUnknown: "Origin missing",
      fundFreeBonus: "Signup / newsletter bonus",
      fundFreeUnknown: "Free, tier not recorded",
      fundAdminGrant: "Admin grant",
      change: "vs prev.",
      paidPct: "Paid %",
      freeCostHint2:
        "Provider cost of free-allowance usage; cost recorded on {{coverage}} of spend",
      notLoaded: "Report not loaded. Refresh to try again.",
      freeCost: "Cost of free spend",
      freeCostHint: "Provider cost of free-allowance usage, where recorded",
      markup: "Gross profit (costed)",
      markupPct: "Margin on credits",
      markupPctHint:
        "Kept after provider cost, at list value ({{creditValue}}/credit), not cash",
      kindNote2:
        "Pack credits combine purchases, subscriptions and admin grants; usage does not record which.",
      costedSpend: "Spend with recorded cost",
      costChart: "Spend with recorded cost vs provider cost",
      marginHint2: "On {{value}} of spend with recorded cost",
      marginHint:
        "{{value}} of spend value has cost data; margin is that minus provider cost",
      guestPct: "Guest %",
      freePct: "Free %",
      noCost: "no cost data",
      notEnoughCost: "not enough cost data",
      newSpend: "new",
      before: "was {{value}}",
    },
    kpi: {
      planValueUsd: "Used through subscriptions",
      answers: "Answers",
      creditsSpent: "Credits spent",
      spendUsd: "Spend value",
      guestShare: "Guest share",
      freeShare: "Free share",
      upstreamCostUsd: "AI cost",
      marginUsd: "Gross margin",
      marginPct: "Margin",
      activeSpenders: "People who used credits",
    },
    hint: {
      peopleAll: "Accounts, administrators and guests who used AI",
      planValueUsd:
        "List price of what ran on your own subscriptions. Not part of the AI cost: a subscription costs nothing per request.",
      costMadeOf:
        "{{reported}} reported by providers, {{calculated}} calculated from their price lists",
      costWithoutPlan:
        "{{value}} at list price ran on subscriptions and is not included",
      answers: "Answers people got in the chat",
      spendUsd: "List value at {{creditValue}} per credit, not cash received",
      guestShare: "Spent by visitors without an account",
      freeShare: "Paid from the monthly free allowance",
      upstreamCostUsd: "Known for {{coverage}} of the usage",
      marginUsd: "Value minus provider cost, on rows with cost data",
      marginPct: "Of spend value with cost data",
    },
    chart: {
      creditsByDay: "Credits by day",
      costByDay: "Cost by day",
      actor: "Credits used: accounts, guests and deleted accounts",
      kind: "Spend: free allowance vs pack credits",
      kindNote: "Pack credits cover purchases, subscriptions and admin grants.",
      cost: "Spend value vs provider cost",
      costNote: "Provider cost only exists where the charge recorded it.",
    },
    series: {
      users: "Accounts",
      guests: "Guests",
      free: "Free allowance",
      pack: "Pack credits",
      spendUsd: "Spend value",
      upstreamCostUsd: "AI cost",
    },
    breakdown: {
      deletedHint:
        "The cost includes deleted accounts, the number of people does not",
      deletedPeopleHint:
        "Open a row to see who it is. Deleted accounts share one row: their usage stays, the person is gone.",
      model: "Model",
      feature: "Feature",
      provider: "Provider",
      spender: "Person",
      byModel: "Credits by model",
      byFeature: "Credits by feature",
      byProvider: "Credits by provider",
      topSpenders: "Who used the most credits",
      topSpendersHint: "Open a row to see the account or guest.",
      drillHint: "Open a row to filter the report.",
    },
    column: {
      planValueUsd: "In subscription",
      answers: "Answers",
      topModel: "Mostly uses",
      last: "Last used",
      credits: "Credits",
      usd: "Value",
      costUsd: "Cost",
      marginPct: "Margin",
      spenders: "People",
      guestShare: "Guests",
      freeShare: "Free",
      transactions: "Charges",
    },
    label: {
      noModel: "Tools without a model",
      noFeature: "Not recorded",
      noProvider: "Not recorded",
      chat: "Chat",
      guest: "Guest {{id}}",
    },
    filter: {
      actor: "Spender",
      creditKind: "Credits",
      model: "Model",
      feature: "Feature",
      provider: "Provider",
      notCounted: "not counted",
    },
    empty: "No credit spend in this period.",
    findPerson: "Find a person",
    moreFilters: "More filters",
    fewerFilters: "Fewer filters",
    includeInternal: "Include admins",
  },
  enums: {
    actor: {
      all: "Everyone",
      users: "Accounts",
      guests: "Guests",
      deleted: "Deleted accounts",
    },
    creditKind: {
      all: "All credits",
      free: "Free",
      pack: "All packs",
      purchased: "Purchased",
      subscription: "Subscription",
      grants: "Grants",
    },
  },
};
