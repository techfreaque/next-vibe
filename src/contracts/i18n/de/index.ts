import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    kind: {
      customer: "Kundenvertrag",
      vendor: "Lieferantenvertrag",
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
      running: "Läuft",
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
    search: "Verträge suchen",
    companyId: "Unternehmen",
    kind: "Art",
    status: "Status",
    needsAction: "Nur Verträge, die eine Entscheidung brauchen",
    needsActionHint:
      "Kündigungsfrist endet innerhalb des Erinnerungszeitraums oder ist schon verstrichen.",
    contracts: "Verträge",
    contractNumber: "Nummer",
    title: "Bezeichnung",
    titlePlaceholder: "z. B. Hosting und Support 2027",
    partner: "Kunde oder Lieferant",
    partnerHint: "Der Kontakt, mit dem dieser Vertrag besteht.",
    project: "Projekt",
    projectHint:
      "Optional. Stunden, Kosten und Rechnungen des Projekts zählen zu diesem Vertrag.",
    startDate: "Vertragsbeginn",
    endDate: "Vertragsende",
    endDateHint: "Leer lassen für einen unbefristeten Vertrag.",
    openEnded: "Unbefristet",
    datePlaceholder: "YYYY-MM-DD",
    noticeDays: "Kündigungsfrist (Tage)",
    noticeDaysHint:
      "Wie viele Tage vor Vertragsende spätestens gekündigt werden muss.",
    noticeDeadline: "Kündigungsfrist endet",
    reminderDays: "Erinnern (Tage vor Fristende)",
    reminderDaysHint:
      "Inhaber und Admins werden so viele Tage vor Ende der Kündigungsfrist benachrichtigt.",
    autoRenew: "Verlängert sich automatisch",
    autoRenewHint:
      "Ohne fristgerechte Kündigung läuft der Vertrag eine weitere Laufzeit.",
    renewalMonths: "Verlängerungszeitraum (Monate)",
    currency: "Währung",
    currencyHint: "Drei Buchstaben, z. B. EUR. Leer = Unternehmenswährung.",
    totalValue: "Vertragswert",
    totalValueHint:
      "Vereinbarte Gesamtsumme für die ganze Laufzeit, falls es eine gibt.",
    tolerance: "Preistoleranz (%)",
    toleranceHint:
      "Rechnungspreise, die innerhalb dieser Spanne vom vereinbarten Preis abweichen, werden nicht markiert.",
    terms: "Konditionen",
    termsHint:
      "Wichtige Klauseln: Leistungsumfang, Service-Level, Zahlungsbedingungen.",
    prices: "Vereinbarte Preise",
    item: "Position",
    unit: "Einheit",
    unitPrice: "Einzelpreis",
    product: "Produkt",
    milestones: "Meilensteine",
    milestoneTitle: "Meilenstein",
    dueDate: "Fällig am",
    amount: "Betrag",
    amountHint:
      "Nettobetrag, der beim Erreichen des Meilensteins abgerechnet wird.",
    documents: "Rechnungen und Eingangsrechnungen",
    revisions: "Verlauf",
    expiry: "Frist",
    version: "Version",
    owner: "Verantwortlich",
    action: "Aktion",
    newEndDate: "Neues Vertragsende",
    newEndDateHint:
      "Leer = bisheriges Vertragsende plus Verlängerungszeitraum.",
    effectiveDate: "Endet am",
    effectiveDateHint: "Leer = heute.",
    note: "Notiz",
    noteHint: "Begründung. Bei einer Kündigung Pflicht.",
    taxRate: "USt.-Satz (%)",
    taxRateHint: "Leer = Regelsteuersatz Ihres Landes.",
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
    show: "Anzeigen",
    new: "Neuer Vertrag",
    open: "Öffnen",
    empty: "Noch keine Verträge",
    emptyMessage:
      "Legen Sie Ihren ersten Vertrag an, dann erinnern wir Sie rechtzeitig vor Ablauf der Kündigungsfrist.",
    active: "Aktive Verträge",
    actNow: "Entscheidung fällig",
    openEnded: "Unbefristet",
    daysLeft: "{{days}} Tage",
  },
  create: {
    title: "Neuer Vertrag",
    titleShort: "Neuer Vertrag",
    description:
      "Erfassen Sie Vertragspartner, Laufzeit und Vereinbarungen. Der Vertrag bleibt ein Entwurf, bis ein Inhaber oder Admin ihn unterschreibt.",
    success: "Vertragsentwurf angelegt",
    submit: "Entwurf speichern",
    next: "Öffnen Sie ihn, um ihn zu unterschreiben und zu aktivieren.",
    who: "Partner und Gegenstand",
    term: "Laufzeit und Kündigung",
    money: "Wert und Konditionen",
    addPrice: "Preis hinzufügen",
    addMilestone: "Meilenstein hinzufügen",
    remove: "Entfernen",
  },
  detail: {
    title: "Vertrag",
    titleShort: "Vertrag",
    description:
      "Konditionen, vereinbarte Preise, Meilensteine, verknüpfte Rechnungen und was der Vertrag eingebracht hat.",
    success: "Vertrag geladen",
    signed: "Unterschrieben",
    renewsEvery: "Alle {{months}} Monate",
    noRenewal: "Nein",
    autoRenewWarning:
      "Ohne Kündigung bis dahin verlängert er sich um eine weitere Laufzeit.",
    endWarning: "Entscheiden Sie vor Vertragsende, ob Sie verlängern.",
    noPrices: "Keine vereinbarten Preise",
    noPricesHint:
      "Hinterlegen Sie Preise unter Konditionen ändern, dann werden Rechnungen dagegen geprüft.",
    noMilestones: "Keine Meilensteine",
    noMilestonesHint:
      "Erfassen Sie Leistungen oder Zahlungsschritte, um sie im Blick zu behalten.",
    noDocuments: "Keine Belege verknüpft",
    noDocumentsHint:
      "Verknüpfen Sie die Rechnungen und Eingangsrechnungen des Vertrags, um seinen Gewinn zu sehen.",
    overdue: "überfällig",
    linkBill: "Eingangsrechnung verknüpfen",
    total: "Summe",
    event: "Ereignis",
    by: "Von",
  },
  status: {
    title: "Unterschreiben, verlängern oder kündigen",
    titleShort: "Vertragsstatus",
    description:
      "Mit der Unterschrift wird der Vertrag aktiv. Eine Verlängerung schiebt das Vertragsende hinaus. Eine Kündigung beendet ihn mit Begründung.",
    success: "Vertrag aktualisiert",
    submit: "Ausführen",
  },
  terms: {
    title: "Konditionen ändern",
    titleShort: "Konditionen ändern",
    description:
      "Daten, Kündigungsfrist, Wert oder Preise ändern. Bei einem unterschriebenen Vertrag entsteht eine neue Version, die alte bleibt im Verlauf.",
    success: "Konditionen gespeichert",
    submit: "Konditionen speichern",
    pricesHint:
      "Die Liste ersetzt alle vereinbarten Preise. Entfernen Sie eine Zeile, um den Preis zu streichen.",
    noteHint: "Was sich geändert hat und warum, z. B. Indexanpassung.",
  },
  milestoneAdd: {
    title: "Meilenstein hinzufügen",
    titleShort: "Meilenstein hinzufügen",
    description: "Eine Leistung oder ein Zahlungsschritt, optional mit Betrag.",
    success: "Meilenstein hinzugefügt",
    submit: "Meilenstein hinzufügen",
  },
  milestone: {
    title: "Meilenstein bearbeiten",
    titleShort: "Meilenstein",
    description:
      "Als erledigt markieren, abrechnen, stornieren oder wieder öffnen. Beim Abrechnen entsteht ein Rechnungsentwurf an den Kunden.",
    actionHint:
      "Rechnung erstellen geht bei Kundenverträgen mit Betrag. Bei Lieferantenverträgen verknüpfen Sie stattdessen die Eingangsrechnung des Lieferanten.",
    success: "Meilenstein aktualisiert",
    submit: "Ausführen",
    invoiceNumber: "Rechnungsentwurf",
    invoiceNext: "Prüfen Sie ihn unter Rechnungen und versenden Sie ihn.",
  },
  documents: {
    title: "Beleg verknüpfen",
    titleShort: "Beleg verknüpfen",
    description:
      "Verknüpfte Belege zählen zu Umsatz und Kosten des Vertrags und werden gegen seine Preise geprüft.",
    success: "Verknüpfungen aktualisiert",
    submit: "Speichern",
    invoiceHint: "Eine Ausgangsrechnung an den Kunden dieses Vertrags.",
    billHint:
      "Eine Eingangsrechnung. Bei einem Kundenvertrag zählt sie als direkte Kosten.",
    milestoneHint: "Optional: der Meilenstein, den dieser Beleg abrechnet.",
    unlink: "Verknüpfung entfernen",
    linkedCount: "Verknüpfte Belege",
  },
  profitability: {
    title: "Vertragsrentabilität",
    titleShort: "Rentabilität",
    description:
      "Umsatz, Kosten und Marge je Vertrag in Ihrer Unternehmenswährung. Umsatz sind offene und bezahlte Rechnungen abzüglich Gutschriften; Kosten sind verknüpfte Eingangsrechnungen plus die erfassten Stunden des verknüpften Projekts.",
    success: "Rentabilität berechnet",
    revenue: "Umsatz",
    cost: "Kosten",
    billCost: "Eingangsrechnungen",
    labourCost: "Stunden",
    margin: "Marge",
    marginRate: "Marge %",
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
      description: "Der Server ist nicht erreichbar. Bitte erneut versuchen.",
    },
    unauthorized: {
      title: "Anmeldung erforderlich",
      description: "Melden Sie sich an, um mit Verträgen zu arbeiten.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Ihre Rolle in diesem Unternehmen erlaubt das nicht.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Diesen Vertrag gibt es nicht oder er gehört zu einem anderen Unternehmen.",
    },
    server: {
      title: "Serverfehler",
      description: "Bei uns ist etwas schiefgelaufen. Bitte erneut versuchen.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas Unerwartetes ist passiert. Bitte erneut versuchen.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichern oder verwerfen Sie zuerst Ihre Änderungen.",
    },
    conflict: {
      title: "Gerade nicht möglich",
      description:
        "Der Vertrag wurde inzwischen geändert. Laden Sie neu und versuchen Sie es noch einmal.",
    },
    endBeforeStart: "Das Vertragsende liegt vor dem Vertragsbeginn.",
    renewalNeedsEnd:
      "Für eine automatische Verlängerung braucht es ein Vertragsende und einen Verlängerungszeitraum in Monaten.",
    partnerNotFound: "Dieser Kontakt gehört nicht zum Unternehmen.",
    projectNotFound: "Dieses Projekt gehört nicht zum Unternehmen.",
    signRole:
      "Nur Inhaber und Admins dürfen unterschreiben, verlängern, kündigen oder unterschriebene Konditionen ändern.",
    onlyDraftActivates: "Nur ein Entwurf kann unterschrieben werden.",
    endPassed:
      "Das Vertragsende ist überschritten. Ändern Sie zuerst die Konditionen.",
    onlyRunningRenews:
      "Nur aktive oder ausgelaufene Verträge lassen sich verlängern.",
    openEndedRenew: "Ein unbefristeter Vertrag muss nicht verlängert werden.",
    newEndTooEarly:
      "Das neue Vertragsende muss nach dem bisherigen liegen und darf nicht in der Vergangenheit sein.",
    alreadyEnded: "Dieser Vertrag ist bereits beendet.",
    reasonRequired: "Geben Sie an, warum der Vertrag endet.",
    vendorMilestoneBill:
      "Lieferantenmeilensteine rechnet der Lieferant ab. Verknüpfen Sie stattdessen seine Eingangsrechnung.",
    invoiceNeedsActive:
      "Unterschreiben Sie den Vertrag, bevor Sie Meilensteine abrechnen.",
    milestoneNeedsAmount:
      "Tragen Sie für den Meilenstein einen Betrag ein, bevor Sie ihn abrechnen.",
    currencyNotInvoiceable:
      "In dieser Währung können keine Rechnungen erstellt werden.",
    milestoneNotOpen:
      "Dieser Meilenstein ist bereits abgerechnet oder storniert.",
    milestoneInvoiced:
      "Dieser Meilenstein ist abgerechnet. Entfernen Sie zuerst die Verknüpfung zur Rechnung.",
    pickOneDocument:
      "Wählen Sie entweder eine Rechnung oder eine Eingangsrechnung.",
    invoiceOnVendorContract:
      "Ausgangsrechnungen gehören zu Kundenverträgen. Verknüpfen Sie hier eine Eingangsrechnung.",
    documentNotFound: "Dieser Beleg gehört nicht zum Unternehmen.",
    otherPartner:
      "Dieser Beleg gehört zu einem anderen Kunden oder Lieferanten.",
    linkedElsewhere:
      "Dieser Beleg ist bereits mit einem anderen Vertrag verknüpft.",
  },
};
