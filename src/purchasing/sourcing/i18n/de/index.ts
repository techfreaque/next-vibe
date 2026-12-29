import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    requisitionStatus: {
      submitted: "Wartet auf Freigabe",
      approved: "Freigegeben",
      rejected: "Abgelehnt",
      sourcing: "Angebote angefragt",
      ordered: "Bestellt",
      cancelled: "Storniert",
    },
    requisitionDecision: {
      approve: "Freigeben",
      reject: "Ablehnen",
      cancel: "Anfrage zurückziehen",
    },
    convertTarget: {
      order: "Bestellung",
      rfq: "Angebotsanfrage",
    },
    rfqStatus: {
      open: "Offen",
      awarded: "Vergeben",
      cancelled: "Storniert",
    },
    rfqVendorStatus: {
      invited: "Angefragt",
      quoted: "Angebot liegt vor",
      declined: "Abgesagt",
    },
    vendorRating: {
      good: "Gut",
      watch: "Beobachten",
      atRisk: "Kritisch",
      noData: "Zu wenig Daten",
    },
  },
  tags: {
    purchasing: "Einkauf",
    requisitions: "Bestellanforderungen",
    rfqs: "Angebote",
    performance: "Lieferantenbewertung",
  },
  requisitions: {
    list: {
      title: "Bestellanforderungen",
      titleShort: "Anforderungen",
      description:
        "Was das Team kaufen möchte, wer es freigibt und was daraus wurde.",
      success: "Bestellanforderungen geladen",
      toOrder: "Freigegeben, noch zu bestellen",
      new: "Neue Anforderung",
      empty: "Keine Bestellanforderungen",
      emptyMessage:
        "Sobald jemand etwas kaufen möchte, erscheint die Anforderung hier.",
      open: "Öffnen",
    },
    create: {
      title: "Neue Bestellanforderung",
      titleShort: "Neue Anforderung",
      description:
        "Sag, was du brauchst und wofür. Ein Inhaber oder Admin gibt die Anforderung frei, bevor bestellt wird.",
      success: "Anforderung gesendet",
      submit: "Zur Freigabe senden",
      next: "Jetzt entscheidet ein Inhaber oder Admin.",
      what: "Was du brauchst",
      addLine: "Position hinzufügen",
      removeLine: "Position entfernen",
    },
    detail: {
      title: "Bestellanforderung",
      titleShort: "Anforderung",
      description:
        "Bei einem Lieferanten bestellen oder zuerst mehrere nach Preisen fragen.",
      success: "Bestellanforderung geladen",
      toOrder: "Bestellung anlegen",
      toRfq: "Angebote einholen",
      openOrder: "Bestellung öffnen",
      openRfq: "Angebotsanfrage öffnen",
      waiting:
        "Wartet auf einen Inhaber oder Admin. Eigene Anforderungen kannst du nicht selbst freigeben.",
    },
    decide: {
      title: "Über Anforderung entscheiden",
      titleShort: "Entscheidung",
      description:
        "Gib die Anforderung frei oder lehne sie ab. Eine Ablehnung braucht eine Begründung, die der Anforderer lesen kann.",
      success: "Entscheidung gespeichert",
      submit: "Entscheidung speichern",
    },
    convert: {
      title: "In Bestellung umwandeln",
      titleShort: "Nächster Schritt",
      description:
        "Jetzt bei einem Lieferanten bestellen oder zuerst Preise bei mehreren anfragen.",
      success: "Angelegt",
      submit: "Anlegen",
      orderNext:
        "Die Bestellung ist ein Entwurf. Prüfe sie und schicke sie an den Lieferanten.",
      rfqNext:
        "Lade Lieferanten ein und trage ihre Preise ein, sobald sie antworten.",
    },
  },
  rfqs: {
    list: {
      title: "Angebotsanfragen",
      titleShort: "Angebotsanfragen",
      description:
        "Preise bei mehreren Lieferanten anfragen, Angebote vergleichen und beim besten bestellen.",
      success: "Angebotsanfragen geladen",
      new: "Neue Angebotsanfrage",
      empty: "Keine Angebotsanfragen",
      emptyMessage:
        "Lege eine an oder beginne mit einer freigegebenen Bestellanforderung.",
      open: "Öffnen",
    },
    create: {
      title: "Neue Angebotsanfrage",
      titleShort: "Neue Angebotsanfrage",
      description:
        "Schreib auf, wofür du Preise brauchst. Danach lädst du Lieferanten ein und trägst jede Antwort ein.",
      success: "Angebotsanfrage angelegt",
      submit: "Angebotsanfrage anlegen",
      next: "Als Nächstes Lieferanten einladen.",
      what: "Wofür brauchst du Preise?",
      addLine: "Position hinzufügen",
      removeLine: "Position entfernen",
    },
    detail: {
      title: "Angebotsanfrage",
      titleShort: "Angebotsanfrage",
      description:
        "Eingeladene Lieferanten, ihre Antworten und die Preise pro Position.",
      success: "Angebotsanfrage geladen",
      invite: "Lieferant einladen",
      compare: "Vergleich anzeigen",
      compareAndAward: "Vergleichen und vergeben",
      enterQuote: "Angebot erfassen",
      updateQuote: "Angebot aktualisieren",
      noVendors:
        "Noch kein Lieferant eingeladen. Lade mindestens zwei ein, damit du Preise vergleichen kannst.",
    },
    invite: {
      title: "Lieferant einladen",
      titleShort: "Lieferant",
      description:
        "Nimmt einen Lieferanten in die Angebotsanfrage auf. Die Positionsliste schickst du ihm wie gewohnt.",
      success: "Lieferant eingeladen",
      submit: "Einladen",
    },
    quote: {
      title: "Angebot erfassen",
      titleShort: "Antwort des Lieferanten",
      description:
        "Trage die Preise aus dem Angebot des Lieferanten ein. Speicherst du noch einmal, ersetzt das die vorherige Antwort.",
      success: "Angebot gespeichert",
      submit: "Angebot speichern",
    },
    compare: {
      title: "Angebotsvergleich",
      titleShort: "Vergleich",
      description:
        "Vollständige, noch gültige Angebote, gereiht nach Preis, Lieferzeit und bisheriger Lieferantenleistung.",
      success: "Vergleich geladen",
      recalculate: "Neu berechnen",
      award: "Zuschlag erteilen",
      awardTo: "Zuschlag an",
      expired: "abgelaufen",
      partial: "{{count}} Positionen mit Preis",
      noneComplete:
        "Noch kein Angebot enthält Preise für alle Positionen. Deshalb gibt es noch keine Reihenfolge.",
      empty: "Noch keine Antworten",
      emptyMessage:
        "Trage zuerst die Angebote der Lieferanten in der Angebotsanfrage ein.",
      changeWeights: "Festlegen, was am meisten zählt",
    },
    award: {
      title: "Zuschlag erteilen",
      titleShort: "Zuschlag",
      description:
        "Legt einen Bestellentwurf zu den angebotenen Preisen an und schließt die Angebotsanfrage.",
      success: "Zuschlag erteilt",
      submit: "Zuschlag erteilen und bestellen",
      next: "{{count}} Preise in die Preisliste des Lieferanten übernommen.",
    },
  },
  performance: {
    title: "Lieferantenbewertung",
    titleShort: "Lieferantenbewertung",
    description:
      "Wie zuverlässig jeder Lieferant pünktlich und vollständig liefert, korrekt abrechnet und auf Angebotsanfragen antwortet.",
    success: "Lieferantenbewertung geladen",
    show: "Anzeigen",
    editRules: "Bewertungsregeln",
    empty: "Keine Lieferantenaktivität",
    emptyMessage:
      "Bewertungen erscheinen, sobald in diesem Zeitraum Bestellungen versendet, geliefert oder abgerechnet wurden.",
    rulesSummary:
      "Pünktlich {{onTime}}, vollständig {{fill}}, Rechnungen {{bill}}, Angebote {{response}}",
    thresholds: "Kritisch unter {{atRisk}}, beobachten unter {{watch}}",
    filter: "Filter",
  },
  rules: {
    title: "Regeln für die Lieferantenbewertung",
    titleShort: "Regeln",
    description:
      "Die Gewichtung legt fest, wie stark jede Kennzahl zählt. Entscheidend ist nur das Verhältnis.",
    success: "Bewertungsregeln gespeichert",
    submit: "Regeln speichern",
    supplierSection: "Lieferantenbewertung",
    quoteSection: "Angebotsvergleich",
  },
  fields: {
    companyId: "Unternehmen",
    status: "Status",
    mine: "Nur meine Anforderungen",
    requisitions: "Bestellanforderungen",
    requisitionNumber: "Anforderung",
    title: "Titel",
    titlePlaceholder: "z. B. Laptops für das neue Support-Team",
    requestedBy: "Angefordert von",
    neededBy: "Benötigt bis",
    estimatedTotal: "Geschätzte Summe",
    result: "Ergebnis",
    justification: "Begründung",
    justificationHint: "Damit der Freigebende schnell entscheiden kann.",
    datePlaceholder: "JJJJ-MM-TT",
    suggestedVendor: "Bevorzugter Lieferant",
    suggestedVendorHint:
      "Optional. Wird übernommen, wenn aus der Anforderung eine Bestellung wird.",
    currency: "Währung",
    currencyHint: "Leer bedeutet Firmenwährung.",
    lines: "Positionen",
    item: "Position",
    quantity: "Menge",
    unit: "Einheit",
    estimatedUnitPrice: "Geschätzter Stückpreis",
    product: "Produkt",
    decidedBy: "Entschieden von",
    decision: "Entscheidung",
    decisionNote: "Begründung",
    decisionNoteHint: "Pflicht bei Ablehnung.",
    target: "Nächster Schritt",
    targetHint:
      "Eine Bestellung bei einem Lieferanten oder eine Angebotsanfrage an mehrere.",
    vendor: "Lieferant",
    vendorConvertHint:
      "Pflicht für eine Bestellung. Bei einer Angebotsanfrage wird dieser Lieferant eingeladen.",
    responseDue: "Antwortfrist",
    responseDueHint: "Letzter Tag, an dem Lieferanten antworten sollen.",
    documentNumber: "Nummer",
    rfqs: "Angebotsanfragen",
    rfqNumber: "Angebotsanfrage",
    answers: "Antworten",
    awardedVendor: "Zuschlag an",
    rfqNotes: "Hinweise für Lieferanten",
    rfqNotesHint:
      "Lieferadresse, Spezifikationen, alles, was den Preis beeinflusst.",
    vendors: "Lieferanten",
    vendorsHint:
      "IDs der Lieferanten, die sofort eingeladen werden. Einladen geht auch später.",
    invited: "Eingeladen",
    inviteHint: "Nur aktive Lieferanten dieses Unternehmens.",
    quoteVendorHint:
      "Ein nicht eingeladener Lieferant wird automatisch hinzugefügt.",
    declined: "Lieferant hat abgesagt",
    declinedHint: "Anhaken, wenn der Lieferant kein Angebot abgibt.",
    validUntil: "Gültig bis",
    leadTimeDays: "Lieferzeit in Tagen",
    leadTimeHint: "Tage von der Bestellung bis zur Lieferung.",
    prices: "Stückpreise",
    pricesHint:
      "Ein Preis pro Position. Hat der Lieferant für eine Position keinen Preis genannt, lass sie leer.",
    quoteNotes: "Notizen",
    quoteTotal: "Summe",
    quotedLines: "Positionen mit Preis",
    revision: "Version",
    priceWeight: "Preis",
    leadTimeWeight: "Lieferzeit",
    performanceWeight: "Bisherige Leistung",
    weightHint: "Leer bedeutet: Bewertungsregeln des Unternehmens.",
    weights: "Gewichtung",
    rankings: "Rangfolge",
    bestPerLine: "Bester Preis pro Position",
    recommended: "Empfohlen",
    score: "Punkte",
    unitPrice: "Stückpreis",
    amount: "Betrag",
    awardVendorHint: "Der Lieferant, dessen Angebot den Zuschlag bekommt.",
    savePrices: "Preise in die Preisliste übernehmen",
    savePricesHint:
      "Angebotene Preise für Katalogprodukte werden zu den Preisen dieses Lieferanten.",
    awardNote: "Notiz",
    awardNoteHint:
      "Warum dieser Lieferant den Zuschlag bekommt. Wird in der Angebotsanfrage gespeichert.",
    pricesSaved: "Preise gespeichert",
    from: "Von",
    fromHint: "Leer bedeutet: die letzten zwölf Monate.",
    to: "Bis",
    vendorFilterHint: "Leer zeigt alle Lieferanten mit Aktivität.",
    series: "Nach Monat",
    rules: "Bewertungsregeln",
    period: "Zeitraum",
    thresholds: "Bewertungsgrenzen",
    rating: "Bewertung",
    onTimeRate: "Pünktlich",
    fillRate: "Vollständig",
    billAccuracyRate: "Rechnungen korrekt",
    responseRate: "Angebote beantwortet",
    avgLeadTimeDays: "Ø Lieferzeit in Tagen",
    orders: "Bestellungen / Lieferungen",
    month: "Monat",
    deliveries: "Lieferungen",
    onTimeWeight: "Gewicht Liefertreue",
    fillRateWeight: "Gewicht vollständige Lieferung",
    billAccuracyWeight: "Gewicht korrekte Rechnungen",
    responseWeight: "Gewicht Angebotsantworten",
    atRiskBelow: "Kritisch unter Punktzahl",
    watchBelow: "Beobachten unter Punktzahl",
    quotePriceWeight: "Gewicht Preis",
    quoteLeadTimeWeight: "Gewicht Lieferzeit",
    quotePerformanceWeight: "Gewicht bisherige Leistung",
    fromProducts: "Aus deinen Produkten",
  },
  errors: {
    validation: {
      title: "Eingaben prüfen",
      description: "Einige Felder fehlen oder sind ungültig.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Der Server ist nicht erreichbar. Bitte erneut versuchen.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um weiterzumachen.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Dafür fehlt dir in dieser Firma die nötige Rolle.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Diese Anforderung gibt es nicht oder sie gehört zu einem anderen Unternehmen.",
    },
    server: {
      title: "Etwas ist schiefgelaufen",
      description:
        "Die Änderung wurde nicht gespeichert. Bitte erneut versuchen.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas Unerwartetes ist passiert. Bitte erneut versuchen.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Du hast Änderungen, die noch nicht gespeichert sind.",
    },
    conflict: {
      title: "Gerade nicht möglich",
      description:
        "Der Datensatz hat sich geändert oder hat den falschen Status. Neu laden und erneut versuchen.",
    },
    noLines: "Füge mindestens eine Position hinzu.",
    vendorInvalid:
      "Dieser Lieferant gehört nicht zum Unternehmen oder ist inaktiv.",
    productInvalid: "Eines der Produkte gehört nicht zum Unternehmen.",
    approverOnly: "Das darf nur ein Inhaber oder Admin.",
    selfApproval:
      "Eigene Anforderungen kannst du weder freigeben noch ablehnen. Bitte einen anderen Inhaber oder Admin.",
    notWaiting: "Über diese Anforderung wurde bereits entschieden.",
    reasonRequired:
      "Nenne einen Grund, damit der Anforderer weiß, was er ändern soll.",
    requisitionClosed: "Diese Anforderung ist bereits abgeschlossen.",
    notApproved: "Bestellt werden können nur freigegebene Anforderungen.",
    vendorRequired: "Wähle einen Lieferanten für die Bestellung.",
    priceMissing:
      "Kein Preis für {{item}}. Trage zuerst einen Schätzpreis oder einen Lieferantenpreis ein.",
    amountOutOfRange: "Ein Positionsbetrag ist zu hoch.",
    rfqClosed: "Diese Angebotsanfrage ist abgeschlossen.",
    lineInvalid:
      "Ein Preis bezieht sich auf eine Position, die nicht in dieser Angebotsanfrage steht.",
    noPrices:
      "Trage mindestens einen Preis ein oder markiere das Angebot als abgesagt.",
    quoteIncomplete:
      "Den Zuschlag kann nur ein Lieferant bekommen, der alle Positionen bepreist hat.",
    rangeInvalid: "Das Startdatum liegt nach dem Enddatum.",
    weightsZero: "In jeder Gruppe muss mindestens ein Gewicht über 0 liegen.",
    thresholdOrder:
      "Die Grenze für Kritisch darf nicht über der Grenze für Beobachten liegen.",
  },
};
