import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  attachments: {
    label: "Anhänge",
    description:
      "Gib in Tools Dateipfade oder Verweise auf gespeicherte Dateien an (@path).",
  },
  replyProtection: {
    allowSecondReply:
      "Trotz vorhandener Antwort noch einmal an den Kunden schreiben",
    secondReplyReason: "Grund für die zweite Antwort",
  },
  tags: {
    supportTickets: "Kundenanfragen",
    bugReports: "Fehlermeldungen",
    featureRequests: "Funktionswünsche",
    supportQueue: "Offene Kundenanfragen",
  },

  enums: {
    assignee: {
      me: "Mir zugewiesen",
      unassigned: "Nicht zugewiesen",
    },
    category: {
      bug: "Fehler",
      featureRequest: "Funktionswunsch",
      question: "Frage",
      billing: "Zahlung und Rechnung",
      other: "Sonstiges",
    },
    author: {
      user: "Kunde",
      support: "Kundenhilfe",
      note: "Interne Notiz",
    },
    replyKind: {
      reply: "Antwort an den Kunden",
      note: "Interne Notiz",
      userEmail: "E-Mail des Kunden",
    },
  },

  /** Contact status values, labelled in this scope too. */
  status: {
    new: "Offen",
    inProgress: "In Bearbeitung",
    waitingForUser: "Wartet auf Rückmeldung",
    resolved: "Gelöst",
    closed: "Geschlossen",
  },
  /** Contact priority values, labelled in this scope too. */
  priority: {
    low: "Niedrig",
    medium: "Mittel",
    high: "Hoch",
    urgent: "Dringend",
  },
  /** Contact form subjects, labelled in this scope too. */
  subject: {
    helpSupport: "Hilfe zur Nutzung",
    generalInquiry: "Allgemeine Anfrage",
    technicalSupport: "Technische Hilfe",
    accountQuestion: "Kontofrage",
    billingQuestion: "Abrechnungsfrage",
    salesInquiry: "Vertriebsanfrage",
    featureRequest: "Funktionswunsch",
    bugReport: "Fehlerbericht",
    feedback: "Rückmeldung",
    complaint: "Beschwerde",
    partnership: "Partnerschaft",
    investment: "Beteiligung",
    other: "Sonstiges",
  },

  fields: {
    assignee: "Zuständig",
    supportAgents: "Support-Team",
    accessToken: {
      label: "Zugangstoken",
      description:
        "Aus dem Ticket-Link in einer Support-Mail. Öffnet genau dieses Ticket ohne Anmeldung.",
    },
    id: "ID",
    ticketId: {
      label: "Anfrage",
      description: "Gib eine Anfragenummer wie T-42 ein.",
      placeholder: "T-42",
    },
    ticketRef: "Anfragenummer",
    ticketUrl: "Ticket-Link",
    title: "Anfrage",
    category: "Kategorie",
    status: "Status",
    priority: "Priorität",
    subject: "Betreff im Kontaktformular",
    messageCount: "Nachrichten",
    lastMessagePreview: "Letzte Nachricht",
    lastMessageAuthor: "Zuletzt von",
    lastActivityAt: "Letzte Aktivität",
    createdAt: "Eröffnet",
    authorType: "Von",
    authorName: "Name",
    body: "Nachricht",
    emailDelivered: "E-Mail zugestellt",
    emailWaiting: "Mail wartet auf Versand",
    sourceMailbox: "Postfach",
    requesterName: "Kunde",
    requesterEmail: "E-Mail",
    isGuest: "Gast",
    waitingOnSupport: "Wartet auf uns",
    userId: "Benutzer-ID",
    leadId: "Lead-ID",
    locale: "Sprache",
    page: "Gesendet von Seite",
  },

  list: {
    title: "Meine Support-Tickets",
    titleShort: "Support-Tickets",
    description:
      "Hier findest du deine Meldungen, Funktionswünsche und Fragen an den Support. Zu jedem Ticket siehst du den Status und die letzte Antwort.",
    openCount: "Offene Tickets",
    status: {
      label: "Status",
      description: "Nur Tickets mit diesen Status anzeigen.",
      placeholder: "Alle Status",
    },
    success: {
      title: "Tickets geladen",
      description: "Deine Support-Tickets sind auf dem neuesten Stand.",
    },
  },

  detail: {
    title: "Support-Ticket",
    titleShort: "Ticket",
    description:
      "Lies den Verlauf eines deiner Support-Tickets mit deinen Nachrichten und allen Antworten.",
    success: {
      title: "Ticket geladen",
      description: "Der gesamte Verlauf wird angezeigt.",
    },
  },

  reply: {
    title: "Auf ein Support-Ticket antworten",
    titleShort: "Antworten",
    description:
      "Antworte dem Support in deinem Ticket. Ist es bereits gelöst oder geschlossen, öffnet deine Nachricht es wieder. Eine KI sendet sie nur, wenn die Person darum bittet oder zustimmt, nie über die Person oder ihre Inhalte und ohne etwas zu erfinden. Vorher liest die Person den ganzen Text und bestätigt ihn.",
    message: {
      label: "Nachricht",
      description: "Was möchtest du dem Support mitteilen?",
      placeholder: "Deine Antwort…",
    },
    response: {
      success:
        "Deine Nachricht steht im Ticket {{ticketRef}}. Der Support hat sie erhalten.",
    },
    success: {
      title: "Nachricht gesendet",
      description: "Der Support hat deine Nachricht erhalten.",
    },
  },

  resolve: {
    title: "Support-Ticket als gelöst markieren",
    titleShort: "Als gelöst markieren",
    description:
      "Markiere dein Ticket als gelöst. Mit einer neuen Nachricht kannst du es wieder öffnen. Eine KI tut das nur, wenn die Person sagt, dass es gelöst ist, oder darum bittet.",
    response: {
      success:
        "Ticket {{ticketRef}} ist gelöst. Mit einer neuen Nachricht kannst du es jederzeit wieder öffnen.",
    },
    success: {
      title: "Ticket gelöst",
      description:
        "Schön, dass es funktioniert. Das Ticket ist als gelöst geschlossen.",
    },
  },

  autoResolve: {
    title: "Ruhende Support-Tickets automatisch lösen",
    titleShort: "Tickets automatisch lösen",
    description:
      "Schließt Supporttickets ohne Antwort, sobald alle verknüpften Aufgaben erledigt sind.",
    dryRun: {
      label: "Probelauf",
      description: "Nur fällige Tickets zählen, nichts ändern.",
    },
    resolved: "Gelöst",
    due: "Fällig",
    success: {
      title: "Durchlauf beendet",
      description: "Die infrage kommenden Supporttickets wurden bearbeitet.",
    },
    taskName: "Support-Tickets: automatisch lösen",
    taskDescription:
      "Schließt Supporttickets ohne Antwort, sobald alle verknüpften Aufgaben erledigt sind.",
  },

  feedback: {
    impactLabel: "Auswirkung der Meldung",
    tasksLabel: "Verknüpfte Projektaufgaben",
    stateLabel: "Prämie für Rückmeldungen",
    grantedLabel: "Gutgeschriebenes Nutzungsguthaben",
    summaryLabel: "Veröffentlichte Änderung",
    summaryHelp:
      "Beschreibe in der Sprache der meldenden Person, was jetzt verfügbar ist. Die Person liest diesen Text. Die Prämie wird erst gebucht, wenn dieser Text da ist.",
    tasksHelp:
      "Ersetzt die Verknüpfungen durch diese Projektaufgaben-IDs. Eine leere Liste entfernt alle Verknüpfungen.",
    topUpLabel: "Zugesagte Nachzahlung",
    topUpHelp:
      "Löst eine frühere Zusage ein und schreibt die Differenz zur alten Prämie gut.",
    legacyGrantLabel: "Frühere Prämie für die Meldung",
    legacyGrantHelp:
      "Verknüpfe eine nachgewiesene frühere Feedback-Gutschrift ohne Ticketbezug.",
    invalidTasks: "Mindestens eine Projektaufgabe wurde nicht gefunden.",
    invalidLegacyGrant:
      "Diese Transaktion ist keine gültige Feedback-Gutschrift für die meldende Person.",
    impact: {
      criticalBug: "Kritischer Fehler (1.500)",
      bug: "Fehlerbehebung (800)",
      feature: "Neue Funktion (400)",
      smallFix: "Kleine Verbesserung an Oberfläche oder Text (200)",
      none: "Frage, doppelte Meldung oder bekannter Fehler (0)",
    },
    state: {
      unclassified: "Auswirkung noch offen",
      noReward: "Keine Prämie fällig",
      needsAccount: "Benutzerkonto fehlt",
      needsTasks: "Keine Aufgaben verknüpft",
      needsSummary: "Veröffentlichte Änderung fehlt",
      waiting: "Veröffentlichung steht aus",
      legacyPaid: "Nach der alten Regel gutgeschrieben",
      granted: "Nutzungsguthaben gutgeschrieben",
    },
    shipped: "Die Änderung zu deiner Meldung „{{title}}“ ist jetzt verfügbar.",
    credited: "+{{amount}} Credits für dein Feedback. Danke!",
    save: "Angaben zur Meldung speichern",
    linkTask: "Aufgabe verknüpfen",
    unlinkTask: "Verknüpfung zu „{{title}}“ entfernen",
    unavailableTask: "Aufgabe nicht verfügbar",
    empty: "Keine",
  },

  notes: {
    feedbackNoAccount:
      "Für dieses Ticket war kein Konto hinterlegt, dem wir Feedback-Credits gutschreiben konnten.",
  },
  mailSync: {
    customer: "E-Mail-Adresse des Kunden",
    reviewedMatches: "Geprüfte Zuordnungen (Ticket und Message-ID je Zeile)",
    title: "Antworten aus dem Postfach in Tickets ablegen",
    titleShort: "Ticket-Mailabgleich",
    description:
      "Erstellt Tickets aus Nachrichten an die Support-Adresse und ergänzt Antworten aus den Support-Postfächern. Ordnet Nachrichten zuerst nach E-Mail-Verlauf und dann nach einem offenen Ticket desselben Absenders zu. Nachrichten bleiben ungelesen.",
    dryRun: {
      label: "Testlauf",
      description: "Nur melden, was abgelegt würde. Nichts ändern.",
    },
    days: {
      label: "Tage zurück",
      description:
        "So viele Tage zurück werden beide Ordner gelesen. 2 im regulären Lauf, mehr zum Nachtragen älterer Tickets.",
    },
    mailboxes: "Postfächer",
    listed: "Gefundene Mails",
    repliesFiled: "Abgelegte Antworten",
    answersFiled: "Abgelegte Kundenantworten",
    alreadyOnTicket: "Schon im Ticket",
    unsubscribed: "Per Antwort abgemeldet",
    ticketRefs: "Tickets",
    failedMailboxes: "Nicht erreichbare Postfächer",
    success: {
      title: "Postfächer abgeglichen",
      description: "Jede Antwort an den Kunden steht im Ticket.",
    },
    taskName: "Support-Tickets: Antworten aus dem Postfach abgleichen",
    taskDescription:
      "Alle 5 Minuten: Antworten aus den Support-Postfächern und die Rückmeldungen der Kunden darauf in ihre Tickets übernehmen.",
    errors: {
      notConfigured:
        "Auf dieser Instanz ist kein Support-Postfach eingerichtet.",
      mailbox:
        "Die Support-Postfächer ließen sich nicht lesen. Fehlerprotokoll prüfen.",
    },
  },
  mailIntake: {
    title: "Mail-Antworten von Kunden den Tickets zuordnen",
    titleShort: "Ticket-Mail-Eingang",
    description:
      "Liest ungelesene Mails im Support-Postfach mit Ticket-Kennung wie [#T-42]. Ist der Absender der Kunde des Tickets, landet der neue Text als seine Nachricht im Ticket, das Ticket geht wieder auf und die Mail wird als gelesen markiert. Alle anderen Mails bleiben ungelesen. Läuft alle 5 Minuten.",
    dryRun: {
      label: "Testlauf",
      description: "Nur melden, was zugeordnet würde. Nichts ändern.",
    },
    limit: {
      label: "Mails pro Durchlauf",
      description:
        "So viele der neuesten ungelesenen Ticket-Mails liest ein Durchlauf.",
    },
    scanned: "Gelesene Mails",
    filed: "Im Ticket abgelegt",
    skipped: "Ungelesen gelassen",
    ticketRefs: "Tickets",
    success: {
      title: "Postfach geprüft",
      description: "Die Antworten der Kunden stehen in ihren Tickets.",
    },
    taskName: "Support-Tickets: Mail-Antworten zuordnen",
    taskDescription:
      "Alle 5 Minuten: Kundenantworten aus dem Support-Postfach in ihre Tickets übernehmen.",
    errors: {
      notConfigured:
        "Auf dieser Instanz ist kein Support-Postfach eingerichtet.",
      mailbox:
        "Das Support-Postfach ließ sich nicht lesen. Fehlerprotokoll prüfen.",
    },
  },
  admin: {
    workflow: {
      byPerson: "Wartezeit je Person",
      byTicket: "Einzelne Anfragen ansehen",
      waitingPeople: "Personen ohne Antwort: {{count}}",
      replyHistory: "Bisherige Antwortzeiten",
      allFigures: "Alle Zahlen anzeigen",
      more: "Mehr",
      moreViews: "Mehr Ansichten",
      waitingNow: "Anfragen ohne Antwort: {{count}}",
      longestCurrentWait: "Längste Wartezeit: {{duration}}",
      answerOldest: "Älteste Anfrage beantworten",
      sendAndSolve: "Antwort senden und als gelöst markieren",
      longestReplyTimes: "Am längsten auf die erste Antwort gewartet",
      replyTimes: "Zeit bis zur ersten Antwort",
      averageReplyTime: "Durchschnittliche Zeit bis zur ersten Antwort",
      replyTimeScope:
        "Alle Kundenanfragen aus diesem Zeitraum. Ausgewertete erste Antworten: {{count}}.",
      otherMessages: "Interne Notiz oder eingegangene E-Mail",
      previousMessages: "Frühere Nachrichten",
      requestDetails: "Angaben zur Anfrage",
      sendAndWait: "Antwort senden und auf Rückmeldung warten",
      nowWaiting: "Jetzt wartest du auf die Rückmeldung des Kunden.",
      currentStatus: "Aktueller Stand: {{status}}",
      shortMessage: "Schreib mindestens zwei Zeichen.",
      reasonRequired: "Schreib, warum du noch einmal antwortest.",
      openRequest: "Anfrage öffnen",
      updateSaved: "Änderung gespeichert.",
    },
    list: {
      waitingSince: "Wartezeit",
      title: "Kundenanfragen",
      titleShort: "Kundenanfragen",
      description:
        "Hier findest du Kundenanfragen. Öffne eine Anfrage, um zu antworten.",
      openTickets: "Offene Anfragen",
      completedTickets: "Gelöst oder geschlossen",
      countsByStatus: "Anfragen nach Bearbeitungsstand",
      summary:
        "{{open}} offen · {{waiting}} warten auf Kunden · {{done}} erledigt",
      empty: "Keine Anfragen passen zu deiner Suche.",
      search: {
        label: "Suche",
        description:
          "Suche nach Namen, E-Mail-Adresse, Nachrichtentext oder Anfragenummer.",
        placeholder: "Name, Nachricht oder Anfragenummer…",
      },
      category: {
        label: "Kategorie",
        description: "Nur diese Kategorien anzeigen.",
        placeholder: "Alle Kategorien",
      },
      priority: {
        label: "Priorität",
        description: "Nur diese Prioritäten anzeigen.",
        placeholder: "Alle Prioritäten",
      },
      assignee: {
        label: "Zuständigkeit",
        description:
          "Zeig Anfragen, für die du zuständig bist oder die noch niemand übernommen hat.",
        placeholder: "Alle",
      },
      presets: {
        mine: "Meine",
        unassigned: "Ohne Zuständigkeit",
        needsReply: "Warten auf uns",
        waiting: "Beim Kunden",
        bugs: "Fehler",
        features: "Wünsche",
      },
      success: {
        title: "Anfragen geladen",
        description: "Du siehst die aktuellen Kundenanfragen.",
      },
    },
    detail: {
      title: "Kundenanfrage",
      titleShort: "Anfrage",
      description:
        "Lies die Anfrage, antworte dem Kunden oder halte eine interne Notiz fest.",
      success: {
        title: "Anfrage geladen",
        description: "Verlauf und Notizen werden angezeigt.",
      },
    },
    update: {
      assignee: {
        description:
          "Wähle, wer die Anfrage übernimmt. Gibt es noch keine zuständige Person, übernimmt sie, wer zuerst antwortet.",
      },
      title: "Kundenanfrage bearbeiten",
      titleShort: "Anfrage bearbeiten",
      description:
        "Ändere den Bearbeitungsstand, die Dringlichkeit oder das Thema.",
      status: {
        description:
          "Der Kunde sieht den neuen Bearbeitungsstand in seiner Anfrage.",
      },
      priority: {
        description: "Wähle, wie dringend die Anfrage ist.",
      },
      category: {
        description:
          "Fehler, Funktionswunsch, Frage, Abrechnung oder Sonstiges.",
      },
      success: {
        title: "Anfrage aktualisiert",
        description: "Die Änderung ist gespeichert.",
      },
    },
    reply: {
      title: "Kundenanfrage beantworten",
      titleShort: "Antworten",
      description:
        "Schreib dem Kunden, speichere eine interne Notiz oder lege eine E-Mail des Kunden zur Anfrage ab.",
      body: {
        label: "Nachricht",
        description: "Antwort, Notiz oder der Text der Kundenmail.",
        placeholder: "Antwort schreiben…",
      },
      kind: {
        label: "Art",
        description:
          "Deine Antwort geht an den Kunden. Eine interne Notiz sieht nur dein Team. Mit „E-Mail des Kunden“ legst du eine erhaltene Nachricht ab.",
      },
      status: {
        label: "Bearbeitungsstand danach",
        description:
          "Üblicherweise wartest du nach deiner Antwort auf Rückmeldung. Eine abgelegte Kundenmail öffnet die Anfrage wieder. Eine interne Notiz ändert den Bearbeitungsstand nicht.",
      },
      response: {
        mailed:
          "Deine Antwort zu {{ticketRef}} wurde gespeichert und per E-Mail verschickt.",
        noAddress:
          "Deine Antwort zu {{ticketRef}} wurde gespeichert. Es wurde keine E-Mail verschickt.",
        mailWaiting:
          "Antwort in {{ticketRef}} gespeichert, aber noch nicht gemailt. Das Postfach hat sein Stundenlimit erreicht. Die Mail geht von selbst raus, sobald wieder Platz ist.",
        mailFailed:
          "Deine Antwort steht in {{ticketRef}}. Die E-Mail ist fehlgeschlagen. Prüfe die Zustellung.",
        note: "Interne Notiz in {{ticketRef}} gespeichert.",
        userEmail: "Mail des Kunden in {{ticketRef}} abgelegt.",
      },
      success: {
        title: "In der Anfrage gespeichert",
        description: "Du findest die Nachricht im Verlauf.",
      },
    },
  },

  staffNotifications: {
    title: "Benachrichtigungen an dein Team",
    queued: "In der Warteschlange",
    claimed: "Wird übermittelt",
    accepted: "Vom Mailserver angenommen",
    deferred: "Erneuter Versuch geplant",
    unknown: "Annahme durch den E-Mail-Dienst unklar · Prüfung ausstehend",
    failed: "Vom E-Mail-Dienst abgelehnt",
    skipped: "Benachrichtigung übersprungen",
    legacy: "Kein früherer Benachrichtigungseintrag",
    downstreamFailure: "Nachgelagerte Zustellung fehlgeschlagen",
    downstreamDelay: "Nachgelagerte Zustellung verzögert",
  },
  widget: {
    customerAccount: "Kundenkonto",
    noPlan: "Kein aktiver Tarif",
    noEarlierTickets: "Keine früheren Anfragen",
    exportConversation: "Kundenverlauf herunterladen",
    attachedChat: "Angehängtes Gespräch (vom Nutzer freigegeben)",
    attachedChatFiles: "Anhänge",
    customerSupportActivity: "Kundenanfragen",
    unassigned: "Niemand",
    assigneeMe: "{{name}} (ich)",
    loading: "Anfrage wird geladen…",
    you: "Du",
    supportBy: "Kundenhilfe · {{name}}",
    noteBy: "Interne Notiz · {{name}}",
    waitingForYou: "Wartet auf deine Antwort",
    waitingHint:
      "Die Kundenhilfe hat geantwortet. Wenn das Problem noch besteht, antworte unten, um die Anfrage wieder zu öffnen.",
    markSolved: "Problem gelöst",
    autoResolveHint:
      "Sind alle verknüpften Aufgaben erledigt, kann das Ticket nach {{days}} Tagen ohne Antwort geschlossen werden.",
    backToList: "Zu den Kundenanfragen",
    openedOn: "Eröffnet am {{date}}",
    send: "Senden",
    sending: "Wird gesendet…",
    save: "Speichern",
    saving: "Wird gespeichert…",
    replyHint: "Der Support sieht deine Antwort sofort.",
    reopenHint:
      "Dieses Ticket ist geschlossen. Mit deiner Antwort öffnest du es wieder.",
    filters: {
      all: "Alle",
      open: "Offen",
      waiting: "Wartet auf dich",
      done: "Erledigt",
    },
    newTicket: "Neues Ticket",
    emptyTitle: "Noch keine Support-Tickets",
    emptyHint:
      "Fehlermeldungen, Funktionswünsche und Fragen an den Support erscheinen hier, mit jeder Antwort.",
    openTicket: "Ticket {{ticketRef}} öffnen",
    guest: "Gast",
    noEmail: "Keine E-Mail angegeben",
    noPriority: "Keine Priorität",
    account: "Konto",
    requester: "Kunde",
    triage: "Einordnung",
    mailDelivered: "An den Kunden gemailt",
    mailWaiting: "Noch nicht gemailt, geht von selbst raus",
    mailFailed: "Mail an den Kunden fehlgeschlagen",
    sentByMail: "Per Mail gesendet von {{mailbox}}",
    receivedByMail: "Per Mail eingegangen bei {{mailbox}}",
    composer: {
      reply: {
        placeholder: "Dem Kunden antworten…",
        send: "Antwort senden",
        hint: "Deine Antwort geht an {{email}} und bleibt im Verlauf.",
        noEmail:
          "Eine E-Mail-Adresse fehlt. Deine Antwort wird hier gespeichert.",
      },
      note: {
        placeholder: "Notiz für dein Team…",
        send: "Notiz speichern",
      },
      userEmail: {
        placeholder: "Mail des Kunden einfügen…",
        send: "Kundenmail ablegen",
      },
    },
  },

  email: {
    reply: {
      subject: "{{tag}} Re: {{title}}",
      title: "Antwort auf deine Support-Anfrage ({{ticketRef}})",
      notice: "Der Support hat auf deine Anfrage geantwortet.",
      previewText: "Neue Antwort zu: {{title}}",
      cta: "Support-Antwort ansehen",
      credited:
        "Prämie für dein Feedback zu {{ticketRef}}: +{{amount}} Credits, gebucht am {{date}}.",
      answerHint:
        "Noch Fragen? Antworte auf diese Mail oder auf der Ticketseite. Die Ticketnummer {{ticketRef}} steht im Betreff, so landet deine Antwort im richtigen Ticket.",
    },
    userMessage: {
      subject: "{{tag}} Neue Nachricht von {{name}}: {{title}}",
      title: "Neue Nachricht in Ticket {{ticketRef}}",
      previewText: "{{name}} hat in sein Ticket geschrieben",
      intro:
        "{{name}} hat eine Nachricht zu Ticket {{ticketRef}} ({{title}}) hinzugefügt:",
      cta: "Ticket öffnen",
    },
  },

  emailTemplates: {
    category: "Support-Tickets",
    reply: {
      name: "Antwort auf Support-Ticket",
      description:
        "Die Antwort des Supports an einen Kunden, mit Ticket-Link und Ticketnummer im Betreff.",
    },
    userMessage: {
      name: "Support-Ticket: neue Kundennachricht",
      description:
        "Informiert den Support, dass ein Kunde eine Nachricht zu seinem Ticket hinzugefügt hat.",
    },
  },

  errors: {
    assigneeNotSupport: "Nur Admins im Support können ein Ticket übernehmen.",
    ticketNotFound: "Kein Ticket {{ticketId}} für dieses Konto gefunden.",
    noSuchTicket:
      "Ticket {{ticketId}} gibt es nicht. Das neueste ist {{newest}}.",
    attachmentNotForTools:
      "Tools können Dateien an Tickets nicht öffnen. Öffne Ticket {{ticketId}} im Browser und lade sie dort herunter.",
    attachmentNotFound: "Diese Datei gibt es in Ticket {{ticketId}} nicht.",
    ticketNotFoundStaff:
      "Kein Ticket {{ticketId}} gehört zu diesem Konto. Support-Mitarbeiter öffnen jedes Ticket mit support-ticket-admin.",
    database:
      "Das Ticket konnte nicht gelesen oder gespeichert werden: {{error}}",
    messageNotSaved:
      "Die Nachricht wurde nicht gespeichert. Versuch es noch einmal.",
    nothingToUpdate:
      "Gib an, welchen Status, welche Priorität oder welche Kategorie du ändern möchtest.",
    validation: {
      title: "Eingaben prüfen",
      description: "Einige Felder fehlen oder sind ungültig.",
    },
    network: {
      title: "Verbindungsproblem",
      description:
        "Die Anfrage hat den Server nicht erreicht. Versuch es noch einmal.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um deine Support-Tickets zu sehen.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Mit deinem Konto kannst du diese Seite nicht öffnen.",
    },
    notFound: {
      title: "Ticket nicht gefunden",
      description:
        "Dieses Ticket gibt es nicht oder es gehört zu einem anderen Konto.",
    },
    serverError: {
      title: "Serverfehler",
      description:
        "Bei uns ist etwas schiefgelaufen. Versuch es in einer Minute noch einmal.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas ist schiefgelaufen. Versuch es noch einmal.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Sende oder verwirf zuerst deine Nachricht.",
    },
    conflict: {
      title: "Ticket wurde geändert",
      description:
        "Jemand hat das Ticket gerade aktualisiert. Lade die Seite neu und versuch es noch einmal.",
    },
  },
};
