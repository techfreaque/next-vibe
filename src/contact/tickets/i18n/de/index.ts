import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  replyProtection: {
    allowSecondReply: "Zweite Antwort erlauben",
    secondReplyReason: "Grund für die zweite Antwort",
  },
  tags: {
    supportTickets: "Support-Tickets",
    bugReports: "Fehlermeldungen",
    featureRequests: "Funktionswünsche",
    supportQueue: "Support-Warteschlange",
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
      billing: "Abrechnung",
      other: "Sonstiges",
    },
    author: {
      user: "Kunde",
      support: "Support",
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
    waitingForUser: "Wartet auf Kunden",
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
    helpSupport: "Hilfe & Support",
    generalInquiry: "Allgemeine Anfrage",
    technicalSupport: "Technischer Support",
    accountQuestion: "Kontofrage",
    billingQuestion: "Abrechnungsfrage",
    salesInquiry: "Vertriebsanfrage",
    featureRequest: "Feature-Anfrage",
    bugReport: "Fehlerbericht",
    feedback: "Feedback",
    complaint: "Beschwerde",
    partnership: "Partnerschaft",
    investment: "Investment",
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
      label: "Ticket",
      description: "Ticketnummer wie T-42 oder die Ticket-ID.",
      placeholder: "T-42",
    },
    ticketRef: "Ticket",
    ticketUrl: "Ticket-Link",
    title: "Titel",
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
    sourceMailbox: "Postfach",
    requesterName: "Kunde",
    requesterEmail: "E-Mail",
    isGuest: "Gast",
    waitingOnSupport: "Antwort fällig",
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
      "Antworte dem Support in deinem Ticket. Ist es bereits gelöst oder geschlossen, öffnet deine Nachricht es wieder.",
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
      "Markiere dein Ticket als gelöst. Mit einer neuen Nachricht kannst du es wieder öffnen.",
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
    impactLabel: "Auswirkung des Feedbacks",
    tasksLabel: "Verknüpfte Projektaufgaben",
    stateLabel: "Feedback-Prämie",
    grantedLabel: "Gutgeschriebene Credits",
    summaryLabel: "Veröffentlichte Änderung",
    summaryHelp:
      "Beschreibe in der Sprache der meldenden Person, was jetzt verfügbar ist. Sie sieht diesen Text.",
    tasksHelp:
      "Ersetzt die Verknüpfungen durch diese Projektaufgaben-IDs. Eine leere Liste entfernt alle Verknüpfungen.",
    topUpLabel: "Zugesagte Nachzahlung",
    topUpHelp:
      "Löst eine frühere Zusage ein und schreibt die Differenz zur alten Prämie gut.",
    legacyGrantLabel: "Frühere Prämie für Feedback",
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
      waiting: "Veröffentlichung steht aus",
      legacyPaid: "Nach der alten Regel gutgeschrieben",
      granted: "Credits gutgeschrieben",
    },
    shipped: "Die Änderung zu deiner Meldung „{{title}}“ ist jetzt verfügbar.",
    credited: "+{{amount}} Credits für dein Feedback. Danke!",
    save: "Feedback-Daten speichern",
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
    list: {
      waitingSince: "Wartet seit",
      title: "Support-Warteschlange",
      titleShort: "Support-Warteschlange",
      description:
        "Alle Support-Tickets aus dem Kontaktformular und dem Kontakt-Tool der KI. Nach Status, Kategorie und Priorität filtern; Ticket öffnen, um zu antworten.",
      countsByStatus: "Tickets je Status",
      summary:
        "{{open}} offen · {{waiting}} warten auf Kunden · {{done}} erledigt",
      empty: "Keine Tickets passen zu diesen Filtern.",
      search: {
        label: "Suche",
        description: "Name, E-Mail, Nachrichtentext oder Ticketnummer.",
        placeholder: "T-42, Name oder Text…",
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
        description: "Nur Tickets, die dir oder noch niemandem gehören.",
        placeholder: "Alle",
      },
      presets: {
        mine: "Meine Tickets",
        unassigned: "Ohne Zuständigen",
        needsReply: "Antwort fällig",
        waiting: "Wartet auf Kunden",
        bugs: "Fehler",
        features: "Funktionswünsche",
      },
      success: {
        title: "Warteschlange geladen",
        description: "Die Support-Warteschlange ist auf dem neuesten Stand.",
      },
    },
    detail: {
      title: "Support-Ticket (Support-Ansicht)",
      titleShort: "Ticket",
      description:
        "Ein Ticket aus Sicht des Supports: Kundendaten, gesamter Verlauf und interne Notizen.",
      success: {
        title: "Ticket geladen",
        description: "Verlauf und Notizen werden angezeigt.",
      },
    },
    update: {
      assignee: {
        description:
          "Admin im Support, dem das Ticket gehört. Leer entfernt die Zuständigkeit. Die erste Antwort auf ein Ticket ohne Zuständigen weist es der antwortenden Person zu.",
      },
      title: "Support-Ticket bearbeiten",
      titleShort: "Ticket bearbeiten",
      description: "Status, Priorität oder Kategorie eines Tickets ändern.",
      status: {
        description: "Neuer Status. Der Kunde sieht ihn in seinem Ticket.",
      },
      priority: {
        description: "Wie dringend das für den Support ist.",
      },
      category: {
        description:
          "Fehler, Funktionswunsch, Frage, Abrechnung oder Sonstiges.",
      },
      success: {
        title: "Ticket aktualisiert",
        description: "Die Änderung ist gespeichert.",
      },
    },
    reply: {
      title: "Auf ein Support-Ticket antworten (Support)",
      titleShort: "Antworten",
      description:
        "Ein Kundenticket beantworten: Die Antwort wird im Ticket gespeichert und dem Kunden mit einem Link dorthin gemailt. Art 'Interne Notiz' für eine interne Notiz, 'E-Mail des Kunden', um eine Mail des Kunden abzulegen. Die Mail geht aus dem Support-Postfach raus, die Antwort des Kunden landet also wieder beim Support. Mit diesem Tool beantwortet der Support Tickets.",
      body: {
        label: "Nachricht",
        description: "Antwort, Notiz oder der Text der Kundenmail.",
        placeholder: "Antwort schreiben…",
      },
      kind: {
        label: "Art",
        description:
          "Eine Antwort geht per Mail an den Kunden. Eine interne Notiz bleibt beim Support. 'E-Mail des Kunden' legt eine Mail ab, die er geschickt hat.",
      },
      status: {
        label: "Status danach",
        description:
          "Leer lassen: Eine Antwort setzt 'Wartet auf Kunden', eine abgelegte Kundenmail öffnet das Ticket wieder, eine Notiz lässt den Status unverändert.",
      },
      response: {
        mailed:
          "Antwort in {{ticketRef}} gespeichert und an den Kunden gemailt.",
        noAddress:
          "Antwort in {{ticketRef}} gespeichert. Der Kunde hat keine E-Mail-Adresse hinterlassen und sieht sie nur im Ticket.",
        mailFailed:
          "Deine Antwort steht in {{ticketRef}}, aber die E-Mail an den Kunden konnte nicht gesendet werden. Prüfe das Fehlerprotokoll und sende die Antwort erneut.",
        note: "Interne Notiz in {{ticketRef}} gespeichert.",
        userEmail: "Mail des Kunden in {{ticketRef}} abgelegt.",
      },
      success: {
        title: "Im Ticket gespeichert",
        description: "Die Nachricht steht im Ticket.",
      },
    },
  },

  staffNotifications: {
    title: "Benachrichtigungen an den Support",
    queued: "In der Warteschlange",
    claimed: "Wird übermittelt",
    accepted: "Vom Mailserver angenommen",
    deferred: "Erneuter Versuch geplant",
    unknown: "SMTP-Annahme unklar · Prüfung ausstehend",
    failed: "Von SMTP abgelehnt",
    skipped: "Benachrichtigung übersprungen",
    legacy: "Kein früherer Benachrichtigungseintrag",
    downstreamFailure: "Nachgelagerte Zustellung fehlgeschlagen",
    downstreamDelay: "Nachgelagerte Zustellung verzögert",
  },
  widget: {
    customerAccount: "Kundenkonto",
    noPlan: "Kein aktiver Tarif",
    noEarlierTickets: "Keine früheren Tickets",
    exportConversation: "Kundenverlauf herunterladen",
    attachedChat: "Angehängter Chat (vom Nutzer freigegeben)",
    attachedChatFiles: "Anhänge",
    customerSupportActivity: "Supportanfragen",
    unassigned: "Niemand",
    assigneeMe: "{{name}} (ich)",
    loading: "Ticket wird geladen…",
    you: "Du",
    supportBy: "Support · {{name}}",
    noteBy: "Interne Notiz · {{name}}",
    waitingForYou: "Wartet auf deine Antwort",
    waitingHint:
      "Der Support hat geantwortet. Besteht das Problem noch, antworte unten, um das Ticket wieder zu öffnen.",
    markSolved: "Problem gelöst",
    autoResolveHint:
      "Sind alle verknüpften Aufgaben erledigt, kann das Ticket nach {{days}} Tagen ohne Antwort geschlossen werden.",
    backToList: "Alle Tickets",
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
    mailFailed: "Mail an den Kunden fehlgeschlagen",
    sentByMail: "Per Mail gesendet von {{mailbox}}",
    receivedByMail: "Per Mail eingegangen bei {{mailbox}}",
    composer: {
      reply: {
        placeholder: "Dem Kunden antworten…",
        send: "Antwort senden",
        hint: "Geht an {{email}} und ins Ticket.",
        noEmail: "Keine E-Mail hinterlegt: Der Kunde sieht das nur im Ticket.",
      },
      note: {
        placeholder: "Notiz für das Support-Team…",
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
      greeting: "Hallo {{name}},",
      cta: "Support-Antwort ansehen",
      credited:
        "Prämie für dein Feedback zu {{ticketRef}}: +{{amount}} Credits, auf dein Konto gebucht.",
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
