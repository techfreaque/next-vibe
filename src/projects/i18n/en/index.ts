export const translations = {
  figureNames: {
    revenue: "Invoiced on projects",
    margin: "Margin on projects",
    cost: "Employee cost on projects",
    amountToInvoice: "Project work to invoice",
  },
  category: "Projects",
  tags: {
    projects: "Projects",
    project: "Project",
    task: "Tasks",
    timesheet: "Timesheets",
    invoicing: "Invoicing",
  },
  enums: {
    planClash: {
      off: "Off",
      holiday: "Public holiday",
      notScheduled: "Not scheduled",
      trip: "On a business trip",
      doubleBooked: "Booked twice",
    },
    projectStatus: {
      active: "Active",
      onHold: "On hold",
      done: "Done",
      cancelled: "Cancelled",
    },
    billingMode: {
      nonBillable: "Not billed",
      timeAndMaterials: "Billed by the hour",
      fixedPrice: "Fixed price",
    },
    taskStatus: {
      backlog: "Later",
      todo: "To do",
      inProgress: "In progress",
      review: "Being checked",
      waitingDeploy: "Waiting for handover",
      waitingDecision: "Waiting for decision",
      done: "Done",
      cancelled: "Cancelled",
    },
    activityKind: {
      created: "Created",
      comment: "Comment",
      status: "Stage change",
      updated: "Edit",
    },
    inbox: {
      overdue: "Overdue",
      all: "All tasks",
      newFromPeople: "New from the team",
      open: "Open tasks",
    },
    taskPriority: {
      normal: "Normal",
      high: "High",
      urgent: "Urgent",
    },
    scope: {
      all: "Everyone",
      mine: "Mine",
    },
    period: {
      all: "All time",
      thisWeek: "This week",
      lastWeek: "Last week",
      thisMonth: "This month",
    },
    billingState: {
      toInvoice: "To invoice",
      invoiced: "Invoiced",
      nonBillable: "Not billable",
    },
    invoiceGrouping: {
      perTask: "One line per task",
      perEmployee: "One line per employee",
    },
    invoiceMode: {
      hours: "Logged hours",
      milestone: "Fixed price milestone",
    },
  },
  plan: {
    week: {
      title: "Weekly plan",
      description: "Who works where, day by day.",
      success: {
        title: "Loaded",
        description: "The plan is up to date.",
      },
    },
    add: {
      title: "Plan a job",
      description:
        "Put one or several people on a project, for one day or several.",
      submit: "Plan it",
      success: {
        title: "Job planned",
        description: "It is in the weekly plan.",
      },
    },
    update: {
      title: "Change a job",
      description: "Move it to another day, time or person.",
      success: {
        title: "Job changed",
        description: "The weekly plan shows the new details.",
      },
    },
    delete: {
      title: "Remove job",
      description:
        "Take this person off the job on this day. Logged hours stay.",
      success: {
        title: "Job removed",
        description: "It is no longer in the weekly plan.",
      },
    },
    copy: {
      title: "Copy week",
      description: "Take the jobs of one week into another, day by day.",
      submit: "Copy week",
      submitMove: "Move week",
      success: {
        title: "Week done",
        description: "The other week holds the jobs now.",
      },
    },
    fields: {
      startTime:
        "When the job starts. Empty: the last times of this project, else the person’s usual hours.",
      endTime: "When it ends. Empty: as for the start.",
      project: "Which project the work is for.",
      task: "One task of that project, if it helps.",
      person: "Who does the job.",
      assignmentId: "Planned job",
      week: {
        label: "Week",
        description: "Any day of the week. Without one: this week.",
      },
      date: {
        label: "Day",
        description: "The day of the job.",
      },
      fromDate: {
        label: "From",
        description: "The first day of the job.",
      },
      toDate: {
        label: "Until",
        description:
          "The last day. Empty: one day. Days off and holidays in between are left out.",
      },
      note: {
        label: "Note",
        description:
          "What the person should know, for example the key or the material.",
      },
      people: {
        label: "Who",
        description: "Choose at least one person.",
      },
      fromWeek: {
        label: "From week",
        description: "Any day of the week to take the jobs from.",
      },
      toWeek: {
        label: "To week",
        description: "Any day of the week to put them in.",
      },
      move: {
        label: "Move instead of copy",
        description: "The jobs leave the old week.",
      },
    },
    response: {
      skipped: "Left out",
      clashCount: "Jobs with a clash",
      people: "People",
      assignments: "Jobs",
      alreadyPlanned: "Already planned",
      copied: "Copied jobs",
    },
    widget: {
      timesHint:
        "Times left empty: the last times of this project, else the person’s usual hours.",
      nothingPlanned: "Nothing planned",
      planFor: "Plan a job for {{name}} on {{day}}",
      jobs: "Jobs: {{count}}",
      clashes: "With a clash: {{count}}",
      myWeek: "My week",
      team: "Everyone",
      noEmployeeRecord:
        "Your login is not linked to an employee record, so there is no week of your own.",
      noEmployees: "No employees yet.",
      loading: "Loading the week",
      projectFirst: "Choose a project first.",
      alreadyPlanned: "Already planned before: {{count}}",
      moved: "Moved: {{count}}",
      copied: "Copied: {{count}}",
      showWeek: "Show that week",
    },
    errors: {
      range: "The last day is before the first.",
      rangeTooLong: "At most {{days}} days at once.",
      projectCancelled: "This project is cancelled.",
      taskOfProject: "That task belongs to another project.",
      employee: "That person is not an active employee of this company.",
      alreadyPlanned: "This person already has that job at that time.",
      sameWeek: "Choose two different weeks.",
    },
  },
  fields: {
    startTime: {
      label: "Start",
      description:
        "When the work began. With start and end, the hours are worked out for you.",
    },
    endTime: {
      label: "End",
      description:
        "When the work ended. An end before the start is on the next day.",
    },
    breakMinutes: {
      label: "Break (minutes)",
      description: "Unpaid break between start and end.",
    },
    companyId: {
      label: "Company",
      description: "The company this belongs to.",
    },
    search: {
      label: "Search",
      description: "Search by name, code, customer or description.",
      placeholder: "Search",
    },
    scope: {
      label: "Whose",
      description: "Everyone's records, or only yours.",
    },
    page: { label: "Page", description: "Page number." },
    pageSize: { label: "Per page", description: "Rows per page." },
    projectId: {
      label: "Project",
      description: "The project.",
    },
    projectFilter: {
      description: "Show only this project.",
    },
    employeeId: {
      label: "Employee",
    },
    employeeFilter: {
      description: "Show only this employee.",
    },
    partnerFilter: {
      description: "Show only this customer's projects.",
    },
    managerFilter: {
      description: "Show only projects this person manages.",
    },
    name: {
      label: "Name",
      description: "What the project is called.",
      placeholder: "Website relaunch",
    },
    code: {
      label: "Code",
      description: "Short reference, unique in the company.",
      placeholder: "WEB-26",
    },
    partnerId: {
      label: "Customer",
      description: "Who the hours are billed to.",
    },
    managerEmployeeId: {
      label: "Project manager",
      description: "The employee responsible for the project.",
    },
    billingMode: {
      label: "Billing",
      description:
        "By the hour bills logged time at the rate. Fixed price bills milestones. Not billed keeps the time internal.",
    },
    hourlyRate: {
      label: "Hourly rate",
      description: "Sale price per hour, before tax.",
      placeholder: "90",
    },
    currency: {
      label: "Currency",
      description: "Currency of the rate and the invoices.",
      placeholder: "Company currency",
    },
    fixedPrice: {
      label: "Fixed price",
      description: "Agreed price for the whole project, before tax.",
      placeholder: "12000",
    },
    budgetHours: {
      label: "Budget (hours)",
      description: "Hours planned for the project.",
      placeholder: "120",
    },
    startDate: {
      label: "Start",
      description: "First day of the project.",
    },
    endDate: {
      label: "End",
      description: "Planned last day.",
    },
    description: {
      label: "Description",
      description: "Scope and notes for the team.",
      placeholder: "What is in scope, what is not",
    },
    createDimension: {
      label: "Report income and costs for this project",
      description:
        "Opens a matching project dimension in accounting, so revenue and costs can be reported per project.",
    },
    status: {
      label: "Status",
      description: "Where the project stands.",
    },
    statusFilter: {
      description: "Show only projects with this status.",
    },
    closeStatus: {
      description:
        "Done when the work is delivered, cancelled when it stopped.",
    },
    title: {
      label: "Task",
      description: "What has to be done.",
      placeholder: "Design the start page",
    },
    taskId: {
      label: "Task",
      description: "The task.",
    },
    taskDescription: {
      label: "Details",
      description: "Everything the assignee needs to know.",
      placeholder: "Acceptance criteria, links, notes",
    },
    parentId: {
      label: "Parent task",
      description: "Make this a sub-task of another task in the project.",
    },
    assigneeEmployeeId: {
      label: "Assignee",
      description: "Who does the work.",
    },
    priority: {
      label: "Priority",
      description: "How urgent the task is.",
    },
    deadline: {
      label: "Deadline",
      description: "Day the task must be done.",
    },
    plannedHours: {
      label: "Planned hours",
      description: "Hours this task should take.",
      placeholder: "8",
    },
    taskStatus: {
      label: "Stage",
      description: "Kanban column of the task.",
    },
    assigneeLabel: {
      label: "Assigned to (name)",
      description:
        "A person without an employee record, or an agent such as an AI assistant.",
      placeholder: "e.g. Release bot",
    },
    tags: {
      label: "Tags",
      description: "Group tasks across projects: ERP, SEO, support.",
      placeholder: "Add a tag",
    },
    links: {
      label: "Links",
      description:
        'One per line: a URL, a commit or a ticket number. Add a label with "Label | link".',
      placeholder: "https://",
    },
    agent: {
      label: "Agent",
      description:
        "Name of the AI agent or script making this change. Leave it empty when a person acts: only changes by people show up under New from people.",
      placeholder: "e.g. Release bot",
    },
    comment: {
      label: "Comment",
      description:
        "Markdown works. Everyone on the task sees it in the activity log.",
      placeholder: "Write a comment",
    },
    inbox: {
      label: "Show",
      description:
        "Open tasks, or tasks a person created, changed or commented on since the last agent reply.",
    },
    tagFilter: {
      label: "Tag",
      description: "Show only tasks with this tag.",
      placeholder: "ERP",
    },
    activitySince: {
      label: "Changed since",
      description:
        "Only tasks created, changed or commented on after this time.",
    },
    taskStatusFilter: {
      description: "Show only tasks in this stage.",
    },
    moveStatus: {
      description: "Column the task moves to. Done records the finish time.",
    },
    sortOrder: {
      label: "Position",
      description: "Position in the column, 0 is the top. Empty puts it last.",
    },
    entryId: {
      label: "Time entry",
      description: "The logged hours.",
    },
    entryProject: {
      description: "Project the hours were spent on.",
    },
    entryTask: {
      description: "Task the hours were spent on, if any.",
    },
    entryEmployee: {
      empty: "Me",
      description:
        "Who worked. Empty means you. Owners and admins can log for anyone.",
    },
    entryDate: {
      label: "Date",
      updateDescription: "Leave blank to keep the saved date.",
      description: "Day the work was done. Empty means today.",
    },
    hours: {
      label: "Hours",
      description: "Time spent, e.g. 1.5 for 90 minutes. At most 24 per day.",
      placeholder: "1.5",
    },
    entryDescription: {
      label: "Work done",
      description:
        "The activity appears on the invoice when you group by task and the entry has no task.",
      placeholder: "Wireframes for the start page",
    },
    billable: {
      label: "Billable",
      description: "Bill these hours to the customer.",
    },
    entryRate: {
      label: "Rate override",
      description:
        "Hourly rate for these hours only. Empty uses the project rate.",
      placeholder: "110",
    },
    period: {
      label: "Period",
      description: "Show hours from this period.",
    },
    billingState: {
      label: "Billing",
      description: "To invoice, already invoiced, or not billable.",
    },
    invoiceMode: {
      label: "What to bill",
      description:
        "Logged hours for projects billed by the hour, a milestone for fixed price projects.",
    },
    fromDate: { label: "Hours from" },
    upToDate: {
      label: "Hours up to",
      description: "Includes entries through this date.",
    },
    entryIds: {
      label: "Selected hours",
      description: "Bill only these time entries.",
    },
    grouping: {
      label: "Invoice lines",
      description: "One line per task or one line per employee.",
    },
    taxRate: {
      label: "VAT rate",
      description:
        "Enter a percentage, for example 19 for 19%. Leave blank to use the company’s default.",
      placeholder: "e.g. 19",
    },
    milestoneAmount: {
      label: "Amount",
      description: "Amount of this milestone, before tax.",
    },
    milestoneDescription: {
      label: "Milestone",
      description: "What the customer pays for with this invoice.",
      placeholder: "Design approved",
    },
  },
  figures: {
    title: "Project figures",
    description:
      "Tasks, hours, what is left to invoice and what each project earns.",
    range: "Period",
    overdueTasks: "Overdue tasks",
    invoicedHoursAmount: "Invoiced from hours",
    invoicedHoursHint:
      "Net amount of the invoice lines that bill logged hours, drafts included.",
    revenueHint:
      "Open and paid invoices minus credit notes, in the company currency.",
    marginHint: "Invoiced (net) minus employee cost, in the company currency.",
    byProject: "Projects in figures",
    hoursWithoutCost: "{{hours}} h have no known cost and are left out.",
    documentsWithoutRate:
      "{{count}} documents have no exchange rate and are left out.",
  },
  response: {
    workingTimeNotes: "Check the working time",
    customFilters: "Custom field filters",
    custom: "Custom fields",
    customFields: "Custom field definitions",
    id: "ID",
    total: "Total",
    currentPage: "Page",
    pageSizeApplied: "Per page",
    pageCount: "Pages",
    selectedCompanyId: "Company",
    canWrite: "Can edit",
    canInvoice: "Can invoice",
    canChange: "Can change",
    project: "Project",
    task: "Task",
    entry: "Time entry",
    invoice: "Invoice",
    dimensionId: "Cost dimension",
    hoursLogged: "Hours logged",
    billableHours: "Billable hours",
    toInvoiceHours: "Hours to invoice",
    toInvoiceAmount: "To invoice",
    invoicedHours: "Hours invoiced",
    invoicedAmount: "Invoiced",
    tasksOpen: "Open tasks",
    tasksTotal: "Tasks",
    loggedHours: "Logged",
    completedAt: "Finished",
    profitability: "Profitability",
    revenue: "Invoiced (net)",
    cost: "Employee cost",
    margin: "Margin",
    costUnknownHours: "Hours without cost",
    invoiceId: "Invoice",
    invoiceNumber: "Invoice no.",
    invoiceStatus: "Invoice status",
    invoiceTotal: "Total",
    createdAt: "Created",
    entryCount: "Time entries",
    lineCount: "Invoice lines",
    netAmount: "Net",
    taxAmount: "VAT",
    totalHours: "Total hours",
    periodStart: "Period start",
    periodEnd: "Period end",
    billedPeriod: "Billed period",
    activityId: "Comment",
    statusCounts: "Tasks per stage",
    newFromPeople: "New from the team",
    lastActivityAt: "Last change",
    linkTarget: "Link",
    linkLabel: "Label",
    createdBy: "Created by",
    updatedAt: "Changed",
    activityKind: "Type",
    fromStatus: "From",
    toStatus: "To",
    changedFields: "Changed fields",
    author: "Author",
    deletedId: "Deleted",
  },
  errors: {
    hoursOrTimes: "Enter the hours, or start and end.",
    breakWithoutTimes: "A break needs a start and an end.",
    startAndEnd: "Enter both start and end, or neither.",
    noTimeWorked: "Nothing is left between start and end after the break.",
    hoursDiffer:
      "Start, end and break make {{hours}} hours, not {{given}}. Change the times or leave the hours out.",
    timesOverlap: "This overlaps work on {{date}} from {{start}} to {{end}}.",
    validation: {
      title: "Check the input",
      description: "Some fields are missing or invalid.",
    },
    network: {
      title: "No connection",
      description: "The server could not be reached. Try again.",
    },
    unauthorized: {
      title: "Sign in first",
      description: "Sign in to work with projects.",
    },
    forbidden: {
      title: "Not allowed",
      description: "Your role in this company does not allow this.",
    },
    notFound: {
      title: "Not found",
      description: "This record does not exist or belongs to another company.",
    },
    server: {
      title: "Server error",
      description: "Something failed on our side. Try again.",
    },
    unknown: {
      title: "Unexpected error",
      description: "Something went wrong. Try again.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes first.",
    },
    conflict: {
      title: "Not possible right now",
      description: "The record changed or conflicts with another one.",
    },
    nameRequired: "Give your project a name.",
    titleRequired: "Enter a title.",
    invalidDates: "The end date is before the start date.",
    unknownPartner: "Pick a contact of this company.",
    unknownEmployee: "Pick an employee of this company.",
    unknownProject: "Pick a project of this company.",
    unknownTask: "Pick a task of this project.",
    unknownParentTask: "The parent task must belong to the same project.",
    taskCycle: "A task can't sit under itself or one of its sub-tasks.",
    duplicateCode: "Code {{code}} is already used by {{name}}.",
    hoursToInvoice:
      "{{hours}} billable hours are not invoiced yet. Invoice them or mark them not billable first.",
    noLinkedEmployee:
      "Your login is not linked to an employee. Ask an admin to link it in Employees, or pick the employee.",
    employeeInactive: "{{name}} is archived.",
    rateManagersOnly:
      "Only company owners, admins and the project manager can set an hourly rate on hours. Leave it empty to use the project rate.",
    projectClosed: "{{name}} is closed. Reopen it to log hours.",
    dayFull:
      "{{date}} already has {{logged}} hours. At most {{left}} more fit into the day.",
    entryInvoiced:
      "These hours are billed on invoice {{invoice}}. Void that invoice to change them.",
    noPartner: "Set a customer on the project first.",
    notBillable: "This project is not billed.",
    fixedPriceUseMilestone:
      "This is a fixed price project. Bill a milestone instead of hours.",
    milestoneNeedsFixedPrice:
      "Milestones are for fixed price projects. Bill the logged hours instead.",
    milestoneRequired: "Enter the milestone and its amount.",
    nothingToInvoice: "No billable hours left to invoice.",
    selectionNotBillable:
      "Some selected hours are already invoiced, not billable or from another project.",
    noRate: "Set an hourly rate on the project or on the hours first.",
    alreadyInvoiced:
      "Someone invoiced some of these hours at the same time. Your draft was voided. Reload and try again.",
  },
  projectCreate: {
    title: "New project",
    titleShort: "New project",
    description: "Name your project and add a finish date if you have one.",
    success: {
      title: "Project created",
      description: "You can now add tasks to this project.",
    },
  },
  projectList: {
    title: "Projects",
    titleShort: "Projects",
    description:
      "All projects with customer, manager, hours against budget and money still to invoice.",
    success: {
      title: "Projects loaded",
      description: "The project list is up to date.",
    },
  },
  projectGet: {
    title: "Project",
    titleShort: "Project",
    description:
      "One project: open tasks, hours against budget, what is left to invoice and, for owners, admins and accountants, the margin.",
    success: {
      title: "Project loaded",
      description: "The project is up to date.",
    },
  },
  projectUpdate: {
    title: "Edit project",
    titleShort: "Edit project",
    description: "Change customer, manager, billing, budget or dates.",
    success: {
      title: "Project saved",
      description: "The changes are saved.",
    },
  },
  projectArchive: {
    title: "Close project",
    titleShort: "Close project",
    description:
      "Mark a project done or cancelled. Hours still to invoice must be billed first.",
    success: {
      title: "Project closed",
      description: "No more hours can be logged on it.",
    },
    widget: {
      consequence:
        "Nobody can log hours on a closed project. You can reopen it by editing its status.",
    },
  },
  projectInvoice: {
    title: "Create invoice draft",
    titleShort: "Invoice draft",
    description:
      "Prepare one draft for the customer from project hours or a fixed-price milestone.",
    success: {
      title: "Draft invoice created",
      description:
        "The draft is saved. Open it to check the amounts and invoice lines. The hours are reserved in this draft until it is issued or voided.",
    },
    widget: {
      openDraft: "Open draft",
      eligibleHours: "Hours eligible for this draft",
      sample:
        "Showing the first {{entries}} entries. The total includes all eligible entries.",
      previewError: "Could not load the hours. Reopen this form to try again.",
      invalidPeriod: "The end date must be on or after the start date.",
      hoursHint:
        "Only billable hours that are still open are included. Leaving a date blank removes that limit.",
      milestoneHint:
        "Creates a draft invoice with one line for the milestone. Logged hours stay as they are.",
    },
  },
  taskComment: {
    title: "Comment on task",
    titleShort: "Comment",
    description:
      "Add a comment to a task's activity log. Set a stage to move the task in the same step.",
    success: {
      title: "Comment posted",
      description: "The comment is in the task's activity log.",
    },
  },
  taskCreate: {
    title: "New task",
    titleShort: "New task",
    description: "Add a task to a project.",
    success: {
      title: "Task created",
      description: "Open the saved task or add another from the task list.",
    },
  },
  taskList: {
    title: "Tasks",
    titleShort: "Tasks",
    description:
      "Tasks by stage on a board, on a calendar by deadline, or only yours.",
    success: {
      title: "Tasks loaded",
      description: "The task list is up to date.",
    },
  },
  taskGet: {
    title: "Task",
    titleShort: "Task",
    description: "One task with its assignee, deadline, hours and sub-tasks.",
    success: {
      title: "Task loaded",
      description: "The task is up to date.",
    },
  },
  taskUpdate: {
    expectedUpdatedAt:
      "Use the task’s last updated timestamp to reject changes based on an older version.",
    title: "Edit task",
    titleShort: "Edit task",
    description: "Change title, assignee, deadline or planned hours.",
    success: {
      title: "Task saved",
      description: "The changes are saved.",
    },
  },
  taskMove: {
    title: "Move task",
    titleShort: "Move",
    description:
      "Move a task to another stage on the board. Done records when it was finished.",
    success: {
      title: "Task moved",
      description: "The board is updated.",
    },
  },
  timesheetCreate: {
    title: "Log time",
    titleShort: "Log time",
    description: "Record hours worked on a project.",
    success: {
      title: "Hours logged",
      description: "They count toward the project's budget and billing.",
    },
  },
  timesheetList: {
    title: "Timesheets",
    titleShort: "Timesheets",
    description:
      "Logged hours by project and employee: this week, your own, or what is left to invoice.",
    success: {
      title: "Hours loaded",
      description: "The timesheet is up to date.",
    },
  },
  timesheetUpdate: {
    title: "Correct hours",
    titleShort: "Correct hours",
    description:
      "Fix the date, hours or description. Invoiced hours are locked.",
    success: {
      title: "Hours corrected",
      description: "The change is saved.",
    },
  },
  timesheetDelete: {
    title: "Delete hours",
    titleShort: "Delete hours",
    description: "Remove hours logged by mistake. Invoiced hours are locked.",
    success: {
      title: "Hours deleted",
      description: "They no longer count toward the project.",
    },
    widget: {
      consequence: "The hours are removed for good.",
    },
  },
  workingTime: {
    breakShort:
      "{{taken}} min break. A day over {{over}} h of work needs {{required}} min.",
    dayLong: "{{worked}} h of work, more than {{max}} h in a day.",
    restShort:
      "{{rested}} h of rest since the day before, less than {{required}} h.",
  },
  widget: {
    timesColumn: "Time",
    times: "{{start}}–{{end}}, {{minutes}} min break",
    overdueProjects: "Overdue projects",
    projectDeadline: "From the project",
    overdueWork: "Overdue tasks",
    minutesLabel: "Minutes",
    minutesHelp: "Enter the minutes you worked, for example 45.",
    minutes: "{{minutes}} minutes",
    useHours: "Enter in hours",
    useMinutes: "Enter in minutes",
    finishTask: "Mark as done",
    taskFinished: "“{{title}}” is done.",
    taskAdded: "“{{title}}” added. You can enter the next task.",
    timeSaved:
      "Your time is saved. You can return to the task or view your time entries.",
    back: "Back",
    save: "Save",
    edit: "Edit",
    delete: "Delete",
    move: "Move",
    retry: "Try again",
    loading: "Loading",
    count: "{{shown}} of {{total}}",
    hours: "{{hours}} h",
    hoursOfBudget: "{{logged}} of {{budget}}",
    amountForHours: "{{amount}} for {{hours}}",
    openOfTotal: "{{open}} of {{total}}",
    hoursInEntries: "{{hours}} in {{entries}} entries",
    totalHoursIn: "{{hours}} in {{entries}} entries",
    loggedOn: "{{hours}} on {{date}}",
    billedOn: "Invoiced on {{invoice}}",
    costUnknown: "{{hours}} without an hourly cost on the employee",
    movedTo: "The task is now in {{status}}.",
    moveTo: "Move to {{status}}",
    newProject: "New project",
    newTask: "New task",
    logTime: "Log time",
    createInvoice: "Create invoice draft",
    preparePeriodDraft: "Draft for this period",
    inInvoiceDraft: "In invoice draft",
    includedAmount: "Drafts and invoices",
    includedHours: "Hours in drafts or invoices",
    closeProject: "Close project",
    cancelTask: "Cancel task",
    reopen: "Reopen",
    openProject: "Open project",
    openTask: "Open task",
    openTasks: "Open tasks",
    openTimesheets: "Open timesheets",
    openInvoice: "Open invoice",
    tasks: "Tasks",
    timesheets: "Timesheets",
    subtasks: "Sub-tasks",
    noTask: "General work",
    noInvoices: "No invoices yet.",
    myProjects: "My projects",
    myTasks: "My tasks",
    myTime: "My time",
    weekGrid: "Week grid",
    employeeAndProject: "Employee and project",
    sectionProject: "Project",
    sectionBilling: "Billing",
    notInvoicedYet: "{{amount}} is not invoiced yet and is missing here.",
    moreTaskActions: "More actions",
    sectionMore: "More details",
    sectionPlanning: "Planning",
    sectionInvoices: "Invoices",
    sectionInvoice: "Invoice",
    sectionTask: "Task",
    sectionTime: "Time",
    postComment: "Post comment",
    quickAdd: "Add task",
    quickAddPlaceholder: "Task name",
    quickAddHint:
      "Words with # become tags. The task goes into the filtered project and stage, else To do.",
    addSubtask: "Add sub-task",
    agentAuthor: "{{name}} (agent)",
    someone: "Someone",
    activityComment: "{{author}} commented",
    activityStatus: "{{author}} moved it from {{from}} to {{to}}",
    activityUpdated: "{{author}} changed {{fields}}",
    activityCreated: "{{author}} created the task",
    activityLog: "Activity",
    noActivity: "No activity yet.",
    commentPlaceholder: "Write a comment. Markdown works, Ctrl+Enter posts it.",
    sectionHistory: "History",
    noValue: "Not set",
    emptyProjects: "No projects yet",
    emptyProjectsHint:
      "Create a project for a customer to plan tasks and log hours.",
    emptyTasks: "No tasks here",
    emptyTasksHint:
      "Name your first task. You can set a separate deadline in the additional details.",
    emptyTimesheets: "No hours logged",
    emptyTimesheetsHint: "Log time on a project, or change the period.",
  },
};
