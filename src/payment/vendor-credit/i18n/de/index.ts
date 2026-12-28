import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Gutschriften von Lieferanten",
  tags: {
    vendorCredit: "Lieferantengutschriften",
    ap: "Verbindlichkeiten",
  },
  enums: {
    status: {
      draft: "Entwurf",
      posted: "Gebucht",
      voided: "Storniert",
    },
    allocationKind: {
      bill: "Mit Rechnung verrechnet",
      refund: "Erstattung",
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
      description: "Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description:
        "Melden Sie sich an, um Lieferantengutschriften zu bearbeiten.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Ihre Rolle in diesem Unternehmen erlaubt diese Aktion nicht.",
    },
    notFound: {
      title: "Gutschrift nicht gefunden",
      description:
        "Die Gutschrift existiert nicht oder gehört zu einem anderen Unternehmen.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Die Gutschrift konnte nicht gespeichert werden. Versuchen Sie es erneut.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas ist schiefgelaufen. Versuchen Sie es erneut.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichern oder verwerfen Sie zuerst Ihre Änderungen.",
    },
    conflict: {
      title: "In diesem Status nicht möglich",
      description:
        "Die Gutschrift wurde inzwischen geändert. Laden Sie sie neu und versuchen Sie es erneut.",
    },
    notDraft: "Nur Gutschriften im Entwurf lassen sich bearbeiten.",
    notPosted: "Buchen Sie die Gutschrift zuerst.",
    noLines:
      "Fügen Sie mindestens eine Position mit einem Betrag über 0 hinzu.",
    supplierRequired:
      "Wählen Sie einen Lieferanten aus oder geben Sie den Lieferantennamen ein.",
    vendorNotFound: "Dieser Lieferant gehört nicht zum Unternehmen.",
    billNotCreditable:
      "Gutschriften sind nur zu freigegebenen oder bezahlten Eingangsrechnungen dieses Unternehmens möglich.",
    billLineMismatch:
      "Diese Position steht nicht auf der gutgeschriebenen Rechnung.",
    lineLimit:
      "Damit würde mehr gutgeschrieben, als auf der Rechnungsposition noch offen ist (Menge oder Betrag).",
    unitPriceTooHigh:
      "Der gutgeschriebene Einzelpreis darf nicht höher sein als auf der Rechnung.",
    invalidLine:
      "Jede Position braucht eine Beschreibung, eine Menge über 0, einen Preis ab 0 und einen Steuersatz zwischen 0 und 100 %.",
    accountRequired:
      "Positionen ohne Rechnungsbezug brauchen ein Aufwands-, Bestands- oder Wareneingangskonto.",
    invalidAccount:
      "Verwenden Sie ein aktives Aufwands-, Bestands-, Rechnungsabgrenzungs-, Anlage- oder Wareneingangskonto dieses Unternehmens.",
    invalidProduct:
      "Dieses Produkt steht nicht im Katalog dieses Unternehmens.",
    lineNotFound: "Diese Position steht nicht auf der Gutschrift.",
    originalPosting:
      "Die Buchung der gutgeschriebenen Rechnung konnte nicht gelesen werden. Prüfen Sie den Buchungssatz der Rechnung.",
    missingRate:
      "Für diese Währung fehlt zum Ausstellungsdatum ein Wechselkurs. Erfassen Sie zuerst den Kurs.",
    posting:
      "Die Gutschrift konnte nicht gebucht werden. Prüfen Sie, ob die Buchungsperiode offen ist und die Konten existieren.",
    billNotOpen: "Auf dieser Rechnung ist nichts mehr offen.",
    vendorMismatch: "Die Rechnung gehört zu einem anderen Lieferanten.",
    currencyMismatch: "Die Rechnung ist in einer anderen Währung.",
    amountTooHigh:
      "Der Betrag ist höher als der offene Rest der Gutschrift oder der Rechnung.",
    amountInvalid:
      "Geben Sie einen Betrag über 0 mit höchstens 2 Nachkommastellen ein.",
    refundAccount:
      "Wählen Sie ein aktives Bank- oder Kassenkonto dieses Unternehmens.",
    liveAllocations:
      "Heben Sie zuerst die Verrechnungen und Erstattungen dieser Gutschrift auf.",
    alreadyReversed: "Diese Verrechnung wurde bereits aufgehoben.",
    voidClosedPeriod:
      "Die Gutschrift ist in einem abgeschlossenen Zeitraum gebucht und kann nicht storniert werden. Buchen Sie die Korrektur als neue Lieferantenrechnung oder Gutschrift im aktuellen Zeitraum.",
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
        "Die Eingangsrechnung, die diese Gutschrift korrigiert. Die Positionen werden daraus übernommen.",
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
      label: "USt-IdNr. des Lieferanten",
      description: "Die USt-IdNr. des Lieferanten, falls angegeben.",
      placeholder: "DE123456789",
    },
    creditNoteNumber: {
      label: "Gutschriftsnummer",
      description: "Die eigene Nummer des Lieferanten auf der Gutschrift.",
      placeholder: "GS-2026-014",
    },
    issueDate: {
      label: "Ausstellungsdatum",
      description:
        "Das Datum auf der Gutschrift. Gebucht wird mit diesem Datum.",
    },
    currency: {
      label: "Währung",
      description: "Die Währung der Gutschrift.",
      placeholder: "EUR",
    },
    reason: {
      label: "Grund",
      description:
        "Warum der Lieferant Ihnen gutschreibt: Rücksendung, Preisminderung, Bonus.",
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
      label: "USt-Satz",
      description: "Als Dezimalzahl, 0,19 für 19 %.",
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
      label: "Bankkonto",
      description:
        "Wo die Erstattung eingegangen ist. Leer: das Hauptbankkonto.",
      placeholder: "Bankkonto wählen",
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
    supplierVatNumber: "USt-IdNr.",
    issueDate: "Datum",
    currency: "Währung",
    status: "Status",
    subtotal: "Netto",
    taxAmount: "USt",
    total: "Gesamt",
    remaining: "Offen",
    allocated: "Verrechnet",
    reason: "Grund",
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
    description:
      "Gutschrift eines Lieferanten erfassen: zu einer Rechnung oder als freien Bonus.",
    success: {
      title: "Gutschrift als Entwurf gespeichert",
      description:
        "Prüfen Sie die Positionen und buchen Sie die Gutschrift dann.",
    },
    widget: {
      fromBill: "Zu einer Rechnung",
      free: "Freie Gutschrift (Bonus, Preisminderung)",
      billLines: "Rechnungspositionen",
      creditQuantity: "Gutgeschriebene Menge",
      left: "Offen",
      addLine: "Position hinzufügen",
      removeLine: "Entfernen",
      submit: "Entwurf speichern",
      openNote: "Gutschrift öffnen",
      back: "Zurück",
      emptyLinesHint:
        "Tragen Sie ein, wie viele Einheiten der Lieferant gutschreibt. Bleibt alles leer, wird der gesamte noch offene Rest der Rechnung gutgeschrieben.",
      more: "Währung und USt-IdNr.",
      otherRate: "Anderer Satz",
    },
  },
  update: {
    title: "Gutschrift bearbeiten",
    titleShort: "Bearbeiten",
    description: "Nummer, Datum, USt-IdNr. oder Grund eines Entwurfs ändern.",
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
    title: "Gutschrift buchen",
    titleShort: "Buchen",
    description:
      "Gutschrift buchen: Die Verbindlichkeiten sinken, Aufwand und Vorsteuer werden korrigiert.",
    success: {
      title: "Gutschrift gebucht",
      description:
        "Die Verbindlichkeiten sind gesunken. Offenes Guthaben wurde mit der Rechnung verrechnet.",
    },
    widget: {
      consequence:
        "Sie schulden dem Lieferanten weniger, Aufwand und Vorsteuer sinken um denselben Betrag. Ist die Rechnung noch offen, wird die Gutschrift sofort damit verrechnet.",
      stockHint:
        "Eine Gutschrift ändert den Lagerbestand nicht. Buchen Sie zurückgeschickte Ware als Lagerbewegung.",
      submit: "Buchen",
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
    title: "Erstattung des Lieferanten erfassen",
    titleShort: "Erstattung",
    description: "Der Lieferant hat Ihnen das restliche Guthaben ausgezahlt.",
    success: {
      title: "Erstattung gebucht",
      description: "Das Geld steht in Ihren Büchern auf dem Bankkonto.",
    },
    widget: {
      consequence:
        "Der Betrag kommt auf das Bankkonto, das Guthaben beim Lieferanten sinkt um dieselbe Summe.",
      submit: "Erstattung buchen",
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
        "Die Gutschrift zählt nicht mehr, ihre Buchung wird zurückgenommen. Machen Sie vorher die Verrechnung mit Rechnungen und Erstattungen rückgängig.",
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
      post: "Buchen",
      edit: "Bearbeiten",
      addLine: "Position hinzufügen",
      removeLine: "Entfernen",
      allocate: "Mit Rechnung verrechnen",
      refund: "Erstattung",
      void: "Stornieren",
      reverse: "Aufheben",
      openBill: "Rechnung öffnen",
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
      colTax: "USt",
      colTotal: "Gesamt",
      accountFromBill: "Konto aus der Rechnung",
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
