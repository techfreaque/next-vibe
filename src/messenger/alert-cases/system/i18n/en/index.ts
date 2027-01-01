export const translations = {
  area: {
    client: "Browser",
    server: "Server",
    named: "{{area}}: {{name}}",
  },
  cases: {
    errors: {
      subject: "{{count}} open errors, {{fresh}} new since yesterday",
      summary:
        "{{count}} different errors are open and were seen {{hits}} times. {{fresh}} of them are new in the last 24 hours, {{before}} were new the day before.",
      cause: "The most frequent one makes up {{share}} of it: {{name}}.",
      ifNothing:
        "People keep running into these errors, and new ones get lost in the list.",
    },
    recovery: {
      subject:
        "{{count}} automatic repairs in one hour, {{average}} on average the day before",
      summary:
        "In the hour from {{time}}, {{count}} pages or requests needed a second try. People got their result, only later.",
      ifNothing:
        "Nothing breaks. If it stays this high, people notice slow pages.",
    },
    connections: {
      subject: "{{ours}} live connections broke on our side in one hour",
      summary:
        "From {{time}} on, pages opened {{opened}} live connections in one hour. {{lost}} broke ({{share}}) on {{pages}} pages, {{ours}} of them on our side. These pages are connected again and have what they missed.",
      ifNothing:
        "Until their page is connected again, these people wait longer for answers.",
    },
    connectionsOutside: {
      subject:
        "{{share}} of live connections broke in one hour, no fault found on our side",
      ifNothing:
        "Until their line holds, these people wait longer for answers.",
    },
    scheduler: {
      subject: "Scheduled tasks have stood still since {{time}}",
      summary:
        "The main server has started no scheduled task for {{lasts}}. {{standby}}",
      ifNothing:
        "Mails, bookings, reminders and agents wait until the scheduler runs again.",
    },
    covered: {
      subject:
        "Main server has started no tasks since {{time}}, the second server runs them",
      ifNothing:
        "Nothing waits while the second server runs the tasks. If that one stops too, mails, bookings, reminders and agents stand still.",
    },
    missed: {
      subject: "Scheduled tasks that did not run on {{day}}: {{count}}",
      summary:
        "These tasks were due and never started, not on the main server and not on the second one.",
      cause: "Neither server has a record of a start at these times.",
      ifNothing:
        "The work of these runs is missing until somebody starts them.",
    },
    mail: {
      subject: "{{provider}} sends our mail back",
      summary:
        "{{provider}} refused our mail to {{count}} people since {{since}}.",
      ifNothing:
        "Nobody with an address there gets a sign-up code or a receipt.",
    },
  },
  standby: {
    runs: "The second server took over at {{time}}, so the tasks still run.",
    silent: "The second server started none either.",
  },
  cause: {
    restart:
      "The app was restarted at {{restart}}. Open pages still had the old version.",
    noRestart:
      "The app has run since {{restart}}, so no release caused it. The cause is not known yet.",
    connectionsOurs: "Most frequent on our side: {{name}} ({{count}}).",
    connectionsOutside:
      "No sign that our servers closed or refused any of them.",
    schedulerRestart:
      "The app was restarted at {{restart}}, and the scheduler has not started since.",
    schedulerHangs:
      "The app has run since {{restart}}, so no restart caused it. The scheduler hangs.",
    blocked:
      "Our sending address is on the block list of {{provider}}: {{code}}",
    refused: "{{provider}} refused it by its own rules: {{code}}",
  },
  repairs: {
    chunkReload: "Pages reloaded to get the new version",
    fetchRequest: "Web pages fetched with the second method",
    fetchBrowser: "Web pages fetched with a full browser",
    fetchStatusless: "Web pages delivered without a status",
    live: "Live connections restored",
  },
  connections: {
    closed: "Our server closed it",
    refused: "Our server refused the connection",
    unanswered: "Our server did not answer the page",
    together: "Several visitors cut off in the same second",
    release: "Moved to the other server for a release",
    visitor: "Device asleep, offline or on a new network",
    line: "Line cut between visitor and us, our servers closed nothing",
    unknown: "Cause not known",
    visits: "Visits in this hour",
  },
  steps: {
    topError: {
      title: "Look at the most frequent error",
      effect:
        "Shows the message, the place in the code and the people. Changes nothing.",
      link: "Open the error",
    },
    newest: {
      title: "See the new errors first",
      effect: "A new one often comes from the last release. Changes nothing.",
      link: "Open the error list",
    },
    close: {
      title: "Close it when its fix is live",
      effect:
        "Takes the error off the list. It comes back by itself when it happens again.",
      undo: "Run the same command with --resolved=false.",
      link: "Close the error",
      note: "The fix is live.",
    },
    pulse: {
      title: "Start the due tasks by hand",
      effect:
        "Starts every task that is due, once. If that works, only the timer hangs and a restart of the app helps.",
      link: "Open the scheduler",
    },
    status: {
      title: "Look at the scheduler",
      effect: "Shows the last starts and what is waiting. Changes nothing.",
      link: "Open the scheduler status",
    },
    runTask: {
      title: "Run {{task}} now",
      effect: "Runs the task once with its normal settings.",
      link: "Open the task",
    },
    bounces: {
      title: "Read the returned mails",
      effect:
        "Shows what {{provider}} answered and to whom we wrote. Changes nothing.",
      link: "Open the returned mails",
    },
    delist: {
      title: "Ask {{provider}} to take us off the list",
      effect:
        "Fill in the form with our sending address and the text of a returned mail.",
      link: "Open the form",
    },
  },
  figures: {
    open: "Open errors",
    fresh: "New in 24 hours",
    hits: "Times seen",
    repaired: "Repairs in one hour",
    lastStart: "Last start",
    missed: "Tasks not run",
    affected: "People without our mail",
  },
  tables: {
    errors: "Most frequent errors",
    hits: "Seen",
    firstSeen: "First",
    lastSeen: "Last",
    id: "ID",
    tasks: "Tasks not run",
    due: "Due",
  },
  over: {
    subject: "Solved: {{subject}}",
    errors: "Only {{count}} open errors are left",
    summary: "It has stopped. Nothing is left to do.",
  },
};
