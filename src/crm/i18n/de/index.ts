import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    lostCount: "Verlorene Aufträge",
    wonCount: "Gewonnene Aufträge",
  },
  category: "Interessenten",
  inquiry: {
    home: "Interessenten",
    newInquiry: "Anfrage eintragen",
    saveInquiry: "Anfrage speichern",
    inquirySaved: "Anfrage gespeichert",
    inquiryNext: "Öffne die Anfrage, um den nächsten Anruf zu planen.",
    scheduleCall: "Anruf planen",
    tomorrow: "Morgen",
    recordCall: "Anruf festhalten",
    callNote: "Was habt ihr besprochen?",
    callNoteExample: "Zum Beispiel: Möchte den Preis für 20 Stühle wissen.",
    nextCall: "Nächster Anruf",
    nextCallHint: "Lass das Feld frei, wenn kein weiterer Anruf nötig ist.",
    callSaved: "Anruf festgehalten",
    callDate: "Nächster Anruf am {{date}}.",
    noNextCall: "Es ist kein weiterer Anruf geplant.",
    todayCalls: "Heute anrufen",
    allInquiries: "Alle Anfragen",
    allActivities: "Alle Aufgaben",
    filters: "Auswertung eingrenzen",
    possibleSalesHint: "Summe der geschätzten Beträge aller offenen Anfragen.",
    likelySalesHint:
      "Jeder Betrag zählt nur entsprechend seiner Chance auf eine Zusage.",
    openInquiries: "Offene Anfragen",
  },
  tags: {
    crm: "Interessenten",
    pipeline: "Anfragen",
    opportunity: "Anfrage",
    activity: "Aufgabe",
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
    qualified: "Bedarf geklärt",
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
      description: "Melde dich an, um deine Anfragen zu sehen.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Deine Rolle in dieser Firma erlaubt das nicht.",
    },
    notFound: {
      title: "Anfrage nicht gefunden",
      description:
        "Die Anfrage existiert nicht oder gehört zu einer anderen Firma.",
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
      "Die Aufgabe existiert nicht oder gehört zu einer anderen Firma.",
    stageInUse:
      "In dieser Phase gibt es noch offene Anfragen. Verschiebe sie zuerst in eine andere Phase.",
    lastStage: "Du brauchst mindestens eine aktive Phase für deine Anfragen.",
    reorderMismatch: "Führe jede aktive Phase genau einmal auf.",
    stageNameRequired: "Gib der Phase einen Namen.",
    invalidReference:
      "Phase, Verantwortlicher oder Kontakt gehört nicht zu dieser Firma.",
    lostReasonRequired: "Gib an, warum die Anfrage verloren ging.",
    notOpen:
      "Abgeschlossene Anfragen lassen sich nicht verschieben. Öffne sie zuerst wieder.",
    alreadyOpen: "Die Anfrage ist bereits offen.",
    alreadyWon: "Die Anfrage ist bereits gewonnen.",
    alreadyLost: "Die Anfrage ist bereits als verloren markiert.",
    quoteExists: "Für diese Anfrage gibt es bereits ein Angebot.",
    quoteNeedsCustomer:
      "Für ein Angebot brauchst du einen Kunden. Trage zuerst den Firmennamen, einen Kontaktperson oder eine E-Mail-Adresse ein.",
    alreadyDone: "Diese Aufgabe ist bereits erledigt.",
    invalidPeriod: "Das Startdatum darf nicht nach dem Enddatum liegen.",
  },
  fields: {
    companyId: {
      label: "Firma",
      description: "Deine Firma, bei der die Anfrage eingegangen ist.",
      placeholder: "Firma wählen",
    },
    search: {
      label: "Suche",
      description: "Anfrage, Name oder Betrag",
      placeholder: "Anfrage, Name oder Betrag",
    },
    activitySearch: {
      description: "Aufgaben nach Betreff, Anfrage oder Notiz suchen.",
      placeholder: "Aufgabe, Anfrage oder Notiz",
    },
    stageId: {
      first: "Erste Phase",
      label: "Phase",
      description: "Phase in der Übersicht.",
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
      label: "Zuständig",
      description: "Wer diese Anfrage betreut. Muss Mitglied der Firma sein.",
      placeholder: "Zuständige Person wählen",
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
      label: "Anfrage",
      description: "Die Anfrage.",
      placeholder: "Anfrage wählen",
    },
    title: {
      label: "Worum geht es?",
      description: 'Was die Person angefragt hat, z. B. "20 Bürostühle".',
      placeholder: "20 Bürostühle für Muster GmbH",
    },
    partnerId: {
      label: "Kunde",
      description:
        "Bestehender Kontakt. Für einen neuen Interessenten leer lassen.",
      placeholder: "Kontakt wählen",
    },
    contactName: {
      label: "Kontaktperson",
      description: "Mit wem du sprichst.",
      placeholder: "Anna Schmidt",
    },
    companyName: {
      label: "Firma der Kontaktperson",
      description: "Firmenname des Interessenten.",
      placeholder: "Muster GmbH",
    },
    email: {
      label: "E-Mail",
      description: "E-Mail-Adresse der Kontaktperson.",
      placeholder: "anna@example.com",
    },
    phone: {
      label: "Telefon",
      description: "Unter dieser Nummer erreichst du die Person.",
      placeholder: "+49 30 1234567",
    },
    expectedRevenue: {
      description:
        "Preis ohne Umsatzsteuer, falls du ihn schon ungefähr kennst.",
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
      description: "Woher die Anfrage kam, z. B. Messe oder Webseite.",
      placeholder: "Webseite",
    },
    tags: {
      label: "Schlagwörter",
      description: "Kurze Etiketten zum Sortieren und Finden.",
      placeholder: "Schlagwort hinzufügen",
    },
    description: {
      label: "Notizen",
      description: "Interne Notizen zur Anfrage.",
      placeholder: "Lieferung muss vor März erfolgen.",
    },
    lostReason: {
      label: "Verlustgrund",
      description: "Warum der Kunde abgesagt hat.",
      placeholder: "Preis zu hoch",
    },
    name: {
      label: "Name der Phase",
      description: "Erscheint als Spalte in der Übersicht.",
      placeholder: "Demo vereinbart",
    },
    stageProbability: {
      label: "Wahrscheinlichkeit (%)",
      description:
        "Wahrscheinlichkeit, die Anfragen beim Eintritt in diese Phase erhalten.",
      placeholder: "40",
    },
    isWonStage: {
      label: "Gewonnen-Phase",
      description:
        "Eine Anfrage, die hierher verschoben wird, gilt als gewonnen.",
    },
    isFolded: {
      label: "Eingeklappt",
      description: "Spalte in der Spaltenansicht eingeklappt anzeigen.",
    },
    stageIds: {
      label: "Reihenfolge der Phasen",
      description: "Lege die Reihenfolge der aktiven Phasen fest.",
    },
    activityId: {
      label: "Aufgabe",
      description: "Die Aufgabe.",
      placeholder: "Aufgabe wählen",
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
      description: "Auch abgeschlossene Aufgaben anzeigen.",
    },
    from: {
      label: "Von",
      description:
        "Erster Tag des Zeitraums für gewonnene und verlorene Anfragen.",
      placeholder: "Datum wählen",
    },
    to: {
      label: "Bis",
      description:
        "Letzter Tag des Zeitraums für gewonnene und verlorene Anfragen.",
      placeholder: "Datum wählen",
    },
  },
  response: {
    platform: "Webseite-Kunden",
    id: "ID",
    canWrite: "Darf bearbeiten",
    total: "Gesamt",
    title: "Anfrage",
    customer: "Kunde",
    stageName: "Phase",
    status: "Status",
    expectedRevenue: "Geschätzter Auftragswert",
    weightedRevenue: "Prognose (Auftragswert × Abschlusschance)",
    currency: "Währung",
    probability: "Wahrscheinlichkeit (%)",
    expectedCloseDate: "Erwarteter Abschluss",
    ownerName: "Zuständig",
    nextActivityDate: "Nächste Aufgabe",
    nextActivityOverdue: "Überfällig",
    estimateId: "Angebot",
    revenueTotals: "Summe der geschätzten Auftragswerte",
    weightedTotals: "Prognose nach Abschlusschance",
    stageCounts: "Anfragen pro Phase",
    stageTotals: "Geschätzte Auftragswerte pro Phase",
    stages: "Phasen",
    stage: "Phase",
    name: "Name",
    sequence: "Reihenfolge",
    isWonStage: "Gewonnen-Phase",
    isFolded: "Eingeklappt",
    openCount: "Offene Anfragen",
    opportunity: "Anfrage",
    activity: "Aufgabe",
    activities: "Aufgaben",
    kind: "Art",
    summary: "Betreff",
    note: "Notiz",
    dueDate: "Fällig am",
    assignedName: "Zuständig",
    doneAt: "Erledigt am",
    opportunityTitle: "Anfrage",
    contactName: "Kontaktperson",
    companyName: "Firma der Kontaktperson",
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
    wonRevenue: "Wert der zugesagten Aufträge",
    byStage: "Offene Anfragen nach Phase",
    byOwner: "Aufträge je Verkäufer",
    periodFrom: "Von",
    periodTo: "Bis",
  },
  stageList: {
    title: "Phasen der Anfragen",
    titleShort: "Phasen",
    description:
      "Die Spalten deiner Anfragen mit Reihenfolge und Abschlusswahrscheinlichkeit.",
    success: {
      title: "Phasen geladen",
      description: "Die Phasen deiner Anfragen sind aktuell.",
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
    description: "Füge eine Phase für deine Anfragen hinzu.",
    success: {
      title: "Phase hinzugefügt",
      description: "Die Phase erscheint jetzt in deiner Übersicht.",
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
      "Lege fest, in welcher Reihenfolge die Spalten der Anfragen erscheinen.",
    success: {
      title: "Reihenfolge gespeichert",
      description: "Du siehst die Phasen jetzt in der neuen Reihenfolge.",
    },
  },
  stageArchive: {
    title: "Phase archivieren",
    titleShort: "Archivieren",
    description:
      "Entfernt eine Phase aus der Übersicht. Geht nur, wenn keine offene Anfrage darin liegt.",
    success: {
      title: "Phase archiviert",
      description: "Die Phase erscheint nicht mehr in der Übersicht.",
    },
    widget: {
      consequence:
        "Die Spalte verschwindet aus der Übersicht. Gewonnene und verlorene Anfragen behalten ihren Verlauf.",
    },
  },
  opportunityCreate: {
    title: "Anfrage eintragen",
    titleShort: "Neu",
    description: "Trage ein, wer gefragt hat und worum es geht.",
    success: {
      title: "Anfrage angelegt",
      description: "Sie erscheint jetzt in deiner Übersicht.",
    },
  },
  opportunityList: {
    title: "Anfragen",
    titleShort: "Anfragen",
    description:
      "Sieh deine Anfragen, mögliche Einnahmen und den nächsten Schritt.",
    success: {
      title: "Anfragen geladen",
      description: "Deine Anfragen sind aktuell.",
    },
    widget: {
      presetMine: "Meine Anfragen",
      presetWon: "Gewonnen",
      presetLost: "Verloren",
      empty: "Noch keine Anfragen.",
      emptyHint: "Lege deine erste Anfrage an.",
      noCompany:
        "Lege eine Firma an oder tritt einer bei, um das Interessenten zu nutzen.",
      noActivity: "Nichts geplant",
      kanban: "Spalten",
      list: "Liste",
    },
  },
  opportunityGet: {
    title: "Anfrage",
    titleShort: "Anfrage",
    description:
      "Kontakt, möglicher Auftragswert, Aufgaben und Angebot zur Anfrage.",
    success: {
      title: "Anfrage geladen",
      description: "Die Anfrage ist aktuell.",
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
      scheduleActivity: "Aufgabe planen",
      markDone: "Erledigt",
      deal: "Anfrage",
      customer: "Kunde",
      quote: "Angebot",
      activities: "Aufgaben",
      noActivities: "Noch nichts geplant. Plane den nächsten Schritt.",
      noValue: "Nicht angegeben",
      overdue: "Überfällig",
      moveFailed: "Die Phase ließ sich nicht ändern.",
    },
  },
  opportunityUpdate: {
    title: "Anfrage bearbeiten",
    titleShort: "Bearbeiten",
    description: "Ändere den Kontakt, den Betrag oder die Angaben zur Anfrage.",
    success: {
      title: "Anfrage gespeichert",
      description: "Deine Änderungen sind gespeichert.",
    },
  },
  opportunityMove: {
    title: "In Phase verschieben",
    titleShort: "Verschieben",
    description:
      "Verschiebe die Anfrage in eine andere Phase. Die Wahrscheinlichkeit der neuen Phase gilt, bis du einen eigenen Wert eingibst.",
    success: {
      title: "Phase geändert",
      description: "Die Anfrage liegt jetzt in der neuen Phase.",
    },
  },
  opportunityWon: {
    title: "Als gewonnen markieren",
    titleShort: "Gewonnen",
    description: "Die Anfrage als gewonnen abschließen.",
    success: {
      title: "Anfrage gewonnen",
      description: "Die Anfrage ist als gewonnen markiert.",
    },
    widget: {
      consequence:
        "Die Anfrage wandert mit 100 % Wahrscheinlichkeit in die Gewonnen-Phase.",
    },
  },
  opportunityLost: {
    title: "Als verloren markieren",
    titleShort: "Verloren",
    description:
      "Die Anfrage als verloren abschließen und den Grund festhalten.",
    success: {
      title: "Als verloren markiert",
      description: "Die Anfrage ist als verloren abgeschlossen.",
    },
    widget: {
      consequence:
        "Die Anfrage verschwindet aus der Liste der offenen Chancen. Du kannst sie später wieder öffnen.",
    },
  },
  opportunityReopen: {
    title: "Wieder öffnen",
    titleShort: "Wieder öffnen",
    description:
      "Holt eine gewonnene oder verlorene Anfrage zurück in die Liste offener Anfragen.",
    success: {
      title: "Wieder geöffnet",
      description: "Die Anfrage ist wieder offen.",
    },
    widget: {
      consequence:
        "Die Anfrage ist in ihrer Phase wieder offen. Eine gewonnene Anfrage kehrt in ihre vorige Phase zurück.",
    },
  },
  opportunityQuote: {
    title: "Neues Angebot",
    titleShort: "Angebot",
    description:
      "Erstellt einen Angebotsentwurf zu dieser Anfrage. Fehlt ein verknüpfter Kontakt, wird er aus den Kundendaten angelegt.",
    success: {
      title: "Angebot erstellt",
      description: "Ein Angebotsentwurf ist mit der Anfrage verknüpft.",
    },
    widget: {
      consequence:
        "Erstellt einen Angebotsentwurf für den Kunden. Öffne das Angebot, um Positionen hinzuzufügen und es zu verschicken.",
    },
  },
  activityCreate: {
    title: "Aufgabe planen",
    titleShort: "Planen",
    description: "Plane den nächsten Schritt zu einer Anfrage.",
    success: {
      title: "Aufgabe geplant",
      description:
        "Die Aufgabe erscheint bei der Anfrage und in deinen Aufgaben.",
    },
  },
  activityList: {
    title: "Aufgaben",
    titleShort: "Aufgaben",
    description: "Anrufe, E-Mails, Termine und Aufgaben zu deinen Anfragen.",
    success: {
      title: "Aufgaben geladen",
      description: "Deine Aufgaben sind aktuell.",
    },
    widget: {
      presetOverdue: "Meine überfälligen",
      presetToday: "Heute",
      presetWeek: "Diese Woche",
      empty: "Keine passenden Aufgaben.",
      markDone: "Erledigt",
    },
  },
  activityDone: {
    title: "Aufgabe erledigen",
    titleShort: "Erledigt",
    description: "Halte fest, dass die Aufgabe stattgefunden hat.",
    success: {
      title: "Aufgabe erledigt",
      description: "Sie steht jetzt im Verlauf der Anfrage.",
    },
  },
  activityUpdate: {
    title: "Aufgabe bearbeiten",
    titleShort: "Bearbeiten",
    description: "Art, Betreff, Fälligkeit oder Zuständigkeit ändern.",
    success: {
      title: "Aufgabe gespeichert",
      description: "Deine Änderungen sind gespeichert.",
    },
  },
  pipelineReport: {
    figures: "Zahlen zu deinen Anfragen",
    period: "Berichtszeitraum",
    allSalespeople: "Alle Zuständigen",
    title: "Übersicht",
    titleShort: "Auswertung",
    description:
      "Sieh, wen du anrufen solltest und wie viel dir offene Anfragen einbringen könnten.",
    success: {
      title: "Auswertung geladen",
      description: "Die Zahlen stammen aus deinen Anfragen.",
    },
    widget: {
      platformTitle: "Webseite-Kunden",
      platformHint:
        "Aus echten Zahlungen gezählt: jedes Konto, das im Zeitraum einen Bezahlvorgang gestartet, erstmals bezahlt oder abgebrochen hat.",
      platformStarted: "Gestartete Bezahlvorgänge",
      platformNewCustomers: "Neue zahlende Kunden",
      platformOpen: "Zahlung ausstehend",
      platformAbandoned: "Abgebrochene Bezahlvorgänge",
      platformRevenue: "Webseite-Umsatz",
      openPipeline: "Offene Anfragen",
      closed: "Im Zeitraum abgeschlossen",
      noOwner: "Nicht zugewiesen",
      empty: "Noch keine Anfragen.",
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
    openOpportunity: "Anfrage ansehen",
    openPipeline: "Anfragen öffnen",
    noValue: "Nicht angegeben",
  },
};
