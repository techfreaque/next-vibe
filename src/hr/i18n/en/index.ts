export const translations = {
  category: "Employees",
  tags: {
    hr: "HR",
    employee: "Employees",
    department: "Departments",
    timeOff: "Time off",
  },
  enums: {
    workWeekday: {
      monday: "Monday",
      tuesday: "Tuesday",
      wednesday: "Wednesday",
      thursday: "Thursday",
      friday: "Friday",
      saturday: "Saturday",
      sunday: "Sunday",
    },
    employmentType: {
      fullTime: "Full-time",
      partTime: "Part-time",
      contractor: "Contractor",
      intern: "Intern",
    },
    timeOffUnit: {
      days: "Days",
      hours: "Hours",
    },
    timeOffStatus: {
      draft: "Draft",
      submitted: "Waiting for approval",
      approved: "Approved",
      refused: "Refused",
      cancelled: "Cancelled",
    },
    statusFilter: {
      active: "Active",
      archived: "Archived",
      all: "All",
    },
    requestScope: {
      all: "All requests",
      mine: "My requests",
      toApprove: "To approve",
    },
    teamDay: {
      there: "In",
      away: "Off",
      trip: "On a business trip",
      requested: "Asked for leave",
      holiday: "Public holiday",
      free: "Not scheduled",
    },
  },
  defaultTypes: {
    paidLeave: "Paid leave",
    sickLeave: "Sick leave",
    unpaidLeave: "Unpaid leave",
  },
  fields: {
    workWeek: {
      label: "Usual workdays",
      description:
        "Select the days this person usually works. Clear every day to count only dated shifts.",
    },
    extraWorkDays: {
      label: "Extra shifts",
      description: "Add dates this person works outside their usual week.",
    },
    daysOff: {
      label: "Scheduled days off",
      description:
        "Add dates the person is off, including any public holidays they have off.",
    },
    companyId: {
      label: "Company",
      description: "The company this record belongs to.",
    },
    search: {
      label: "Search",
      description: "Name, number, job title or email.",
      placeholder: "Search",
    },
    statusFilter: {
      label: "Status",
      description: "Show active, archived or all records.",
    },
    page: {
      label: "Page",
      description: "Page number, starting at 1.",
    },
    pageSize: {
      label: "Per page",
      description: "Rows per page (max 200).",
    },
    name: {
      label: "Name",
      description: "Full name as it appears on contracts and payslips.",
      placeholder: "Anna Weber",
    },
    employeeNumber: {
      label: "Employee number",
      description: "Your internal personnel number. Unique per company.",
      placeholder: "E-0001",
    },
    jobTitle: {
      label: "Job title",
      description: "What the person does, e.g. Warehouse lead.",
      placeholder: "Warehouse lead",
    },
    workEmail: {
      label: "Work email",
      description: "Where colleagues reach this person.",
      placeholder: "name@example.com",
    },
    workPhone: {
      label: "Work phone",
      description: "Direct line or work mobile.",
      placeholder: "+49 30 1234567",
    },
    departmentId: {
      label: "Department",
      description: "The department this person works in.",
    },
    departmentFilter: {
      description: "Only people in this department.",
    },
    managerId: {
      label: "Manager",
      description:
        "Who this person reports to. The manager approves their time off.",
    },
    employmentType: {
      label: "Employment type",
      description: "Full-time, part-time, contractor or intern.",
    },
    employmentTypeFilter: {
      description: "Only this employment type.",
    },
    weeklyHours: {
      label: "Hours per week",
      description: "Contracted working hours per week.",
      placeholder: "40",
    },
    startDate: {
      label: "Start date",
    },
    endDate: {
      label: "End date",
    },
    employeeStartDate: {
      description: "First working day.",
    },
    employeeEndDate: {
      description: "Last working day, if known.",
    },
    archiveEndDate: {
      description: "Last working day. Empty means today.",
    },
    country: {
      label: "Work country",
      description: "Choose the country where the employee works.",
      placeholder: "Choose a country",
    },
    loginEmail: {
      label: "Login",
      description:
        "Email of a company member. With a login the person can request their own time off.",
      placeholder: "name@example.com",
    },
    iban: {
      label: "IBAN",
      description: "Bank account for expense reimbursements.",
      placeholder: "DE89 3704 0044 0532 0130 00",
    },
    hourlyCost: {
      label: "Hourly cost",
      description:
        "Cost per hour in the company currency, used to value timesheets.",
      placeholder: "32.50",
    },
    notes: {
      label: "Private notes",
      description: "Visible to owners, admins and accountants only.",
      placeholder: "Contract details, agreements",
    },
    isActive: {
      label: "Active",
    },
    code: {
      label: "Code",
    },
    departmentName: {
      description: "Name of the department, e.g. Warehouse.",
      placeholder: "Warehouse",
    },
    departmentCode: {
      description: "Short code for reports. Unique per company.",
      placeholder: "WH",
    },
    parentId: {
      label: "Parent department",
      description: "The department this one belongs to.",
    },
    managerEmployeeId: {
      label: "Head of department",
      description: "The employee who leads this department.",
    },
    createDimension: {
      label: "Report costs per department",
      description:
        "Creates a matching department dimension in accounting, so costs and expenses can be booked to it.",
    },
    typeName: {
      description: "Name shown to employees, e.g. Training days.",
      placeholder: "Training days",
    },
    typeCode: {
      description: "Stable code for exports, e.g. TRAINING.",
      placeholder: "TRAINING",
    },
    typeActive: {
      description: "Archived types can no longer be requested.",
    },
    unit: {
      label: "Unit",
      description: "Counted in days or in hours.",
    },
    isPaid: {
      label: "Paid",
      description: "The employee keeps their pay during this time off.",
    },
    requiresApproval: {
      label: "Needs approval",
      description:
        "The manager approves each request. Off: submitted requests are approved at once.",
    },
    requiresAllocation: {
      label: "Needs an allowance",
      description:
        "People can only take their allowance for the year. Off: no limit, e.g. sick leave.",
    },
    sortOrder: {
      label: "Sort order",
      description: "Lower numbers come first.",
    },
    employeeId: {
      label: "Employee",
      description: "The employee.",
    },
    employeeFilter: {
      description: "Only this employee.",
    },
    typeId: {
      label: "Time off type",
      description: "Paid leave, sick leave or another type.",
    },
    typeFilter: {
      description: "Only this type.",
    },
    year: {
      label: "Year",
      description: "The calendar year the allowance is for.",
    },
    yearFilter: {
      description: "Only this calendar year.",
    },
    balanceYear: {
      description: "Calendar year. Empty means this year.",
    },
    amount: {
      label: "Amount",
    },
    allocationAmount: {
      description:
        "Days or hours, in the unit of the type. A minus corrects an earlier entry.",
    },
    note: {
      label: "Note",
      description: "Why, e.g. carried over from last year.",
      placeholder: "Carried over from last year",
    },
    requestEmployee: {
      description: "Who takes the time off. Without admin rights: yourself.",
    },
    requestStart: {
      description: "First day off.",
    },
    requestEnd: {
      description: "Last day off. Leave blank for one day.",
    },
    hours: {
      label: "Hours",
      description: "Hours off, for types counted in hours.",
    },
    reason: {
      label: "Reason",
      description: "Optional. Visible to the approver.",
      placeholder: "Summer holiday",
    },
    requestId: {
      label: "Time off request",
      description: "The request to change.",
    },
    requestStatus: {
      label: "Status",
      description: "Draft, waiting, approved, refused or cancelled.",
    },
    scope: {
      label: "Show",
      description: "All requests, your own, or the ones waiting for you.",
    },
    decisionNote: {
      label: "Note to the employee",
      description: "Shown to the employee with the decision.",
      placeholder: "Enjoy the break",
    },
  },
  figures: {
    title: "HR figures",
    description:
      "People per department and type, who is absent today and which requests wait for a decision.",
    range: "Period",
    peopleByDepartment: "People by department",
    peopleByType: "People by type",
    absentToday: "Absent today",
    absentTodayHint: "People with approved time off today.",
    absentTodayList: "Who is absent today",
    requestsToApprove: "Time off to approve",
    noDepartment: "No department",
    ownTeamOnly: "Only you and the people you manage.",
  },
  response: {
    id: "ID",
    total: "Total",
    currentPage: "Page",
    pageSizeApplied: "Per page",
    pageCount: "Pages",
    selectedCompanyId: "Company",
    canWrite: "Can edit",
    canSeePrivate: "Sees private data",
    hasLogin: "Has login",
    employee: "Employee",
    department: "Department",
    type: "Time off type",
    allocation: "Allowance",
    request: "Time off request",
    path: "Department",
    depth: "Level",
    employeeCount: "Headcount",
    dimensionId: "Accounting dimension",
    directReports: "Direct reports",
    daysTakenThisYear: "Approved days this year",
    allocated: "Allowance",
    taken: "Approved",
    pending: "Waiting",
    remaining: "Left",
    carriedIn: "Carried over from last year",
    carriedOut: "Carried over to next year",
    lastYearLeft: "Left from the year before",
    canSubmit: "Can submit",
    canDecide: "Can decide",
    canCancel: "Can cancel",
    why: "Why",
    left: "What is left",
    allowanceEntered: "Allowance entered",
  },
  errors: {
    workCalendarOverlap:
      "The same date cannot be a shift and a day off. Remove it from one list.",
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
      description: "Sign in to manage employees.",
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
    nameRequired: "Enter a name.",
    invalidIban: "{{value}} is not a valid IBAN.",
    invalidDates: "The end date is before the start date.",
    unknownDepartment: "Pick a department of this company.",
    unknownManager: "Pick an employee of this company.",
    unknownType: "Pick a time off type of this company.",
    managerCycle:
      "Nobody can report to themselves or to someone who reports to them.",
    departmentCycle:
      "A department can't sit inside itself or one of its sub-departments.",
    duplicateNumber: "Employee number {{number}} already belongs to {{name}}.",
    duplicateCode: "Code {{code}} is already used.",
    notAMember:
      "{{email}} is not a member of this company. Invite them first, then link the login.",
    loginLinked: "This login already belongs to {{name}}.",
    managesOthers:
      "{{name}} still manages {{names}}. Give them a new manager first.",
    departmentInUse:
      "{{name}} still has {{employees}} active employees and {{children}} active sub-departments. Move them first.",
    employeeInactive: "This employee is archived.",
    hoursExceedSpan:
      "{{hours}} hours do not fit into {{days}} days. Enter at most 24 hours per day.",
    crossYear:
      "Split this leave at the year end: one request until 31 December {{year}}, one from 1 January. Each year's balance pays its own days.",
    unitInUse:
      "This type already has allowances or requests, so its unit can't change. Create a new type instead.",
    typeInactive: "This time off type is archived.",
    hoursRequired: "Enter the hours: this type is counted in hours.",
    noWorkingDays: "The employee has no scheduled workdays in these dates.",
    zeroAmount: "Enter an amount other than 0.",
    overlap: "{{name}} already has time off from {{start}} to {{end}}.",
    overBalance:
      "Only {{remaining}} left of {{type}} for {{year}}. This request needs {{amount}}.",
    notSelfService:
      "You can only request and change your own time off. Admins manage everyone's.",
    selfApproval: "You can't approve or refuse your own time off.",
    notApprover:
      "Only the employee's manager or a company admin can decide this request.",
    wrongStatus: "This request is {{status}}. That step is not possible now.",
  },
  employeeCreate: {
    title: "New employee",
    titleShort: "New employee",
    description: "Add a person who works for the company. A login is optional.",
    success: {
      title: "Employee added",
      description: "The employee is in the directory.",
    },
  },
  employeeList: {
    title: "Employees",
    titleShort: "Employees",
    description: "Everyone who works for the company, by department.",
    success: {
      title: "Employees loaded",
      description: "The employee directory is up to date.",
    },
  },
  employeeGet: {
    title: "Employee",
    titleShort: "Employee",
    description:
      "One employee with department, manager, direct reports and time off left this year.",
    success: {
      title: "Employee loaded",
      description: "The employee record is up to date.",
    },
  },
  employeeUpdate: {
    title: "Edit employee",
    titleShort: "Edit",
    description: "Change job, department, manager, login or private data.",
    success: {
      title: "Employee saved",
      description: "The changes are saved.",
    },
  },
  employeeArchive: {
    title: "Archive employee",
    titleShort: "Archive",
    description: "Mark someone who left. Their history stays.",
    success: {
      title: "Employee archived",
      description: "They no longer show in the active directory.",
    },
    widget: {
      consequence:
        "The person leaves the list of employees and can't ask for time off any more. Past requests and allowances stay.",
    },
  },
  departmentCreate: {
    title: "New department",
    titleShort: "New department",
    description: "Add a department, optionally inside another one.",
    success: {
      title: "Department added",
      description: "You can now assign employees to it.",
    },
  },
  departmentList: {
    title: "Departments",
    titleShort: "Departments",
    description: "How the company is organised, with heads and headcount.",
    success: {
      title: "Departments loaded",
      description: "The department tree is up to date.",
    },
  },
  departmentUpdate: {
    title: "Edit department",
    titleShort: "Edit",
    description: "Rename, move or change the head of a department.",
    success: {
      title: "Department saved",
      description: "The changes are saved.",
    },
  },
  departmentArchive: {
    title: "Archive department",
    titleShort: "Archive",
    description: "Close a department nobody works in any more.",
    success: {
      title: "Department archived",
      description: "It no longer shows in the active tree.",
    },
    widget: {
      consequence:
        "Only possible when no active employee and no active sub-department is left in it.",
    },
  },
  typeCreate: {
    title: "New time off type",
    titleShort: "New type",
    description:
      "Add a kind of time off, e.g. training days or parental leave.",
    success: {
      title: "Time off type added",
      description: "Employees can request it now.",
    },
  },
  typeList: {
    title: "Time off types",
    titleShort: "Time off types",
    description: "The kinds of time off your company offers and their rules.",
    success: {
      title: "Time off types loaded",
      description: "The list is up to date.",
    },
  },
  typeUpdate: {
    title: "Edit time off type",
    titleShort: "Edit",
    description: "Rename a type, change its rules or archive it.",
    success: {
      title: "Time off type saved",
      description: "The changes apply to new requests.",
    },
  },
  allocationCreate: {
    title: "Enter leave allowance",
    titleShort: "Enter allowance",
    description: "How many days or hours the person can take in a year.",
    carry: {
      done: "Carried over from {{year}} to {{next}}: {{amount}}",
      from: "Year the days come from",
      title: "Carry over leave from {{year}}",
      help: "The days move from {{year}} to {{next}}. Nothing is counted twice.",
      note: "Carried over from {{year}} to {{next}}",
    },
    success: {
      title: "Allowance entered",
      description: "The days can be used now.",
    },
  },
  allocationList: {
    title: "Yearly leave allowances",
    titleShort: "Allowances",
    description:
      "The days or hours each person gets per year. What is left of them is under Leave left.",
    success: {
      title: "Allowances loaded",
      description: "The list is up to date.",
    },
  },
  requestCreate: {
    title: "Request time off",
    titleShort: "Request time off",
    description: "Pick the type and the dates. You submit it in the next step.",
    success: {
      title: "Draft saved",
      description: "Submit it to send it to the manager.",
    },
  },
  requestList: {
    title: "Time off",
    titleShort: "Time off",
    description: "Requests by status and on the calendar.",
    success: {
      title: "Time off loaded",
      description: "The list is up to date.",
    },
  },
  requestSubmit: {
    title: "Submit request",
    titleShort: "Submit",
    description: "Send the draft to the manager.",
    success: {
      title: "Request submitted",
      description:
        "The manager decides next. Types without approval are approved at once.",
    },
    widget: {
      consequence:
        "The days count as waiting and reduce what is left until the manager decides.",
    },
  },
  requestApprove: {
    title: "Approve request",
    titleShort: "Approve",
    description: "Grant the time off.",
    success: {
      title: "Request approved",
      description: "The days come off the allowance.",
    },
    widget: {
      approvedFor: "{{name}}’s request is approved.",
      leftAfter: "Left after that",
      alsoAway: "Also away then",
      nobodyAway: "Nobody",
      consequence:
        "The time off is fixed then, and the days come off the allowance.",
    },
  },
  requestRefuse: {
    title: "Refuse request",
    titleShort: "Refuse",
    description: "Turn the request down with a short reason.",
    success: {
      title: "Request refused",
      description: "The days go back to the balance.",
    },
    widget: {
      consequence:
        "The employee sees your note. The days go back to the balance.",
    },
  },
  requestCancel: {
    title: "Cancel request",
    titleShort: "Cancel",
    description: "Withdraw a request, even an approved one.",
    success: {
      title: "Request cancelled",
      description: "The days go back to the balance.",
    },
    widget: {
      consequence: "Waiting or approved days go back to the balance.",
    },
  },
  balance: {
    plusLastYear: "{{left}} + {{amount}} from {{year}}",
    search: "Find an employee by name",
    grants: "Show allowance",
    title: "Leave left",
    titleShort: "Leave left",
    description: "How much leave each person has left, and why.",
    success: {
      title: "Loaded",
      description: "The balances are up to date.",
    },
    why: {
      allowance: "{{amount}} allowance",
      carriedIn: "{{amount}} carried over from {{year}}",
      carriedOut: "{{amount}} carried over to {{year}}",
      approved: "{{amount}} approved ({{dates}})",
      waiting: "{{amount}} waiting for approval ({{dates}})",
      more: "{{count}} more",
      noAllowance: "No allowance entered for {{year}} yet.",
      lastYear: "{{amount}} left from {{year}}, not carried over yet",
      nothing: "Nothing entered.",
    },
    takeOver: "Carry over {{amount}} from {{year}}",
    left: "{{type}} {{year}}: {{remaining}} left",
    sentence: "{{type}} {{year}}: {{remaining}} left now ({{why}}).",
    after: "After this: {{amount}}.",
    requests: "Show time off",
    leftIn: "Left in {{year}}",
    approvedIn: "Approved days in {{year}}",
    notEntered: "Not entered",
  },
  workflow: {
    upcoming: "Coming up",
    nextWeek: "Next week",
    recordTimeOff: "Record time off",
    recordNow: "Record time off now or send it for approval if needed.",
    recorded: "Time off recorded",
    recordedMessage: "These dates are confirmed. Nothing else is needed.",
    submitted: "Sent for approval",
    submittedMessage:
      "These dates will be confirmed once the request is approved.",
    allowanceAdded: "The {{year}} allowance went up by {{amount}}.",
    grantAndRecord: "Raise allowance by {{amount}} and record time off",
    grantDays: "Enter allowance",
    employeeReady:
      "{{name}} is in your employee list. You can now record their days off.",
    saveEmployee: "Save employee",
  },
  widget: {
    back: "Back",
    save: "Save",
    saveDraft: "Save draft",
    edit: "Edit",
    archive: "Archive",
    submit: "Submit",
    approve: "Approve",
    refuse: "Refuse",
    cancelRequest: "Cancel request",
    retry: "Try again",
    loading: "Loading",
    yes: "Yes",
    no: "No",
    active: "Active",
    archived: "Archived",
    count: "{{shown}} of {{total}}",
    newEmployee: "New employee",
    newDepartment: "New department",
    newType: "New type",
    newAllocation: "Enter allowance",
    newRequest: "Request time off",
    openEmployee: "Open employee",
    allDepartments: "All departments",
    allTypes: "All types",
    allRequests: "All requests",
    requestTimeOff: "Request time off",
    sectionIdentity: "Person",
    sectionWorkCalendar: "Work schedule",
    addCalendarDate: "{{label}}: add date",
    removeCalendarDate: "Remove {{date}}",
    datedShiftsOnly: "Dated shifts only",
    sectionWork: "Work",
    sectionPrivate: "Private",
    sectionMore: "More details",
    sectionPay: "Bank account, cost and notes (private)",
    sectionTimeOff: "Time off {{year}}",
    noLogin: "No login",
    remainingOf: "{{remaining}} left of {{allocated}}",
    unlimited: "No limit",
    headcount: "{{count}} people",
    period: "Period",
    holidaysHint:
      "Only days the person works are counted. Public holidays cost no leave.",
    noCompany: "You are not a member of a company yet.",
    emptyEmployees: "No employees yet",
    emptyEmployeesHint:
      "Add the people who work for you, with or without a login.",
    emptyDepartments: "No departments yet",
    emptyDepartmentsHint: "Add departments to group employees and costs.",
    emptyTypes: "No time off types",
    emptyAllocations: "No allowances yet",
    emptyAllocationsHint:
      "Set how much time off an employee can take in a year.",
    emptyRequests: "No time off requests",
    nothingToApprove: "Nothing waiting for your approval",
    emptyBalances: "No employees yet",
  },
  holidays: {
    counted: "This costs {{amount}}.",
    free: "{{days}}: public holidays, they cost nothing.",
    regionUnknown:
      "Holidays of your state only count once the company address names it.",
    national:
      "Only nationwide holidays are known. Enter regional ones as days off in the work schedule.",
    missing:
      "There is no holiday calendar for this country. Enter holidays as days off in the work schedule.",
  },
  team: {
    title: "Who's in?",
    description: "Pick a day to see who's working and who's off.",
    success: {
      title: "Loaded",
      description: "The week is up to date.",
    },
    summary: "{{day}}: {{parts}}",
    thereOf: "{{there}} of {{total}} are in",
    awayCount: "{{count}} off",
    tripCount: "{{count}} on a business trip",
    askedCount: "{{count}} waiting for a decision",
    asked: "Requested, not decided yet ({{count}})",
    decide: "Review requests",
    holiday: "{{day}} is a public holiday",
    nobodyWorks: "Nobody is scheduled on {{day}}",
    day: {
      label: "Day",
      description: "The day to check. Without one: today.",
    },
    week: "The whole week",
    previousWeek: "Previous week",
    nextWeek: "Next week",
    today: "Today",
    away: "Off ({{count}})",
    there: "In ({{count}})",
    off: "Not scheduled that day ({{count}})",
    trip: "On a business trip ({{count}})",
    awayUntil: "{{type}} until {{date}}",
    tripUntil: "Business trip to {{place}}, back {{date}}",
    askedUntil: "{{type}} until {{date}}, requested",
    allThere: "{{day}}: everyone's in ({{total}})",
  },
};
