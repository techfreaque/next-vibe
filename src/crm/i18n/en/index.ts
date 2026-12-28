export const translations = {
  category: "CRM",
  tags: {
    crm: "CRM",
    pipeline: "Pipeline",
    opportunity: "Opportunity",
    activity: "Activity",
    stage: "Stage",
    report: "Report",
  },
  enums: {
    opportunityStatus: {
      open: "Open",
      won: "Won",
      lost: "Lost",
    },
    activityKind: {
      call: "Call",
      email: "Email",
      meeting: "Meeting",
      todo: "To-do",
    },
    activityDue: {
      overdue: "Overdue",
      today: "Due today",
      week: "Due this week",
    },
  },
  stages: {
    new: "New",
    qualified: "Qualified",
    proposal: "Proposal sent",
    negotiation: "Negotiation",
    won: "Won",
  },
  errors: {
    validation: {
      title: "Check your input",
      description: "Some values are missing or out of range.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to work with the pipeline.",
    },
    forbidden: {
      title: "No access",
      description: "Your role in this company cannot do this.",
    },
    notFound: {
      title: "Opportunity not found",
      description:
        "The opportunity does not exist or belongs to another company.",
    },
    conflict: {
      title: "Not possible right now",
      description: "The record changed. Reload it and try again.",
    },
    server: {
      title: "Server error",
      description: "The change could not be saved. Try again.",
    },
    unknown: {
      title: "Unexpected error",
      description: "Something went wrong. Try again.",
    },
    network: {
      title: "No connection",
      description: "Check your connection and try again.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes first.",
    },
    noCompany: "Create or join a company first.",
    stageNotFound: "The stage does not exist or belongs to another company.",
    activityNotFound:
      "The activity does not exist or belongs to another company.",
    stageInUse:
      "Open opportunities still sit in this stage. Move them to another stage first.",
    lastStage: "Keep at least one active stage in the pipeline.",
    reorderMismatch: "List every active stage exactly once.",
    stageNameRequired: "Give the stage a name.",
    invalidReference:
      "Stage, owner or contact does not belong to this company.",
    lostReasonRequired: "Say why the opportunity was lost.",
    notOpen: "Closed opportunities cannot move. Reopen it first.",
    alreadyOpen: "The opportunity is already open.",
    alreadyWon: "The opportunity is already won.",
    alreadyLost: "The opportunity is already marked lost.",
    quoteExists: "This opportunity already has a quote.",
    quoteNeedsCustomer:
      "Add a company name, contact name or email first. The quote needs a customer.",
    alreadyDone: "This activity is already done.",
    invalidPeriod: "The start date must be on or before the end date.",
  },
  fields: {
    companyId: {
      label: "Company",
      description: "The company whose pipeline you work on.",
      placeholder: "Choose a company",
    },
    search: {
      label: "Search",
      description: "Deal, customer or amount",
      placeholder: "Deal, customer or amount",
    },
    activitySearch: {
      description: "Find an activity by its summary, deal name or note.",
      placeholder: "Activity, deal or note",
    },
    stageId: {
      first: "First stage",
      label: "Stage",
      description: "Pipeline stage.",
      placeholder: "Choose a stage",
    },
    status: {
      label: "Status",
      description: "Open, won or lost.",
      placeholder: "Any status",
    },
    mine: {
      label: "Only mine",
      description: "Only what is assigned to you.",
    },
    ownerUserId: {
      self: "Me",
      unassigned: "Nobody",
      label: "Salesperson",
      description: "Who owns this opportunity. Must be a company member.",
      placeholder: "Choose a salesperson",
    },
    page: {
      label: "Page",
      description: "Page number.",
    },
    pageSize: {
      label: "Per page",
      description: "Rows per page.",
    },
    opportunityId: {
      label: "Opportunity",
      description: "The opportunity.",
      placeholder: "Choose an opportunity",
    },
    title: {
      label: "Opportunity",
      description: 'What you want to sell, e.g. "20 office chairs".',
      placeholder: "20 office chairs for Muster GmbH",
    },
    partnerId: {
      label: "Customer",
      description: "Existing contact. Leave empty for a new prospect.",
      placeholder: "Choose a contact",
    },
    contactName: {
      label: "Contact person",
      description: "Who you talk to.",
      placeholder: "Anna Schmidt",
    },
    companyName: {
      label: "Customer company",
      description: "The prospect's company name.",
      placeholder: "Muster GmbH",
    },
    email: {
      label: "Email",
      description: "Contact email.",
      placeholder: "anna@example.com",
    },
    phone: {
      label: "Phone",
      description: "Contact phone number.",
      placeholder: "+49 30 1234567",
    },
    expectedRevenue: {
      label: "Expected revenue",
      description: "Net amount you expect to invoice.",
      placeholder: "4800",
    },
    currency: {
      label: "Currency",
      description: "Currency of the expected revenue.",
      placeholder: "Company currency",
    },
    probability: {
      label: "Probability (%)",
      description:
        "Chance to win, 0 to 100. Empty takes the stage's probability.",
      placeholder: "25",
    },
    expectedCloseDate: {
      label: "Expected closing",
      description: "When you expect the decision.",
      placeholder: "2026-12-31",
    },
    source: {
      label: "Source",
      description: "Where the lead came from, e.g. trade fair or website.",
      placeholder: "Website",
    },
    tags: {
      label: "Tags",
      description: "Short labels to sort and find opportunities.",
      placeholder: "Add a tag",
    },
    description: {
      label: "Notes",
      description: "Internal notes about the deal.",
      placeholder: "Needs delivery before March.",
    },
    lostReason: {
      label: "Lost reason",
      description: "Why the customer said no.",
      placeholder: "Price too high",
    },
    name: {
      label: "Stage name",
      description: "Shown as a column in the pipeline.",
      placeholder: "Demo booked",
    },
    stageProbability: {
      label: "Probability (%)",
      description: "Probability given to opportunities entering this stage.",
      placeholder: "40",
    },
    isWonStage: {
      label: "Won stage",
      description: "Moving an opportunity here marks it won.",
    },
    isFolded: {
      label: "Collapsed column",
      description:
        "Show this stage as a narrow, collapsed column on the board.",
    },
    stageIds: {
      label: "Stage order",
      description: "All active stage ids in the new order.",
    },
    activityId: {
      label: "Activity",
      description: "The activity.",
      placeholder: "Choose an activity",
    },
    kind: {
      label: "Type",
      description: "Call, email, meeting or to-do.",
      placeholder: "Choose a type",
    },
    summary: {
      label: "Summary",
      description: "What needs to happen.",
      placeholder: "Call about the offer",
    },
    note: {
      label: "Note",
      description: "Details for whoever does it.",
      placeholder: "Ask about the delivery date.",
    },
    dueDate: {
      label: "Due date",
      description: "When it is due.",
      placeholder: "2026-12-10",
    },
    assignedUserId: {
      self: "Assign to me",
      unassigned: "Unassigned",
      label: "Assigned to",
      description: "Company member who does it. Empty means you.",
      placeholder: "Choose a member",
    },
    due: {
      label: "Due",
      description: "Overdue, due today or due this week.",
      placeholder: "Any date",
    },
    includeDone: {
      label: "Include done",
      description: "Also show completed activities.",
    },
    from: {
      label: "From",
      description: "First day of the period for won and lost deals.",
      placeholder: "2026-01-01",
    },
    to: {
      label: "To",
      description: "Last day of the period for won and lost deals.",
      placeholder: "2026-12-31",
    },
  },
  response: {
    platform: "Website customers",
    id: "ID",
    canWrite: "Can edit",
    total: "Total",
    title: "Opportunity",
    customer: "Customer",
    stageName: "Stage",
    status: "Status",
    expectedRevenue: "Expected revenue",
    weightedRevenue: "Weighted revenue",
    currency: "Currency",
    probability: "Probability (%)",
    expectedCloseDate: "Expected closing",
    ownerName: "Salesperson",
    nextActivityDate: "Next activity",
    nextActivityOverdue: "Overdue",
    estimateId: "Quote",
    revenueTotals: "Expected revenue",
    weightedTotals: "Weighted revenue",
    stageCounts: "Opportunities per stage",
    stages: "Stages",
    stage: "Stage",
    name: "Name",
    sequence: "Order",
    isWonStage: "Won stage",
    isFolded: "Collapsed column",
    openCount: "Open opportunities",
    opportunity: "Opportunity",
    activity: "Activity",
    activities: "Activities",
    kind: "Type",
    summary: "Summary",
    note: "Note",
    dueDate: "Due date",
    assignedName: "Assigned to",
    doneAt: "Done on",
    opportunityTitle: "Opportunity",
    contactName: "Contact person",
    companyName: "Customer company",
    email: "Email",
    phone: "Phone",
    source: "Source",
    tags: "Tags",
    description: "Notes",
    lostReason: "Lost reason",
    wonAt: "Won on",
    lostAt: "Lost on",
    createdAt: "Created",
    estimateNumber: "Quote number",
    estimateStatus: "Quote status",
    estimateTotal: "Quote total",
    partnerCreated: "Contact created",
    count: "Count",
    wonCount: "Won",
    lostCount: "Lost",
    winRate: "Win rate (%)",
    avgDaysToWin: "Average days to win",
    wonRevenue: "Won revenue",
    byStage: "Open pipeline by stage",
    byOwner: "By salesperson",
    periodFrom: "From",
    periodTo: "To",
  },
  stageList: {
    title: "Pipeline stages",
    titleShort: "Stages",
    description:
      "The columns of your pipeline with their order and win probability.",
    success: {
      title: "Stages loaded",
      description: "Your pipeline stages are up to date.",
    },
    widget: {
      empty: "No stages yet.",
      add: "Add stage",
      reorder: "Change order",
      edit: "Edit",
      archive: "Archive",
      wonBadge: "Won stage",
      foldedBadge: "Collapsed",
      openCount: "{{count}} open",
      moveUp: "Move up",
      moveDown: "Move down",
    },
  },
  stageCreate: {
    title: "Add stage",
    titleShort: "Add stage",
    description: "Add a column to your pipeline.",
    success: {
      title: "Stage added",
      description: "The stage now shows in your pipeline.",
    },
  },
  stageUpdate: {
    title: "Edit stage",
    titleShort: "Edit stage",
    description: "Rename a stage or change its probability.",
    success: {
      title: "Stage saved",
      description: "Your changes are saved.",
    },
  },
  stageReorder: {
    title: "Reorder stages",
    titleShort: "Reorder",
    description: "Set the order of the pipeline columns.",
    success: {
      title: "Order saved",
      description: "The pipeline shows the stages in the new order.",
    },
  },
  stageArchive: {
    title: "Archive stage",
    titleShort: "Archive",
    description:
      "Remove a stage from the pipeline. Only possible when no open opportunity sits in it.",
    success: {
      title: "Stage archived",
      description: "The stage no longer shows in the pipeline.",
    },
    widget: {
      consequence:
        "The column disappears from the pipeline. Won and lost opportunities keep their history.",
    },
  },
  opportunityCreate: {
    title: "New opportunity",
    titleShort: "New",
    description: "Add a deal to your pipeline.",
    success: {
      title: "Opportunity created",
      description: "It now shows in your pipeline.",
    },
  },
  opportunityList: {
    title: "Pipeline",
    titleShort: "Pipeline",
    description:
      "Your open deals by stage, with expected and weighted revenue and the next activity.",
    success: {
      title: "Pipeline loaded",
      description: "Your pipeline is up to date.",
    },
    widget: {
      presetMine: "My pipeline",
      presetWon: "Won",
      presetLost: "Lost",
      empty: "No opportunities yet.",
      emptyHint: "Add your first deal to start the pipeline.",
      noCompany: "Create or join a company to use the CRM.",
      expected: "Expected",
      weighted: "Weighted",
      noActivity: "No activity planned",
      kanban: "Kanban",
      list: "List",
    },
  },
  opportunityGet: {
    title: "Opportunity",
    titleShort: "Opportunity",
    description:
      "One deal with its stage, customer, revenue, activities and quote.",
    success: {
      title: "Opportunity loaded",
      description: "The opportunity is up to date.",
    },
    widget: {
      select: "Open",
      edit: "Edit",
      markWon: "Mark won",
      markLost: "Mark lost",
      reopen: "Reopen",
      createQuote: "New quote",
      openQuote: "Open quote",
      scheduleActivity: "Schedule activity",
      markDone: "Done",
      deal: "Deal",
      customer: "Customer",
      quote: "Quote",
      activities: "Activities",
      noActivities: "Nothing planned. Schedule the next step.",
      noValue: "Not set",
      overdue: "Overdue",
      moveFailed: "The stage could not be changed.",
    },
  },
  opportunityUpdate: {
    title: "Edit opportunity",
    titleShort: "Edit",
    description: "Change the deal, customer or revenue.",
    success: {
      title: "Opportunity saved",
      description: "Your changes are saved.",
    },
  },
  opportunityMove: {
    title: "Move to stage",
    titleShort: "Move",
    description:
      "Move an opportunity to another stage. The stage probability applies unless you set your own.",
    success: {
      title: "Stage changed",
      description: "The opportunity moved to the new stage.",
    },
  },
  opportunityWon: {
    title: "Mark won",
    titleShort: "Won",
    description: "Close the deal as won.",
    success: {
      title: "Deal won",
      description: "The opportunity is marked won.",
    },
    widget: {
      consequence:
        "The opportunity moves to the won stage with 100 % probability.",
    },
  },
  opportunityLost: {
    title: "Mark lost",
    titleShort: "Lost",
    description: "Close the deal as lost and record why.",
    success: {
      title: "Marked lost",
      description: "The opportunity is closed as lost.",
    },
    widget: {
      consequence:
        "The opportunity leaves the open pipeline. You can reopen it later.",
    },
  },
  opportunityReopen: {
    title: "Reopen",
    titleShort: "Reopen",
    description: "Put a won or lost opportunity back into the open pipeline.",
    success: {
      title: "Reopened",
      description: "The opportunity is open again.",
    },
    widget: {
      consequence:
        "The opportunity becomes open again in its stage. A won one goes back to the last stage before won.",
    },
  },
  opportunityQuote: {
    title: "New quote",
    titleShort: "Quote",
    description:
      "Create a draft quote for this opportunity. Without a linked contact, one is created from the customer details.",
    success: {
      title: "Quote created",
      description: "A draft quote is linked to the opportunity.",
    },
    widget: {
      consequence:
        "Creates a draft quote for the customer. Add lines and send it from the quote.",
    },
  },
  activityCreate: {
    title: "Schedule activity",
    titleShort: "Schedule",
    description: "Plan the next step on an opportunity.",
    success: {
      title: "Activity scheduled",
      description: "It shows on the opportunity and in your activities.",
    },
  },
  activityList: {
    title: "Activities",
    titleShort: "Activities",
    description: "Calls, emails, meetings and to-dos across your pipeline.",
    success: {
      title: "Activities loaded",
      description: "Your activities are up to date.",
    },
    widget: {
      presetOverdue: "My overdue",
      presetToday: "Today",
      presetWeek: "This week",
      empty: "No activities planned.",
      markDone: "Done",
    },
  },
  activityDone: {
    title: "Mark activity done",
    titleShort: "Done",
    description: "Record that the activity happened.",
    success: {
      title: "Activity done",
      description: "It moves to the opportunity history.",
    },
  },
  activityUpdate: {
    title: "Edit activity",
    titleShort: "Edit",
    description: "Change the type, summary, due date or assignee.",
    success: {
      title: "Activity saved",
      description: "Your changes are saved.",
    },
  },
  pipelineReport: {
    title: "Pipeline analysis",
    titleShort: "Pipeline report",
    description:
      "Open pipeline by stage, won and lost deals in a period, win rate and days to win, per salesperson.",
    success: {
      title: "Analysis loaded",
      description: "Figures are computed from your opportunities.",
    },
    widget: {
      platformTitle: "Website customers",
      platformHint:
        "Counted from real payments: every account that opened a checkout, paid for the first time or gave up in the period.",
      platformStarted: "Checkouts started",
      platformNewCustomers: "New paying customers",
      platformOpen: "Waiting for payment",
      platformAbandoned: "Abandoned checkouts",
      platformRevenue: "Website sales",
      openPipeline: "Open pipeline",
      closed: "Closed in the period",
      noOwner: "Unassigned",
      empty: "No opportunities yet.",
      days: "{{days}} days",
    },
  },
  widget: {
    sectionMore: "More details",
    back: "Back",
    cancel: "Cancel",
    save: "Save",
    create: "Create",
    confirm: "Confirm",
    openOpportunity: "Open opportunity",
    openPipeline: "Open pipeline",
    noValue: "Not set",
  },
};
