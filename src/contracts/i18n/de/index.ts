import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    profitabilityContracts: "Gewinn je Vertrag",
    profitabilityMargin: "Marge der Verträge",
    profitabilityCost: "Kosten der Verträge",
    profitabilityRevenue: "Umsatz aus Verträgen",
    priceCheckDifferences: "Rechnungen, die vom Vertrag abweichen",
    priceCheckAudit: "Stand der Vertragspreise",
  },
  figures: {
    title: "Vertragskennzahlen",
    monthlyOutgoingCosts: "Vertragskosten pro Monat",
    monthlyScope:
      "Die Beträge gelten für dein ganzes Unternehmen. Suche und Filter ändern sie nicht.",
    description:
      "Monatliche Verpflichtungen gegenüber Lieferanten in der jeweiligen Vertragswährung. Laufende Verträge und Entwürfe stehen getrennt. Beendete Verträge fehlen in der Übersicht.",
    active: "Laufende Verträge",
    draft: "Vertragsentwürfe",
    activeMissing: "Laufende Verträge ohne Betrag",
    draftMissing: "Entwürfe ohne Betrag",
    range: "Zeitraum",
  },
  enums: {
    kind: {
      customer: "Du bekommst Geld",
      vendor: "Du zahlst Geld, z. B. Miete",
    },
    status: {
      draft: "Entwurf",
      active: "Aktiv",
      expired: "Ausgelaufen",
      terminated: "Gekündigt",
    },
    action: {
      activate: "Unterschreiben und aktivieren",
      renew: "Verlängern",
      terminate: "Kündigen",
    },
    milestoneStatus: {
      open: "Offen",
      done: "Erledigt",
      invoiced: "Abgerechnet",
      cancelled: "Storniert",
    },
    milestoneAction: {
      complete: "Als erledigt markieren",
      invoice: "Rechnung erstellen",
      cancel: "Stornieren",
      reopen: "Wieder öffnen",
    },
    documentType: {
      invoice: "Rechnung",
      bill: "Eingangsrechnung",
    },
    documentState: {
      draft: "Entwurf",
      open: "Offen",
      paid: "Bezahlt",
      disputed: "Beanstandet",
      cancelled: "Storniert",
    },
    expiry: {
      openEnded: "Unbefristet",
      running: "Noch Zeit",
      actNow: "Jetzt entscheiden",
      noticePassed: "Kündigungsfrist verstrichen",
      ended: "Beendet",
    },
    deviation: {
      above: "Über Vertragspreis",
      below: "Unter Vertragspreis",
      notInContract: "Nicht im Vertrag",
    },
  },
  tags: {
    contracts: "Verträge",
  },
  revisions: {
    created: "Vertragsentwurf angelegt",
    activated: "Unterschrieben und aktiviert",
    termsChanged: "Konditionen oder Preise geändert",
    renewed: "Verlängert",
    autoRenewed: "Automatisch verlängert",
    expired: "Ausgelaufen",
    terminated: "Gekündigt",
  },
  fields: {
    monthlyAmount: "Betrag pro Monat",
    search: "Verträge suchen",
    companyId: "Unternehmen",
    kind: "Wer zahlt?",
    status: "Status",
    needsAction: "Nur Verträge, die eine Entscheidung brauchen",
    needsActionHint:
      "Kündigungsfrist endet innerhalb des Erinnerungszeitraums oder ist schon verstrichen.",
    contracts: "Verträge",
    contractNumber: "Nummer",
    title: "Vertragsname",
    titlePlaceholder: "z. B. Miete für den Laden",
    partner: "Vertragspartner",
    partnerHint:
      "Wähle die Person oder Firma, mit der du den Vertrag geschlossen hast.",
    project: "Projekt",
    projectHint:
      "Optional. Stunden, Kosten und Rechnungen des Projekts zählen zu diesem Vertrag.",
    startDate: "Vertragsbeginn",
    endDate: "Vertragsende",
    endDateHint: "Lass das Feld frei, wenn der Vertrag unbefristet ist.",
    openEnded: "Unbefristet",
    datePlaceholder: "TT.MM.JJJJ",
    noticeDays: "Kündigungsfrist (Tage)",
    noticeDaysHint:
      "So viele Tage vor dem Vertragsende musst du spätestens kündigen.",
    noticeDeadline: "Kündigen bis",
    reminderDays: "Erinnern (Tage vor Fristende)",
    reminderDaysHint:
      "So viele Tage vor der Frist erhält die zuständige Person eine Erinnerung.",
    autoRenew: "Verlängert sich automatisch",
    autoRenewHint:
      "Ohne fristgerechte Kündigung läuft der Vertrag eine weitere Laufzeit.",
    renewalMonths: "Verlängerungszeitraum (Monate)",
    currency: "Währung",
    currencyHint: "Ohne Auswahl gilt die Währung deines Unternehmens.",
    totalValue: "Vertragssumme",
    totalValueHint:
      "Vereinbarte Gesamtsumme für die ganze Laufzeit, falls es eine gibt.",
    tolerance: "Erlaubte Preisabweichung (%)",
    toleranceHint:
      "Rechnungspreise, die innerhalb dieser Spanne vom vereinbarten Preis abweichen, werden nicht markiert.",
    terms: "Vereinbarungen",
    termsHint:
      "Halte fest, was du vereinbart hast, etwa Leistungen oder Zahlungsfristen.",
    prices: "Vereinbarte Preise",
    item: "Position",
    unit: "Einheit",
    unitPrice: "Einzelpreis",
    product: "Produkt",
    milestones: "Vereinbarte Schritte",
    milestoneTitle: "Schritt",
    dueDate: "Fällig am",
    amount: "Betrag",
    amountHint:
      "Nettobetrag, der beim Erreichen des Schritts abgerechnet wird.",
    documents: "Rechnungen und Eingangsrechnungen",
    revisions: "Verlauf",
    expiry: "Kündigungsfrist",
    version: "Version",
    owner: "Verantwortlich",
    action: "Aktion",
    newEndDate: "Neues Vertragsende",
    newEndDateHint:
      "Leer = bisheriges Vertragsende plus Verlängerungszeitraum.",
    effectiveDate: "Endet am",
    effectiveDateHint: "Ohne Datum endet der Vertrag heute.",
    note: "Notiz",
    noteHint: "Begründung. Bei einer Kündigung Pflicht.",
    taxRate: "Umsatzsteuer (%)",
    taxRateHint:
      "Lass das Feld leer, wenn der Regelsteuersatz deines Landes gilt.",
    invoice: "Rechnung",
    bill: "Eingangsrechnung",
    from: "Von",
    to: "Bis",
  },
  list: {
    title: "Verträge",
    titleShort: "Verträge",
    description:
      "Alle Kunden- und Lieferantenverträge mit Vertragsende, Kündigungsfrist und Wert.",
    success: "Verträge geladen",
    new: "Neuer Vertrag",
    open: "Öffnen",
    empty: "Noch keine Verträge",
    emptyMessage:
      "Lege deinen ersten Vertrag an. Wir erinnern dich rechtzeitig, bevor die Kündigungsfrist abläuft.",
    active: "Aktive Verträge",
    actNow: "Entscheidung fällig",
    noticeBy: "Kündigen bis {{date}}",
    openEnded: "Unbefristet",
    customers: "Mit Kunden",
    suppliers: "Mit Lieferanten",
  },
  create: {
    moreDetails: "Weitere Vertragsangaben",
    draftSaved: "Vertrag als Entwurf gespeichert",
    openContract: "Vertrag öffnen",
    noDeadline: "Ohne Vertragsende gibt es hier keinen letzten Kündigungstag.",
    savedAmount: "Betrag pro Monat: {{amount}}.",
    savedDeadline: "Kündigen bis {{date}}.",
    title: "Neuer Vertrag",
    titleShort: "Neuer Vertrag",
    description:
      "Trag ein, mit wem du den Vertrag hast, was du zahlst oder bekommst und wie lange er läuft.",
    success: "Vertragsentwurf angelegt",
    submit: "Entwurf speichern",
    next: "Öffne den Vertrag. Sobald er unterschrieben und aktiviert ist, kannst du Erinnerungen erhalten.",
    who: "Vertragsdaten",
    term: "Laufzeit und Kündigung",
    money: "Beträge und Vereinbarungen",
    addPrice: "Preis hinzufügen",
    addMilestone: "Schritt hinzufügen",
    remove: "Entfernen",
  },
  detail: {
    title: "Vertrag",
    titleShort: "Vertrag",
    description:
      "Vereinbarungen, Preise, Vereinbarte Schritte, verknüpfte Rechnungen und was der Vertrag eingebracht hat.",
    success: "Vertrag geladen",
    signed: "Unterschrieben",
    renewsEvery: "Alle {{months}} Monate",
    noRenewal: "Nein",
    autoRenewWarning:
      "Ohne Kündigung bis dahin verlängert er sich um eine weitere Laufzeit.",
    endWarning: "Entscheide vor Vertragsende, ob du verlängerst.",
    noPricesHint:
      "Trag die vereinbarten Preise unter „Vereinbarungen ändern“ ein. Die Rechnungsprüfung gleicht sie mit den Rechnungen ab.",
    noMilestonesHint:
      "Erfasse Leistungen oder Zahlungsschritte, um sie im Blick zu behalten.",
    noDocumentsHint:
      "Verknüpfe Ausgangs- und Eingangsrechnungen mit dem Vertrag, um den Gewinn zu sehen.",
    overdue: "überfällig",
    linkBill: "Erhaltene Rechnung verknüpfen",
    total: "Summe",
    customer: "Kunde",
    supplier: "Lieferant",
    result: "Ergebnis",
  },
  status: {
    monthly: "{{amount}} im Monat",
    cancelUntil: "Kündbar bis {{deadline}}, endet am {{date}}.",
    endsOn: "Endet am {{date}}.",
    title: "Unterschreiben, verlängern oder kündigen",
    terminated: "„{{title}}“ ist gekündigt und endet am {{date}}.",
    renewed: "„{{title}}“ läuft jetzt bis {{date}}.",
    activated: "„{{title}}“ ist unterschrieben und läuft.",
    titleShort: "Vertragsstatus",
    description:
      "Mit der Unterschrift wird der Vertrag aktiv. Eine Verlängerung schiebt das Vertragsende hinaus. Eine Kündigung beendet ihn mit Begründung.",
    success: "Vertrag aktualisiert",
    submit: "Ausführen",
  },
  terms: {
    title: "Vereinbarungen ändern",
    titleShort: "Vereinbarungen ändern",
    description:
      "Daten, Kündigungsfrist, Wert oder Preise ändern. Bei einem unterschriebenen Vertrag entsteht eine neue Version, die alte bleibt im Verlauf.",
    success: "Vereinbarungen gespeichert",
    submit: "Vereinbarungen speichern",
    pricesHint:
      "Diese Liste ersetzt alle vereinbarten Preise. Wenn ein Preis entfällt, entferne die Zeile.",
    noteHint: "Was sich geändert hat und warum, z. B. Indexanpassung.",
  },
  milestoneAdd: {
    title: "Schritt hinzufügen",
    titleShort: "Schritt hinzufügen",
    description: "Eine Leistung oder ein Zahlungsschritt, optional mit Betrag.",
    success: "Schritt hinzugefügt",
    submit: "Schritt hinzufügen",
  },
  milestone: {
    title: "Schritt bearbeiten",
    titleShort: "Schritt",
    description:
      "Als erledigt markieren, abrechnen, stornieren oder wieder öffnen. Beim Abrechnen entsteht ein Rechnungsentwurf an den Kunden.",
    actionHint:
      "Für einen Du bekommst Geld mit Betrag kannst du eine Rechnung erstellen. Bei einem Du zahlst Geld, z. B. Miete verknüpfst du die Eingangsrechnung des Lieferanten.",
    success: "Schritt aktualisiert",
    submit: "Ausführen",
    invoiceNumber: "Rechnungsentwurf",
    invoiceNext: "Prüfe den Entwurf unter „Rechnungen“ und verschick ihn.",
  },
  documents: {
    title: "Rechnung verknüpfen",
    titleShort: "Rechnung verknüpfen",
    description:
      "Verknüpfte Rechnungen zählen zu deinen Einnahmen und Ausgaben für diesen Vertrag. Die Beträge werden mit den vereinbarten Preisen verglichen.",
    success: "Verknüpfungen aktualisiert",
    submit: "Speichern",
    invoiceHint: "Eine Ausgangsrechnung an den Kunden dieses Vertrags.",
    billHint:
      "Eine Eingangsrechnung. Bei einem Du bekommst Geld zählt sie als direkte Kosten.",
    milestoneHint: "Optional: der Schritt, den dieser Beleg abrechnet.",
    unlink: "Verknüpfung entfernen",
    linkedCount: "Verknüpfte Belege",
  },
  profitability: {
    title: "Einnahmen und Kosten je Vertrag",
    titleShort: "Bisheriges Ergebnis",
    description:
      "Sieh, was du pro Vertrag berechnet hast und was dich der Vertrag gekostet hat. Gutschriften mindern den berechneten Betrag. Zu den Kosten zählen verknüpfte Rechnungen, die du erhalten hast, und die erfassten Stunden des Projekts.",
    success: "Rentabilität berechnet",
    revenue: "Was du in Rechnung gestellt hast",
    cost: "Kosten",
    billCost: "Rechnungen, die du erhalten hast",
    labourCost: "Stunden",
    margin: "Was nach Kosten übrig bleibt",
    marginRate: "Was vom Rechnungsbetrag übrig bleibt (%)",
    remaining: "Noch nicht abgerechnet",
    emptyMessage: "Kein Vertrag passt zum Filter.",
    incomplete: "Einige Werte fehlen",
    incompleteDetail:
      "{{documents}} Belege in Fremdwährung haben keinen gebuchten Kurs und {{hours}} Stunden keinen Kostensatz. Sie sind nicht eingerechnet.",
  },
  priceCheck: {
    title: "Preisprüfung gegen Verträge",
    titleShort: "Preisprüfung",
    description:
      "Rechnungspositionen, deren Preis vom Vertrag abweicht. Geprüft werden verknüpfte Belege und alle weiteren Belege des Partners innerhalb der Vertragslaufzeit.",
    success: "Preise geprüft",
    overpaid: "Lieferanten über Vertragspreis",
    underbilled: "Kunden unter Vertragspreis",
    differences: "Preisabweichungen",
    empty: "Keine Preisabweichungen",
    emptyMessage: "Jede geprüfte Position entspricht dem vereinbarten Preis.",
    auditHint:
      "Die Prüfung in der Buchhaltung listet sie ebenfalls auf, damit jede einzeln geprüft und mit einer Notiz abgeschlossen werden kann.",
    document: "Beleg",
    date: "Datum",
    deviation: "Abweichung",
    agreed: "Vereinbart",
    billed: "Berechnet",
    ratio: "Abweichung in %",
    impact: "Auswirkung",
    notLinked: "nicht verknüpft",
  },
  expiry: {
    title: "Vertragsfristen",
    titleShort: "Fristen",
    description:
      "Erinnert Verantwortliche vor Ablauf von Kündigungsfristen, verlängert Verträge mit automatischer Verlängerung und schließt ausgelaufene. Läuft jeden Morgen.",
    taskDescription:
      "Täglich: vor Kündigungsfristen erinnern, Verträge verlängern oder auslaufen lassen.",
    success: "Fristenlauf abgeschlossen",
    submit: "Jetzt ausführen",
    companyHint: "Leer = alle Unternehmen.",
    asOf: "Stichtag",
    asOfHint: "Leer = heute.",
    dryRun: "Probelauf",
    dryRunHint: "Zeigt, was passieren würde, ohne etwas zu ändern.",
    checked: "Geprüfte Verträge",
    reminded: "Erinnerungen",
    renewed: "Verlängert",
    expired: "Ausgelaufen",
    notifications: "Gesendete Benachrichtigungen",
    steps: "Ergebnis",
    nothing: "Nichts fällig",
    nothingHint:
      "Kein Vertrag hat einen Erinnerungs-, Verlängerungs- oder Endtermin erreicht.",
    outcome: {
      remind: "Erinnerung gesendet",
      renew: "Verlängert",
      expire: "Ausgelaufen",
    },
  },
  errors: {
    validation: {
      title: "Eingaben prüfen",
      description: "Einige Angaben fehlen oder sind ungültig.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Der Server ist nicht erreichbar. Versuch es erneut.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melde dich an, um mit Verträgen zu arbeiten.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Deine Rolle in diesem Unternehmen erlaubt das nicht.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Diesen Vertrag gibt es nicht oder er gehört zu einem anderen Unternehmen.",
    },
    server: {
      title: "Serverfehler",
      description: "Bei uns ist etwas schiefgelaufen. Versuch es erneut.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas Unerwartetes ist passiert. Versuch es erneut.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere oder verwirf zuerst deine Änderungen.",
    },
    conflict: {
      title: "Gerade nicht möglich",
      description:
        "Der Vertrag wurde inzwischen geändert. Lade die Seite neu und versuch es noch einmal.",
    },
    endBeforeStart: "Wähle ein Vertragsende am oder nach dem Vertragsbeginn.",
    renewalNeedsEnd:
      "Für eine automatische Verlängerung braucht es ein Vertragsende und einen Verlängerungszeitraum in Monaten.",
    partnerNotFound: "Wähle einen Kontakt aus diesem Unternehmen.",
    projectNotFound: "Wähle ein Projekt aus diesem Unternehmen.",
    signRole:
      "Nur Inhaber und Admins dürfen unterschreiben, verlängern, kündigen oder unterschriebene Vereinbarungen ändern.",
    onlyDraftActivates: "Nur ein Entwurf kann unterschrieben werden.",
    endPassed: "Der Vertrag ist abgelaufen. Ändere zuerst die Konditionen.",
    onlyRunningRenews:
      "Nur aktive oder ausgelaufene Verträge lassen sich verlängern.",
    openEndedRenew: "Ein unbefristeter Vertrag muss nicht verlängert werden.",
    newEndTooEarly:
      "Das neue Vertragsende muss nach dem bisherigen liegen und darf nicht in der Vergangenheit sein.",
    alreadyEnded: "Dieser Vertrag ist bereits beendet.",
    reasonRequired: "Gib an, warum der Vertrag endet.",
    vendorMilestoneBill:
      "Der Lieferant rechnet seine Vereinbarte Schritte selbst ab. Verknüpfe seine Eingangsrechnung.",
    invoiceNeedsActive:
      "Unterschreib den Vertrag, bevor du Vereinbarte Schritte abrechnest.",
    milestoneNeedsAmount:
      "Trag einen Betrag für den Schritt ein, bevor du ihn abrechnest.",
    currencyNotInvoiceable:
      "In dieser Währung können keine Rechnungen erstellt werden.",
    milestoneNotOpen: "Dieser Schritt ist bereits abgerechnet oder storniert.",
    milestoneInvoiced:
      "Dieser Schritt ist abgerechnet. Löse zuerst die Verknüpfung zur Rechnung.",
    pickOneDocument:
      "Wähle entweder eine Ausgangsrechnung oder eine Eingangsrechnung.",
    invoiceOnVendorContract:
      "Ausgangsrechnungen gehören zu Kundenverträgen. Verknüpfe hier eine Eingangsrechnung.",
    documentNotFound: "Dieser Beleg gehört nicht zum Unternehmen.",
    otherPartner:
      "Dieser Beleg gehört zu einem anderen Kunden oder Lieferanten.",
    linkedElsewhere:
      "Dieser Beleg ist bereits mit einem anderen Vertrag verknüpft.",
  },
};
