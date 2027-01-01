import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    collectionSummary: "Gutschriften in dieser Liste",
  },
  category: "Gutschriften von Lieferanten",
  tags: {
    vendorCredit: "Lieferantengutschriften",
    ap: "Verbindlichkeiten",
  },
  enums: {
    status: {
      draft: "Entwurf",
      posted: "Bestätigt",
      voided: "Storniert",
    },
    allocationKind: {
      bill: "Von einer Rechnung abgezogen",
      refund: "Rückzahlung",
    },
  },
  errors: {
    validation: {
      title: "Gutschrift prüfen",
      description:
        "Einige Angaben fehlen oder liegen außerhalb des zulässigen Bereichs.",
    },
    network: {
      title: "Keine Verbindung",
      description: "Prüfe deine Verbindung und versuch es noch einmal.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um Lieferantengutschriften zu bearbeiten.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Deine Rolle in diesem Unternehmen erlaubt diese Aktion nicht.",
    },
    notFound: {
      title: "Gutschrift nicht gefunden",
      description:
        "Die Gutschrift existiert nicht oder gehört zu einem anderen Unternehmen.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Die Gutschrift konnte nicht gespeichert werden. Versuch es noch einmal.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas ist schiefgelaufen. Versuch es noch einmal.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere oder verwirf zuerst deine Änderungen.",
    },
    conflict: {
      title: "In diesem Status nicht möglich",
      description:
        "Die Gutschrift wurde inzwischen geändert. Lade sie neu und versuch es noch einmal.",
    },
    notDraft: "Nur Gutschriften im Entwurf lassen sich bearbeiten.",
    notPosted: "Buche zuerst die Gutschrift.",
    noLines: "Füge mindestens eine Position mit einem Betrag über 0 hinzu.",
    supplierRequired: "Wähle einen Lieferanten oder gib seinen Namen ein.",
    vendorNotFound: "Dieser Lieferant gehört nicht zum Unternehmen.",
    billNotCreditable:
      "Gutschriften sind nur zu freigegebenen oder bezahlten Eingangsrechnungen dieses Unternehmens möglich.",
    billLineMismatch:
      "Diese Position steht nicht auf der gutgeschriebenen Rechnung.",
    billLimit:
      "Damit würde mehr gutgeschrieben, als die Rechnung insgesamt beträgt.",
    lineLimit:
      "Damit würde mehr gutgeschrieben, als auf der Rechnungsposition noch offen ist (Menge oder Betrag).",
    unitPriceTooHigh:
      "Der gutgeschriebene Einzelpreis darf nicht höher sein als auf der Rechnung.",
    invalidLine:
      "Jede Position braucht eine Beschreibung, eine Menge über 0, einen Preis ab 0 und einen Steuersatz zwischen 0 und 100 %.",
    accountRequired:
      "Positionen ohne Rechnungsbezug brauchen ein Aufwands-, Bestands- oder Wareneingangskonto.",
    invalidAccount:
      "Verwende ein aktives Aufwands-, Bestands-, Rechnungsabgrenzungs-, Anlage- oder Wareneingangskonto dieses Unternehmens.",
    invalidProduct:
      "Dieses Produkt steht nicht im Katalog dieses Unternehmens.",
    lineNotFound: "Diese Position steht nicht auf der Gutschrift.",
    originalPosting:
      "Die Buchung der gutgeschriebenen Rechnung konnte nicht gelesen werden. Prüfe den Buchungssatz der Rechnung.",
    missingRate:
      "Für diese Währung fehlt am Ausstellungsdatum der Wechselkurs. Trage zuerst den Kurs ein.",
    posting:
      "Die Gutschrift konnte nicht gebucht werden. Prüfe, ob die Buchungsperiode offen ist und die Konten existieren.",
    billNotOpen: "Auf dieser Rechnung ist nichts mehr offen.",
    vendorMismatch: "Die Rechnung gehört zu einem anderen Lieferanten.",
    currencyMismatch: "Die Rechnung ist in einer anderen Währung.",
    amountTooHigh:
      "Der Betrag ist höher als der offene Rest der Gutschrift oder der Rechnung.",
    amountInvalid:
      "Gib einen Betrag über 0 mit höchstens 2 Nachkommastellen ein.",
    refundAccount:
      "Wähle ein aktives Bank- oder Kassenkonto dieses Unternehmens.",
    liveAllocations:
      "Hebe zuerst die Verrechnungen und Erstattungen dieser Gutschrift auf.",
    alreadyReversed: "Diese Verrechnung wurde bereits aufgehoben.",
    voidClosedPeriod:
      "Die Gutschrift wurde in einer abgeschlossenen Periode gebucht und lässt sich nicht mehr stornieren. Buche die Korrektur jetzt als neue Lieferantenrechnung oder Gutschrift in der aktuellen Periode.",
    noPeriod: "Für dieses Datum gibt es keine offene Buchungsperiode.",
    alreadyVoided: "Diese Gutschrift ist bereits storniert.",
  },
  fields: {
    companyId: {
      label: "Unternehmen",
      description: "Das Unternehmen, das die Gutschrift erhalten hat.",
      placeholder: "Unternehmen wählen",
    },
    creditNoteId: {
      label: "Gutschrift",
      description: "Die Gutschrift des Lieferanten.",
      placeholder: "Gutschrift wählen",
    },
    originalBillId: {
      label: "Gutgeschriebene Rechnung",
      description:
        "Wähle die Rechnung, für die du die Gutschrift bekommen hast.",
      placeholder: "Rechnung wählen",
    },
    vendorId: {
      label: "Lieferant",
      description: "Der Lieferant, der die Gutschrift ausgestellt hat.",
      placeholder: "Lieferant wählen",
    },
    supplierName: {
      label: "Lieferantenname",
      description: "Wie auf der Gutschrift angegeben.",
      placeholder: "Lieferant GmbH",
    },
    supplierVatNumber: {
      label: "Umsatzsteuer-Identifikationsnummer des Lieferanten",
      description:
        "Die Umsatzsteuer-Identifikationsnummer des Lieferanten, falls angegeben.",
      placeholder: "",
    },
    creditNoteNumber: {
      label: "Gutschriftsnummer",
      description:
        "Die Nummer, die dein Lieferant auf die Gutschrift geschrieben hat.",
      placeholder: "GS-2026-014",
    },
    issueDate: {
      label: "Ausstellungsdatum",
      description: "Übernimm das Datum von der Gutschrift.",
    },
    currency: {
      label: "Währung",
      description: "Die Währung der Gutschrift.",
      placeholder: "EUR",
    },
    reason: {
      label: "Grund",
      description:
        "Warum du die Gutschrift bekommst, zum Beispiel wegen einer Rücksendung, einer Preisminderung oder eines Bonus.",
      placeholder: "2 Stühle beschädigt zurückgeschickt",
    },
    lines: {
      label: "Positionen",
      description:
        "Was gutgeschrieben wird. Mit Rechnung leer lassen, um alles noch Offene darauf gutzuschreiben.",
    },
    originalBillLineId: {
      label: "Rechnungsposition",
      description: "Die Rechnungsposition, die diese Position gutschreibt.",
    },
    description: {
      label: "Beschreibung",
      description: "Was gutgeschrieben wird.",
      placeholder: "Bonus Q4",
    },
    accountId: {
      label: "Konto",
      description:
        "Das Konto für die Gutschrift. Leer bei einer Rechnungsposition: das Konto aus der Rechnungsbuchung.",
      placeholder: "Konto wählen",
    },
    productId: {
      label: "Artikel",
      description: "Der Artikel, falls vorhanden.",
    },
    quantity: {
      label: "Menge",
      description: "Wie viele Einheiten gutgeschrieben werden.",
    },
    unitPrice: {
      label: "Einzelpreis (netto)",
      description:
        "Nettopreis pro Einheit. Leer bei einer Rechnungsposition: der Rechnungspreis.",
    },
    taxRate: {
      label: "Umsatzsteuersatz",
      description: "Für 19 % gib 19 ein.",
    },
    lineId: {
      label: "Position",
      description: "Die Position der Gutschrift, die entfernt wird.",
    },
    billId: {
      label: "Rechnung",
      description:
        "Eine offene Rechnung desselben Lieferanten in derselben Währung.",
      placeholder: "Rechnung wählen",
    },
    amount: {
      label: "Betrag",
      description: "Betrag in der Währung der Gutschrift.",
    },
    accountNodeId: {
      label: "Wo hast du die Erstattung erhalten?",
      description:
        "Wähle dein Bankkonto oder die Kasse. Lässt du das Feld leer, wird das Hauptbankkonto verwendet.",
      placeholder: "Konto auswählen",
    },
    refundDate: {
      label: "Erstattungsdatum",
      description: "Wann das Geld eingegangen ist.",
    },
    allocationId: {
      label: "Verrechnung",
      description: "Die Verrechnung oder Erstattung, die aufgehoben wird.",
    },
    search: {
      label: "Suche",
      description: "Gutschriftsnummer, Lieferant oder Grund.",
      placeholder: "Gutschriften durchsuchen",
    },
    status: {
      label: "Status",
      description: "Nach Status filtern.",
      placeholder: "Alle Status",
    },
    openOnly: {
      label: "Nicht voll verrechnet",
      description: "Nur gebuchte Gutschriften mit offenem Restbetrag.",
    },
    page: {
      label: "Seite",
      description: "Seitennummer.",
    },
    pageSize: {
      label: "Pro Seite",
      description: "Gutschriften pro Seite.",
    },
  },
  response: {
    id: "ID",
    creditNoteNumber: "Nummer",
    supplierName: "Lieferant",
    supplierVatNumber: "Umsatzsteuer-Identifikationsnummer",
    issueDate: "Datum",
    currency: "Währung",
    status: "Status",
    subtotal: "Netto",
    taxAmount: "Umsatzsteuer",
    total: "Gesamt",
    remaining: "Guthaben beim Lieferanten",
    allocated: "Von Rechnungen abgezogen",
    reason: "Grund",
    originalBillOpen: "Auf dieser Rechnung noch zu zahlen",
    openAfterPosting: "Danach noch zu zahlen",
    originalBillNumber: "Gutgeschriebene Rechnung",
    journalEntryNumber: "Buchung",
    canWrite: "Bearbeitbar",
    count: "Gutschriften",
    postedAt: "Gebucht",
    voidedAt: "Storniert",
    allocationKind: "Art",
    billNumber: "Rechnung",
    amount: "Betrag",
    allocatedAt: "Datum",
    reversedAt: "Aufgehoben",
    billOpenAmount: "Rechnung noch offen",
  },
  create: {
    title: "Neue Lieferantengutschrift",
    titleShort: "Neue Gutschrift",
    description: "Erfasse, welchen Betrag dir dein Lieferant gutschreibt.",
    success: {
      title: "Gutschrift als Entwurf gespeichert",
      description: "Prüfe den Betrag und bestätige dann die Gutschrift.",
    },
    widget: {
      fromBill: "Zu einer Rechnung",
      free: "Zusätzliche Positionen",
      billLines: "Rechnungspositionen",
      creditQuantity: "Erstattete Menge",
      quantityLimit:
        "Trag höchstens {{quantity}} ein. So viel steht auf der Rechnung.",
      left: "Offen",
      addLine: "Position hinzufügen",
      removeLine: "Entfernen",
      needsAmount: "Trag zuerst den Betrag ein.",
      submit: "Entwurf speichern",
      openNote: "Gutschrift öffnen",
      back: "Zurück",
      emptyLinesHint:
        "Trage ein, wie viele Einheiten der Lieferant gutschreibt.",
      amountQuestion: "Wie viel schreibt der Lieferant gut?",
      more: "Währung und Umsatzsteuer-Identifikationsnummer",
      otherRate: "Anderer Satz",
    },
  },
  update: {
    title: "Gutschrift bearbeiten",
    titleShort: "Bearbeiten",
    description:
      "Nummer, Datum, Umsatzsteuer-Identifikationsnummer oder Grund eines Entwurfs ändern.",
    success: {
      title: "Gutschrift aktualisiert",
      description: "Der Entwurf wurde gespeichert.",
    },
    widget: {
      submit: "Speichern",
    },
  },
  lineAdd: {
    title: "Position zur Gutschrift hinzufügen",
    titleShort: "Position hinzufügen",
    description:
      "Einer Lieferantengutschrift im Entwurf eine Position hinzufügen.",
    success: {
      title: "Position hinzugefügt",
      description: "Die Summen wurden aktualisiert.",
    },
    widget: {
      submit: "Position hinzufügen",
    },
  },
  lineRemove: {
    title: "Position der Gutschrift entfernen",
    titleShort: "Position entfernen",
    description:
      "Eine Position aus einer Lieferantengutschrift im Entwurf entfernen.",
    success: {
      title: "Position entfernt",
      description: "Die Summen wurden aktualisiert.",
    },
    widget: {
      consequence: "Die Position wird aus dem Entwurf gelöscht.",
      submit: "Position entfernen",
    },
  },
  post: {
    title: "Gutschrift bestätigen",
    titleShort: "Gutschrift bestätigen",
    description:
      "Buche die Gutschrift, damit deine Kosten und die abziehbare Umsatzsteuer stimmen.",
    success: {
      title: "Gutschrift bestätigt",
      description:
        "Die Gutschrift ist erfasst. Öffne sie, um zu sehen, was noch übrig ist.",
    },
    widget: {
      consequence:
        "Beim Buchen wird die Gutschrift vom offenen Betrag der zugehörigen Rechnung abgezogen. Bleibt Guthaben übrig, kannst du eine Rückzahlung erfassen oder es für eine andere offene Rechnung verwenden.",
      paidConsequence:
        "Diese Rechnung ist bezahlt. Bestätige die Gutschrift. Sobald das Geld da ist, kannst du die Rückzahlung erfassen.",
      stockHint:
        "Eine Gutschrift ändert den Lagerbestand nicht. Erfasse zurückgeschickte Ware als Lagerbewegung.",
      submit: "Gutschrift bestätigen",
    },
  },
  allocate: {
    title: "Guthaben mit Rechnung verrechnen",
    titleShort: "Mit Rechnung verrechnen",
    description:
      "Das restliche Guthaben mit einer offenen Rechnung desselben Lieferanten verrechnen.",
    success: {
      title: "Guthaben mit der Rechnung verrechnet",
      description: "Der offene Betrag der Rechnung ist gesunken.",
    },
    widget: {
      consequence:
        "Der offene Betrag der Rechnung sinkt um diese Summe. Ist nichts mehr offen, gilt sie als bezahlt.",
      submit: "Verrechnen",
    },
  },
  refund: {
    title: "Rückzahlung des Lieferanten erfassen",
    titleShort: "Erstattung",
    description: "Der Lieferant hat dir das restliche Guthaben ausgezahlt.",
    success: {
      title: "Rückzahlung erfasst",
      description: "Die Rückzahlung ist auf dem gewählten Konto erfasst.",
    },
    widget: {
      reference: "Verwendungszweck vom Kontoauszug (freiwillig)",
      amountLimit: "Gib höchstens {{amount}} ein.",
      account: "Wo ist das Geld angekommen?",
      chooseAccount: "Bankkonto oder Kasse wählen",
      consequence:
        "Die Rückzahlung verringert dein Guthaben beim Lieferanten um denselben Betrag.",
      submit: "Rückzahlung speichern",
    },
  },
  void: {
    title: "Gutschrift stornieren",
    titleShort: "Stornieren",
    description:
      "Gutschrift stornieren. Eine gebuchte Gutschrift erhält eine Stornobuchung.",
    success: {
      title: "Gutschrift storniert",
      description: "Die Buchung wurde storniert.",
    },
    widget: {
      consequence:
        "Die Gutschrift zählt nicht mehr und ihre Buchung wird zurückgenommen. Mach vorher die Verrechnungen mit Rechnungen und Erstattungen rückgängig.",
      submit: "Stornieren",
    },
  },
  allocationReverse: {
    title: "Verwendung rückgängig machen",
    titleShort: "Aufheben",
    description:
      "Verrechnung mit einer Rechnung oder eine Erstattung rückgängig machen, damit das Guthaben wieder frei ist.",
    success: {
      title: "Verwendung rückgängig gemacht",
      description: "Das Guthaben steht wieder zur Verfügung.",
    },
    widget: {
      consequence:
        "War die Gutschrift mit einer Rechnung verrechnet, ist diese wieder offen. War es eine Erstattung, wird die Buchung auf dem Bankkonto zurückgenommen.",
      submit: "Aufheben",
    },
  },
  get: {
    title: "Lieferantengutschrift",
    titleShort: "Gutschrift",
    description:
      "Eine Lieferantengutschrift mit Positionen, Verrechnungen und Buchungen.",
    success: {
      title: "Gutschrift geladen",
      description: "Die Gutschrift wurde geladen.",
    },
    widget: {
      select: "Öffnen",
      back: "Zurück",
      post: "Gutschrift bestätigen",
      edit: "Bearbeiten",
      addLine: "Position hinzufügen",
      removeLine: "Entfernen",
      void: "Stornieren",
      reverse: "Aufheben",
      supplierAction: "Was machst du mit der Gutschrift?",
      billSettled:
        "Diese Rechnung ist bezahlt. Wenn das Geld wieder auf deinem Konto ist, erfasse hier die Erstattung.",
      moneyReturned: "Rückzahlung erfassen",
      creditApplied: "Für eine andere Rechnung verwenden",
      openBill: "Rechnung öffnen",
      viewCost: "Kosten der Rechnung ansehen",
      openJournal: "Buchung öffnen",
      supplier: "Lieferant",
      document: "Gutschrift",
      tabLines: "Positionen",
      tabAllocations: "Verwendet für",
      noLines: "Noch keine Positionen.",
      noAllocations: "Noch nicht verrechnet.",
      colDescription: "Beschreibung",
      colQuantity: "Menge",
      colPrice: "Einzelpreis",
      colTax: "Umsatzsteuer",
      colTotal: "Gesamt",
      actualCost: "Tatsächliche Kosten der Rechnung",
      returned:
        "Du hast {{amount}} zurückbekommen. Noch als Guthaben verfügbar: {{remaining}}.",
      accountFromBill: "Kostenart wie auf der Rechnung",
      noValue: "-",
      stockHint: "Eine Gutschrift ändert den Lagerbestand nicht.",
    },
  },
  list: {
    title: "Lieferantengutschriften",
    titleShort: "Gutschriften",
    description:
      "Gutschriften von Lieferanten: was verrechnet ist und was noch offen ist.",
    success: {
      title: "Gutschriften geladen",
      description: "Die Liste wurde geladen.",
    },
    widget: {
      create: "Neue Gutschrift",
      empty: "Noch keine Lieferantengutschriften.",
      presetOpen: "Nicht voll verrechnet",
      presetDrafts: "Entwürfe",
      noMatch: "Keine Gutschriften mit diesem Status.",
    },
  },
  bill: {
    credited: "Gutgeschrieben",
    creditNotes: "Gutschriften",
    createCreditNote: "Gutschrift erstellen",
  },
};
