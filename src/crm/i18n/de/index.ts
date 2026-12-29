import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "CRM",
  tags: {
    crm: "CRM",
    pipeline: "Pipeline",
    opportunity: "Verkaufschance",
    activity: "Aktivität",
    stage: "Phase",
    report: "Auswertung",
  },
  enums: {
    opportunityStatus: {
      open: "Offen",
      won: "Gewonnen",
      lost: "Verloren",
    },
    activityKind: {
      call: "Anruf",
      email: "E-Mail",
      meeting: "Termin",
      todo: "Aufgabe",
    },
    activityDue: {
      overdue: "Überfällig",
      today: "Heute fällig",
      week: "Diese Woche fällig",
    },
  },
  stages: {
    new: "Neu",
    qualified: "Qualifiziert",
    proposal: "Angebot gesendet",
    negotiation: "Verhandlung",
    won: "Gewonnen",
  },
  errors: {
    validation: {
      title: "Bitte Eingaben prüfen",
      description: "Einige Werte fehlen oder liegen außerhalb des Bereichs.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um mit der Pipeline zu arbeiten.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Deine Rolle in dieser Firma erlaubt das nicht.",
    },
    notFound: {
      title: "Verkaufschance nicht gefunden",
      description:
        "Die Verkaufschance existiert nicht oder gehört zu einer anderen Firma.",
    },
    conflict: {
      title: "Gerade nicht möglich",
      description:
        "Der Datensatz wurde inzwischen geändert. Lade ihn neu und versuch es noch einmal.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Die Änderung konnte nicht gespeichert werden. Versuch es noch einmal.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Da ist etwas schiefgelaufen. Versuch es noch einmal.",
    },
    network: {
      title: "Keine Verbindung",
      description: "Prüfe deine Internetverbindung und versuch es noch einmal.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere oder verwirf zuerst deine Änderungen.",
    },
    noCompany: "Lege zuerst eine Firma an oder tritt einer bei.",
    stageNotFound:
      "Die Phase existiert nicht oder gehört zu einer anderen Firma.",
    activityNotFound:
      "Die Aktivität existiert nicht oder gehört zu einer anderen Firma.",
    stageInUse:
      "In dieser Phase gibt es noch offene Verkaufschancen. Verschiebe sie zuerst in eine andere Phase.",
    lastStage: "Die Pipeline braucht mindestens eine aktive Phase.",
    reorderMismatch: "Führe jede aktive Phase genau einmal auf.",
    stageNameRequired: "Gib der Phase einen Namen.",
    invalidReference:
      "Phase, Verantwortlicher oder Kontakt gehört nicht zu dieser Firma.",
    lostReasonRequired: "Gib an, warum die Verkaufschance verloren ging.",
    notOpen:
      "Abgeschlossene Verkaufschancen lassen sich nicht verschieben. Öffne sie zuerst wieder.",
    alreadyOpen: "Die Verkaufschance ist bereits offen.",
    alreadyWon: "Die Verkaufschance ist bereits gewonnen.",
    alreadyLost: "Die Verkaufschance ist bereits als verloren markiert.",
    quoteExists: "Für diese Verkaufschance gibt es bereits ein Angebot.",
    quoteNeedsCustomer:
      "Für ein Angebot brauchst du einen Kunden. Trage zuerst den Firmennamen, einen Ansprechpartner oder eine E-Mail-Adresse ein.",
    alreadyDone: "Diese Aktivität ist bereits erledigt.",
    invalidPeriod: "Das Startdatum darf nicht nach dem Enddatum liegen.",
  },
  fields: {
    companyId: {
      label: "Firma",
      description: "Die Firma, deren Pipeline du bearbeitest.",
      placeholder: "Firma wählen",
    },
    search: {
      label: "Suche",
      description: "Verkaufschance, Kunde oder Betrag",
      placeholder: "Verkaufschance, Kunde oder Betrag",
    },
    activitySearch: {
      description:
        "Aktivitäten nach Betreff, Verkaufschance oder Notiz suchen.",
      placeholder: "Aktivität, Verkaufschance oder Notiz",
    },
    stageId: {
      first: "Erste Phase",
      label: "Phase",
      description: "Phase in der Pipeline.",
      placeholder: "Phase wählen",
    },
    status: {
      label: "Status",
      description: "Offen, gewonnen oder verloren.",
      placeholder: "Alle Status",
    },
    mine: {
      label: "Nur meine",
      description: "Zeigt nur, was dir zugewiesen ist.",
    },
    ownerUserId: {
      self: "Ich selbst",
      unassigned: "Niemand",
      label: "Vertriebler",
      description:
        "Wer diese Verkaufschance betreut. Muss Mitglied der Firma sein.",
      placeholder: "Vertriebler wählen",
    },
    page: {
      label: "Seite",
      description: "Seitennummer.",
    },
    pageSize: {
      label: "Pro Seite",
      description: "Zeilen pro Seite.",
    },
    opportunityId: {
      label: "Verkaufschance",
      description: "Die Verkaufschance.",
      placeholder: "Verkaufschance wählen",
    },
    title: {
      label: "Verkaufschance",
      description: 'Was du verkaufen willst, z. B. "20 Bürostühle".',
      placeholder: "20 Bürostühle für Muster GmbH",
    },
    partnerId: {
      label: "Kunde",
      description:
        "Bestehender Kontakt. Für einen neuen Interessenten leer lassen.",
      placeholder: "Kontakt wählen",
    },
    contactName: {
      label: "Ansprechpartner",
      description: "Mit wem du sprichst.",
      placeholder: "Anna Schmidt",
    },
    companyName: {
      label: "Kundenfirma",
      description: "Firmenname des Interessenten.",
      placeholder: "Muster GmbH",
    },
    email: {
      label: "E-Mail",
      description: "E-Mail des Ansprechpartners.",
      placeholder: "anna@example.com",
    },
    phone: {
      label: "Telefon",
      description: "Telefonnummer des Ansprechpartners.",
      placeholder: "+49 30 1234567",
    },
    expectedRevenue: {
      label: "Erwarteter Umsatz",
      description: "Nettobetrag, den du voraussichtlich in Rechnung stellst.",
      placeholder: "4800",
    },
    currency: {
      label: "Währung",
      description: "Währung des erwarteten Umsatzes.",
      placeholder: "Unternehmenswährung",
    },
    probability: {
      label: "Wahrscheinlichkeit (%)",
      description:
        "Abschlusswahrscheinlichkeit von 0 bis 100. Leer übernimmt den Wert der Phase.",
      placeholder: "25",
    },
    expectedCloseDate: {
      label: "Erwarteter Abschluss",
      description: "Wann du mit der Entscheidung rechnest.",
      placeholder: "Datum wählen",
    },
    source: {
      label: "Quelle",
      description: "Woher der Lead kam, z. B. Messe oder Website.",
      placeholder: "Website",
    },
    tags: {
      label: "Schlagwörter",
      description: "Kurze Etiketten zum Sortieren und Finden.",
      placeholder: "Schlagwort hinzufügen",
    },
    description: {
      label: "Notizen",
      description: "Interne Notizen zur Verkaufschance.",
      placeholder: "Lieferung muss vor März erfolgen.",
    },
    lostReason: {
      label: "Verlustgrund",
      description: "Warum der Kunde abgesagt hat.",
      placeholder: "Preis zu hoch",
    },
    name: {
      label: "Name der Phase",
      description: "Erscheint als Spalte in der Pipeline.",
      placeholder: "Demo vereinbart",
    },
    stageProbability: {
      label: "Wahrscheinlichkeit (%)",
      description:
        "Wahrscheinlichkeit, die Verkaufschancen beim Eintritt in diese Phase erhalten.",
      placeholder: "40",
    },
    isWonStage: {
      label: "Gewonnen-Phase",
      description:
        "Eine Verkaufschance, die hierher verschoben wird, gilt als gewonnen.",
    },
    isFolded: {
      label: "Eingeklappt",
      description: "Spalte im Kanban eingeklappt anzeigen.",
    },
    stageIds: {
      label: "Reihenfolge der Phasen",
      description: "Alle IDs der aktiven Phasen in der neuen Reihenfolge.",
    },
    activityId: {
      label: "Aktivität",
      description: "Die Aktivität.",
      placeholder: "Aktivität wählen",
    },
    kind: {
      label: "Art",
      description: "Anruf, E-Mail, Termin oder Aufgabe.",
      placeholder: "Art wählen",
    },
    summary: {
      label: "Betreff",
      description: "Was zu tun ist.",
      placeholder: "Wegen des Angebots anrufen",
    },
    note: {
      label: "Notiz",
      description: "Details für die Person, die es erledigt.",
      placeholder: "Nach dem Liefertermin fragen.",
    },
    dueDate: {
      label: "Fällig am",
      description: "Bis wann es erledigt sein muss.",
      placeholder: "Datum wählen",
    },
    assignedUserId: {
      self: "Mir zuweisen",
      unassigned: "Nicht zugewiesen",
      label: "Zuständig",
      description:
        "Wer übernimmt die Aufgabe? Lässt du das Feld leer, übernimmst du sie selbst.",
      placeholder: "Mitglied wählen",
    },
    due: {
      label: "Fälligkeit",
      description: "Überfällig, heute fällig oder diese Woche fällig.",
      placeholder: "Beliebiges Datum",
    },
    includeDone: {
      label: "Erledigte einbeziehen",
      description: "Auch abgeschlossene Aktivitäten anzeigen.",
    },
    from: {
      label: "Von",
      description:
        "Erster Tag des Zeitraums für gewonnene und verlorene Verkaufschancen.",
      placeholder: "Datum wählen",
    },
    to: {
      label: "Bis",
      description:
        "Letzter Tag des Zeitraums für gewonnene und verlorene Verkaufschancen.",
      placeholder: "Datum wählen",
    },
  },
  response: {
    platform: "Website-Kunden",
    id: "ID",
    canWrite: "Darf bearbeiten",
    total: "Gesamt",
    title: "Verkaufschance",
    customer: "Kunde",
    stageName: "Phase",
    status: "Status",
    expectedRevenue: "Erwarteter Umsatz",
    weightedRevenue: "Gewichteter Umsatz",
    currency: "Währung",
    probability: "Wahrscheinlichkeit (%)",
    expectedCloseDate: "Erwarteter Abschluss",
    ownerName: "Vertriebler",
    nextActivityDate: "Nächste Aktivität",
    nextActivityOverdue: "Überfällig",
    estimateId: "Angebot",
    revenueTotals: "Erwarteter Umsatz",
    weightedTotals: "Gewichteter Umsatz",
    stageCounts: "Verkaufschancen pro Phase",
    stages: "Phasen",
    stage: "Phase",
    name: "Name",
    sequence: "Reihenfolge",
    isWonStage: "Gewonnen-Phase",
    isFolded: "Eingeklappt",
    openCount: "Offene Verkaufschancen",
    opportunity: "Verkaufschance",
    activity: "Aktivität",
    activities: "Aktivitäten",
    kind: "Art",
    summary: "Betreff",
    note: "Notiz",
    dueDate: "Fällig am",
    assignedName: "Zuständig",
    doneAt: "Erledigt am",
    opportunityTitle: "Verkaufschance",
    contactName: "Ansprechpartner",
    companyName: "Kundenfirma",
    email: "E-Mail",
    phone: "Telefon",
    source: "Quelle",
    tags: "Schlagwörter",
    description: "Notizen",
    lostReason: "Verlustgrund",
    wonAt: "Gewonnen am",
    lostAt: "Verloren am",
    createdAt: "Angelegt",
    estimateNumber: "Angebotsnummer",
    estimateStatus: "Angebotsstatus",
    estimateTotal: "Angebotssumme",
    partnerCreated: "Kontakt angelegt",
    count: "Anzahl",
    wonCount: "Gewonnen",
    lostCount: "Verloren",
    winRate: "Abschlussquote (%)",
    avgDaysToWin: "Ø Tage bis zum Abschluss",
    wonRevenue: "Gewonnener Umsatz",
    byStage: "Offene Pipeline nach Phase",
    byOwner: "Nach Vertriebler",
    periodFrom: "Von",
    periodTo: "Bis",
  },
  stageList: {
    title: "Phasen der Pipeline",
    titleShort: "Phasen",
    description:
      "Die Spalten deiner Pipeline mit Reihenfolge und Abschlusswahrscheinlichkeit.",
    success: {
      title: "Phasen geladen",
      description: "Die Phasen deiner Pipeline sind aktuell.",
    },
    widget: {
      empty: "Noch keine Phasen.",
      add: "Phase hinzufügen",
      reorder: "Reihenfolge ändern",
      edit: "Bearbeiten",
      archive: "Archivieren",
      wonBadge: "Gewonnen-Phase",
      foldedBadge: "Eingeklappt",
      openCount: "{{count}} offen",
      moveUp: "Nach oben",
      moveDown: "Nach unten",
    },
  },
  stageCreate: {
    title: "Phase hinzufügen",
    titleShort: "Phase hinzufügen",
    description: "Füge deiner Pipeline eine Spalte hinzu.",
    success: {
      title: "Phase hinzugefügt",
      description: "Die Phase erscheint jetzt in deiner Pipeline.",
    },
  },
  stageUpdate: {
    title: "Phase bearbeiten",
    titleShort: "Phase bearbeiten",
    description: "Phase umbenennen oder ihre Wahrscheinlichkeit ändern.",
    success: {
      title: "Phase gespeichert",
      description: "Deine Änderungen sind gespeichert.",
    },
  },
  stageReorder: {
    title: "Phasen sortieren",
    titleShort: "Sortieren",
    description:
      "Lege fest, in welcher Reihenfolge die Spalten der Pipeline erscheinen.",
    success: {
      title: "Reihenfolge gespeichert",
      description: "Die Pipeline zeigt die Phasen in der neuen Reihenfolge.",
    },
  },
  stageArchive: {
    title: "Phase archivieren",
    titleShort: "Archivieren",
    description:
      "Entfernt eine Phase aus der Pipeline. Geht nur, wenn keine offene Verkaufschance darin liegt.",
    success: {
      title: "Phase archiviert",
      description: "Die Phase erscheint nicht mehr in der Pipeline.",
    },
    widget: {
      consequence:
        "Die Spalte verschwindet aus der Pipeline. Gewonnene und verlorene Verkaufschancen behalten ihren Verlauf.",
    },
  },
  opportunityCreate: {
    title: "Neue Verkaufschance",
    titleShort: "Neu",
    description: "Nimm eine Verkaufschance in deine Pipeline auf.",
    success: {
      title: "Verkaufschance angelegt",
      description: "Sie erscheint jetzt in deiner Pipeline.",
    },
  },
  opportunityList: {
    title: "Pipeline",
    titleShort: "Pipeline",
    description:
      "Deine offenen Verkaufschancen nach Phase, jeweils mit erwartetem und gewichtetem Umsatz und der nächsten Aktivität.",
    success: {
      title: "Pipeline geladen",
      description: "Deine Pipeline ist aktuell.",
    },
    widget: {
      presetMine: "Meine Pipeline",
      presetWon: "Gewonnen",
      presetLost: "Verloren",
      empty: "Noch keine Verkaufschancen.",
      emptyHint: "Lege deine erste Verkaufschance an.",
      noCompany:
        "Lege eine Firma an oder tritt einer bei, um das CRM zu nutzen.",
      expected: "Erwartet",
      weighted: "Gewichtet",
      noActivity: "Keine Aktivität geplant",
      kanban: "Kanban",
      list: "Liste",
    },
  },
  opportunityGet: {
    title: "Verkaufschance",
    titleShort: "Verkaufschance",
    description:
      "Eine Verkaufschance mit Phase, Kunde, Umsatz, Aktivitäten und Angebot.",
    success: {
      title: "Verkaufschance geladen",
      description: "Die Verkaufschance ist aktuell.",
    },
    widget: {
      nextQuote:
        "Schick dem Kunden ein Angebot. Kontakt und Titel sind schon eingetragen.",
      nextSend: "Das Angebot ist noch nicht beim Kunden.",
      nextAnswer: "Das Angebot liegt beim Kunden. Hat er zugesagt?",
      select: "Öffnen",
      edit: "Bearbeiten",
      markWon: "Als gewonnen markieren",
      markLost: "Als verloren markieren",
      reopen: "Wieder öffnen",
      createQuote: "Neues Angebot",
      openQuote: "Angebot öffnen",
      scheduleActivity: "Aktivität planen",
      markDone: "Erledigt",
      deal: "Verkaufschance",
      customer: "Kunde",
      quote: "Angebot",
      activities: "Aktivitäten",
      noActivities: "Noch nichts geplant. Plane den nächsten Schritt.",
      noValue: "Nicht angegeben",
      overdue: "Überfällig",
      moveFailed: "Die Phase ließ sich nicht ändern.",
    },
  },
  opportunityUpdate: {
    title: "Verkaufschance bearbeiten",
    titleShort: "Bearbeiten",
    description: "Verkaufschance, Kunde oder Umsatz ändern.",
    success: {
      title: "Verkaufschance gespeichert",
      description: "Deine Änderungen sind gespeichert.",
    },
  },
  opportunityMove: {
    title: "In Phase verschieben",
    titleShort: "Verschieben",
    description:
      "Verschiebe die Verkaufschance in eine andere Phase. Die Wahrscheinlichkeit der neuen Phase gilt, bis du einen eigenen Wert eingibst.",
    success: {
      title: "Phase geändert",
      description: "Die Verkaufschance liegt jetzt in der neuen Phase.",
    },
  },
  opportunityWon: {
    title: "Als gewonnen markieren",
    titleShort: "Gewonnen",
    description: "Die Verkaufschance als gewonnen abschließen.",
    success: {
      title: "Verkaufschance gewonnen",
      description: "Die Verkaufschance ist als gewonnen markiert.",
    },
    widget: {
      consequence:
        "Die Verkaufschance wandert mit 100 % Wahrscheinlichkeit in die Gewonnen-Phase.",
    },
  },
  opportunityLost: {
    title: "Als verloren markieren",
    titleShort: "Verloren",
    description:
      "Die Verkaufschance als verloren abschließen und den Grund festhalten.",
    success: {
      title: "Als verloren markiert",
      description: "Die Verkaufschance ist als verloren abgeschlossen.",
    },
    widget: {
      consequence:
        "Die Verkaufschance verschwindet aus der Liste der offenen Chancen. Du kannst sie später wieder öffnen.",
    },
  },
  opportunityReopen: {
    title: "Wieder öffnen",
    titleShort: "Wieder öffnen",
    description:
      "Holt eine gewonnene oder verlorene Verkaufschance zurück in die offene Pipeline.",
    success: {
      title: "Wieder geöffnet",
      description: "Die Verkaufschance ist wieder offen.",
    },
    widget: {
      consequence:
        "Die Verkaufschance ist in ihrer Phase wieder offen. Eine gewonnene kehrt in die letzte Phase vor Gewonnen zurück.",
    },
  },
  opportunityQuote: {
    title: "Neues Angebot",
    titleShort: "Angebot",
    description:
      "Erstellt einen Angebotsentwurf zu dieser Verkaufschance. Fehlt ein verknüpfter Kontakt, wird er aus den Kundendaten angelegt.",
    success: {
      title: "Angebot erstellt",
      description: "Ein Angebotsentwurf ist mit der Verkaufschance verknüpft.",
    },
    widget: {
      consequence:
        "Erstellt einen Angebotsentwurf für den Kunden. Öffne das Angebot, um Positionen hinzuzufügen und es zu verschicken.",
    },
  },
  activityCreate: {
    title: "Aktivität planen",
    titleShort: "Planen",
    description: "Plane den nächsten Schritt zu einer Verkaufschance.",
    success: {
      title: "Aktivität geplant",
      description:
        "Die Aktivität erscheint bei der Verkaufschance und in deinen Aktivitäten.",
    },
  },
  activityList: {
    title: "Aktivitäten",
    titleShort: "Aktivitäten",
    description:
      "Anrufe, E-Mails, Termine und Aufgaben aus deiner gesamten Pipeline.",
    success: {
      title: "Aktivitäten geladen",
      description: "Deine Aktivitäten sind aktuell.",
    },
    widget: {
      presetOverdue: "Meine überfälligen",
      presetToday: "Heute",
      presetWeek: "Diese Woche",
      empty: "Keine passenden Aktivitäten.",
      markDone: "Erledigt",
    },
  },
  activityDone: {
    title: "Aktivität erledigen",
    titleShort: "Erledigt",
    description: "Halte fest, dass die Aktivität stattgefunden hat.",
    success: {
      title: "Aktivität erledigt",
      description: "Sie steht jetzt im Verlauf der Verkaufschance.",
    },
  },
  activityUpdate: {
    title: "Aktivität bearbeiten",
    titleShort: "Bearbeiten",
    description: "Art, Betreff, Fälligkeit oder Zuständigkeit ändern.",
    success: {
      title: "Aktivität gespeichert",
      description: "Deine Änderungen sind gespeichert.",
    },
  },
  pipelineReport: {
    figures: "Kennzahlen zur Pipeline",
    period: "Berichtszeitraum",
    allSalespeople: "Alle Vertriebsmitarbeiter",
    title: "Pipeline-Auswertung",
    titleShort: "Auswertung",
    description:
      "Offene Pipeline nach Phase, gewonnene und verlorene Verkaufschancen im Zeitraum, Abschlussquote und Tage bis zum Abschluss, je Vertriebler.",
    success: {
      title: "Auswertung geladen",
      description: "Die Zahlen stammen aus deinen Verkaufschancen.",
    },
    widget: {
      platformTitle: "Website-Kunden",
      platformHint:
        "Aus echten Zahlungen gezählt: jedes Konto, das im Zeitraum einen Bezahlvorgang gestartet, erstmals bezahlt oder abgebrochen hat.",
      platformStarted: "Gestartete Bezahlvorgänge",
      platformNewCustomers: "Neue zahlende Kunden",
      platformOpen: "Zahlung ausstehend",
      platformAbandoned: "Abgebrochene Bezahlvorgänge",
      platformRevenue: "Website-Umsatz",
      openPipeline: "Offene Pipeline",
      closed: "Im Zeitraum abgeschlossen",
      noOwner: "Nicht zugewiesen",
      empty: "Noch keine Verkaufschancen.",
      days: "{{days}} Tage",
    },
  },
  widget: {
    sectionMore: "Weitere Angaben",
    back: "Zurück",
    cancel: "Abbrechen",
    save: "Speichern",
    create: "Anlegen",
    confirm: "Bestätigen",
    openOpportunity: "Verkaufschance öffnen",
    openPipeline: "Pipeline öffnen",
    noValue: "Nicht angegeben",
  },
};
