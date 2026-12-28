import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Spesen",
  tags: {
    expenses: "Spesen",
  },
  enums: {
    reportStatus: {
      draft: "Entwurf",
      submitted: "Eingereicht",
      approved: "Genehmigt",
      refused: "Abgelehnt",
      posted: "Gebucht",
      paid: "Erstattet",
      cancelled: "Storniert",
    },
    paidBy: {
      employee: "Mitarbeiter (wird erstattet)",
      company: "Unternehmen",
    },
    reportScope: {
      all: "Alle Abrechnungen",
      mine: "Meine Abrechnungen",
      toApprove: "Zu genehmigen",
      toPost: "Zu buchen",
      toReimburse: "Zu erstatten",
    },
  },
  fields: {
    companyId: {
      label: "Unternehmen",
      description: "Das Unternehmen, zu dem die Spesenabrechnungen gehören.",
    },
    reportId: {
      label: "Spesenabrechnung",
      description: "Die Spesenabrechnung, die geöffnet wird.",
    },
    lineId: {
      label: "Spesenposition",
      description: "Die Position, die entfernt wird.",
    },
    employeeId: {
      label: "Mitarbeiter",
      description:
        "Wer das Geld ausgelegt hat. Leer lassen, wenn Sie für sich selbst abrechnen.",
      placeholder: "Mitarbeiter auswählen",
    },
    employeeFilter: {
      description: "Nur Abrechnungen dieses Mitarbeiters.",
    },
    title: {
      label: "Titel",
      description:
        "Wofür die Ausgaben angefallen sind, z. B. eine Reise oder ein Monat.",
      placeholder: "Messe Hannover, März",
    },
    currency: {
      label: "Währung",
      description: "Währung der Belege. Standard ist die Unternehmenswährung.",
      placeholder: "Unternehmenswährung",
    },
    expenseDate: {
      label: "Datum",
      description: "Datum auf dem Beleg.",
    },
    description: {
      label: "Beschreibung",
      description: "Was gekauft wurde, z. B. Bahnticket Hamburg nach München.",
      placeholder: "Bahnticket Hamburg nach München",
    },
    merchant: {
      label: "Händler",
      description:
        "Wer bezahlt wurde: Geschäft, Fluggesellschaft oder Restaurant.",
      placeholder: "Deutsche Bahn",
    },
    accountId: {
      label: "Aufwandskonto",
      description:
        "Konto, auf das die Kosten gebucht werden (Reisekosten, Bewirtung, Bürobedarf). Leer = sonstige betriebliche Aufwendungen.",
      placeholder: "Aufwandskonto auswählen",
    },
    amount: {
      label: "Betrag (brutto)",
      description: "Gesamtbetrag laut Beleg, inklusive Umsatzsteuer.",
    },
    taxRate: {
      label: "USt-Satz %",
      description:
        "Steuersatz auf dem Beleg, z. B. 19 oder 7. 0, wenn keine Steuer ausgewiesen ist.",
    },
    paidBy: {
      label: "Bezahlt von",
      description:
        "Mitarbeiter = privat ausgelegt, wird erstattet. Unternehmen = mit Firmenkarte oder aus der Kasse bezahlt.",
    },
    dimensionId: {
      label: "Kostenstelle oder Projekt",
      description: "Dimension, unter der die Kosten ausgewertet werden.",
      placeholder: "Dimension auswählen",
    },
    projectId: {
      label: "Projekt",
      description: "Projekt, dem die Kosten zugeordnet werden.",
    },
    refusedReason: {
      label: "Begründung",
      description: "Warum die Abrechnung an den Mitarbeiter zurückgeht.",
      placeholder: "Die Hotelrechnung fehlt.",
    },
    postingDate: {
      label: "Buchungsdatum",
      description: "Datum des Buchungssatzes. Standard ist heute.",
    },
    companyPaidAccountId: {
      label: "Bezahlt über Konto",
      description:
        "Firmenkarte, Bank- oder Kassenkonto, über das die vom Unternehmen bezahlten Positionen beglichen wurden.",
      placeholder: "Karte oder Bankkonto auswählen",
    },
    bankAccountId: {
      label: "Auszahlen von",
      description:
        "Bank- oder Kassenkonto, von dem das Geld abgeht. Leer = Hauptbankkonto.",
      placeholder: "Bankkonto auswählen",
    },
    paidAt: {
      label: "Zahlungsdatum",
      description:
        "Datum, an dem der Mitarbeiter das Geld erhält. Standard ist heute.",
    },
    scope: {
      label: "Ansicht",
      description: "Welche Abrechnungen angezeigt werden.",
    },
    status: {
      label: "Status",
      description: "Nur Abrechnungen mit diesem Status.",
    },
    search: {
      label: "Suche",
      description: "Nummer, Titel oder Mitarbeiter.",
      placeholder: "Nummer, Titel oder Mitarbeiter suchen",
    },
    page: {
      label: "Seite",
      description: "Seite der Liste.",
    },
    pageSize: {
      label: "Pro Seite",
      description: "Abrechnungen pro Seite.",
    },
  },
  response: {
    id: "ID",
    count: "Abrechnungen",
    currentPage: "Seite",
    pageSizeApplied: "Pro Seite",
    pageCount: "Seiten",
    selectedCompanyId: "Unternehmen",
    canCreate: "Kann Spesenabrechnungen erstellen",
    canRecordBills: "Kann Lieferantenrechnungen erfassen",
    canManageEmployees: "Kann Mitarbeiter verwalten",
    canWrite: "Darf bearbeiten",
    reportNumber: "Nummer",
    title: "Titel",
    employeeName: "Mitarbeiter",
    status: "Status",
    currency: "Währung",
    total: "Gesamt",
    taxAmount: "Vorsteuer",
    netAmount: "Netto",
    reimbursableTotal: "Zu erstatten",
    companyPaidTotal: "Vom Unternehmen bezahlt",
    firstExpenseDate: "Datum",
    lineCount: "Positionen",
    submittedAt: "Eingereicht",
    approvedAt: "Genehmigt",
    refusedReason: "Ablehnungsgrund",
    journalEntryNumber: "Buchungssatz",
    postedAt: "Gebucht",
    paymentJournalEntryNumber: "Zahlungsbuchung",
    paidAt: "Erstattet",
    createdAt: "Angelegt",
    receiptCount: "Belege",
    receiptsRequired: "Belege erforderlich",
    lines: "Spesenpositionen",
    report: "Spesenabrechnung",
    canEdit: "Darf bearbeiten",
    canSubmit: "Darf einreichen",
    canDecide: "Darf entscheiden",
    canPost: "Darf buchen",
    canReimburse: "Darf erstatten",
    canCancel: "Darf stornieren",
  },
  create: {
    title: "Neue Spesenabrechnung",
    titleShort: "Neue Abrechnung",
    description:
      "Legen Sie eine Spesenabrechnung für sich an oder, als Inhaber, Admin oder Buchhalter, für einen Mitarbeiter.",
    success: {
      title: "Abrechnung angelegt",
      description:
        "Erfassen Sie jetzt die Positionen und hängen Sie die Belege an.",
    },
    widget: {
      submit: "Abrechnung anlegen",
      selfHint:
        "Lassen Sie den Mitarbeiter leer, um für sich selbst abzurechnen. Ihr Login muss mit einem Mitarbeiter verknüpft sein.",
    },
  },
  list: {
    title: "Spesenabrechnungen",
    titleShort: "Spesenabrechnungen",
    description:
      "Spesenabrechnungen nach Status: Ihre eigenen, die zur Genehmigung bei Ihnen liegen und die zum Buchen oder Erstatten.",
    success: {
      title: "Abrechnungen geladen",
      description: "Die Spesenabrechnungen werden angezeigt.",
    },
  },
  get: {
    title: "Spesenabrechnung",
    titleShort: "Abrechnung",
    description:
      "Eine Spesenabrechnung mit Positionen, Belegen, Genehmigung und Buchungen.",
    success: {
      title: "Abrechnung geladen",
      description: "Die Spesenabrechnung wird angezeigt.",
    },
  },
  update: {
    title: "Spesenabrechnung bearbeiten",
    titleShort: "Bearbeiten",
    description:
      "Titel oder Währung ändern, solange die Abrechnung ein Entwurf ist.",
    success: {
      title: "Abrechnung gespeichert",
      description: "Die Änderungen sind gespeichert.",
    },
    widget: {
      submit: "Speichern",
    },
  },
  lineAdd: {
    title: "Ausgabe erfassen",
    titleShort: "Ausgabe erfassen",
    description:
      "Einen Beleg zur Abrechnung hinzufügen: Datum, Zweck, Bruttobetrag, Steuersatz und wer bezahlt hat.",
    success: {
      title: "Ausgabe erfasst",
      description: "Die Summen der Abrechnung sind aktualisiert.",
    },
    widget: {
      submit: "Ausgabe erfassen",
    },
  },
  lineRemove: {
    title: "Ausgabe entfernen",
    titleShort: "Entfernen",
    description:
      "Eine Position aus einer Abrechnung im Entwurf oder nach Ablehnung entfernen.",
    success: {
      title: "Ausgabe entfernt",
      description: "Die Summen der Abrechnung sind aktualisiert.",
    },
    widget: {
      chooseExpense:
        "Öffnen Sie den Bericht und wählen Sie die Ausgabe aus, die Sie entfernen möchten.",
      consequence: "Die Position wird gelöscht und die Summen neu berechnet.",
      submit: "Position entfernen",
    },
  },
  submit: {
    title: "Zur Genehmigung einreichen",
    titleShort: "Einreichen",
    description:
      "Die Abrechnung geht an die Führungskraft. Die Positionen sind gesperrt, bis sie genehmigt oder abgelehnt wird.",
    success: {
      title: "Abrechnung eingereicht",
      description: "Ihre Führungskraft findet sie unter „Zu genehmigen“.",
    },
    widget: {
      consequence:
        "Die Abrechnung geht an Ihre Führungskraft. Positionen können Sie erst nach einer Ablehnung wieder ändern.",
      submit: "Einreichen",
    },
  },
  approve: {
    title: "Abrechnung genehmigen",
    titleShort: "Genehmigen",
    description:
      "Eine eingereichte Abrechnung genehmigen. Das dürfen nur die Führungskraft des Mitarbeiters, ein Inhaber oder ein Admin, nie der Mitarbeiter selbst.",
    success: {
      title: "Abrechnung genehmigt",
      description: "Die Buchhaltung kann sie jetzt buchen.",
    },
    widget: {
      consequence:
        "Die Beträge sind bestätigt. Als Nächstes bucht die Buchhaltung die Abrechnung.",
      submit: "Genehmigen",
    },
  },
  refuse: {
    title: "Abrechnung ablehnen",
    titleShort: "Ablehnen",
    description:
      "Eine eingereichte Abrechnung mit Begründung an den Mitarbeiter zurückgeben. Er kann sie korrigieren und erneut einreichen.",
    success: {
      title: "Abrechnung abgelehnt",
      description:
        "Der Mitarbeiter sieht die Begründung und kann die Abrechnung korrigieren.",
    },
    widget: {
      consequence:
        "Die Abrechnung geht mit Ihrer Begründung an den Mitarbeiter zurück.",
      submit: "Ablehnen",
    },
  },
  post: {
    title: "Abrechnung buchen",
    titleShort: "Buchen",
    description:
      "Eine genehmigte Abrechnung buchen: Aufwand und Vorsteuer im Soll, Mitarbeiter und Firmenkarte im Haben.",
    success: {
      title: "Abrechnung gebucht",
      description: "Der Buchungssatz ist gebucht.",
    },
    widget: {
      consequence:
        "Es wird ein ausgeglichener Buchungssatz erstellt. Vom Mitarbeiter bezahlte Positionen werden zur Verbindlichkeit ihm gegenüber.",
      companyPaidHint:
        "Einige Positionen hat das Unternehmen bezahlt. Wählen Sie Karte, Bank- oder Kassenkonto.",
      submit: "Buchen",
    },
  },
  reimburse: {
    title: "Auslagen erstatten",
    titleShort: "Erstatten",
    description:
      "Dem Mitarbeiter das Geld zurückzahlen: Die Verbindlichkeit wird gegen das Bankkonto ausgeglichen.",
    success: {
      title: "Erstattung gebucht",
      description: "Die Abrechnung ist abgeschlossen.",
    },
    widget: {
      consequence:
        "Bucht den Erstattungsbetrag von den Verbindlichkeiten gegenüber Mitarbeitern an die Bank und schließt die Abrechnung.",
      submit: "Erstatten",
    },
  },
  cancel: {
    title: "Abrechnung stornieren",
    titleShort: "Stornieren",
    description:
      "Eine noch nicht gebuchte Abrechnung stornieren. Eine gebuchte Abrechnung wird per Stornobuchung korrigiert.",
    success: {
      title: "Abrechnung storniert",
      description: "Die Abrechnung bleibt als storniert in der Liste.",
    },
    widget: {
      consequence: "Die Abrechnung wird geschlossen, es wird nichts gebucht.",
      submit: "Abrechnung stornieren",
    },
  },
  widget: {
    back: "Zurück",
    loading: "Spesenabrechnungen werden geladen…",
    retry: "Erneut versuchen",
    noCompany: "Legen Sie zuerst ein Unternehmen an oder treten Sie einem bei.",
    newReport: "Neue Abrechnung",
    allReports: "Alle Abrechnungen",
    openReport: "Abrechnung öffnen",
    empty: "Noch keine Spesenabrechnungen.",
    reimbursementTitle: "Auslagenerstattung für Mitarbeiter",
    useBillsHint:
      "Erfassen Sie Belege und Rechnungen für betriebliche Einkäufe unter Eingangsrechnungen.",
    addEmployeeHint:
      "Legen Sie einen aktiven Mitarbeiter an, bevor Sie eine Auslagenerstattung erfassen.",
    linkEmployeeHint:
      "Bitten Sie Ihren Firmenadministrator, Ihr Benutzerkonto mit einem aktiven Mitarbeiter zu verknüpfen, damit Sie eine Abrechnung einreichen können.",
    recordBill: "Eingangsrechnung erfassen",
    openEmployees: "Mitarbeiter öffnen",
    emptyHint: "Abrechnung anlegen, Belege erfassen, einreichen.",
    nothingToApprove: "Nichts wartet auf Ihre Genehmigung.",
    nothingToPost: "Keine genehmigten Abrechnungen zum Buchen.",
    nothingToReimburse: "Niemand wartet auf eine Erstattung.",
    select: "Abrechnung öffnen",
    edit: "Bearbeiten",
    addLine: "Ausgabe erfassen",
    removeLine: "Entfernen",
    submit: "Einreichen",
    approve: "Genehmigen",
    refuse: "Ablehnen",
    post: "Buchen",
    reimburse: "Erstatten",
    cancel: "Abrechnung stornieren",
    openJournal: "Buchungssatz",
    openPayment: "Zahlungsbuchung",
    openEmployee: "Mitarbeiter",
    details: "Abrechnung",
    amounts: "Beträge",
    accounting: "Buchhaltung",
    noLines: "Noch keine Ausgaben. Erfassen Sie den ersten Beleg.",
    noValue: "Nicht angegeben",
    colDate: "Datum",
    colDescription: "Beschreibung",
    colAccount: "Konto",
    colPaidBy: "Bezahlt von",
    colTax: "USt",
    colAmount: "Betrag",
    refusedTitle: "Abgelehnt",
    receiptsMissing:
      "Hängen Sie unter „Dateien“ mindestens einen Beleg an, bevor Sie einreichen.",
    blocked: "Dieser Schritt ist für diese Abrechnung gerade nicht möglich.",
  },
  errors: {
    validation: {
      title: "Eingaben prüfen",
      description: "Einige Felder fehlen oder sind ungültig.",
    },
    network: {
      title: "Verbindungsproblem",
      description: "Der Server ist nicht erreichbar. Versuchen Sie es erneut.",
    },
    unauthorized: {
      title: "Anmelden",
      description: "Melden Sie sich an, um mit Spesenabrechnungen zu arbeiten.",
    },
    forbidden: {
      title: "Nicht erlaubt",
      description: "Ihre Rolle im Unternehmen erlaubt das nicht.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Diese Spesenabrechnung existiert nicht oder Sie haben keinen Zugriff darauf.",
    },
    server: {
      title: "Serverfehler",
      description: "Bei uns ist etwas schiefgelaufen. Versuchen Sie es erneut.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas Unerwartetes ist passiert. Versuchen Sie es erneut.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichern oder verwerfen Sie zuerst Ihre Änderungen.",
    },
    conflict: {
      title: "Gerade nicht möglich",
      description:
        "Die Abrechnung wurde inzwischen geändert. Laden Sie neu und versuchen Sie es erneut.",
    },
    notSelfService:
      "Sie können nur Ihre eigenen Spesenabrechnungen bearbeiten.",
    selfApproval:
      "Ihre eigene Spesenabrechnung können Sie weder genehmigen noch ablehnen.",
    notApprover:
      "Über diese Abrechnung entscheiden nur die Führungskraft des Mitarbeiters, ein Inhaber oder ein Admin.",
    notFinance: "Das dürfen nur Inhaber, Admins oder Buchhalter.",
    wrongStatus:
      "Die Abrechnung hat den Status {{status}}. Dieser Schritt ist gerade nicht möglich.",
    notEditable:
      "Positionen lassen sich nur ändern, solange die Abrechnung ein Entwurf oder abgelehnt ist.",
    noLines: "Erfassen Sie zuerst mindestens eine Ausgabe.",
    receiptMissing: "Hängen Sie vor dem Einreichen mindestens einen Beleg an.",
    refuseReason: "Geben Sie an, warum Sie die Abrechnung ablehnen.",
    noEmployee:
      "Bitte wählen Sie aus, wessen Auslagen das sind. Für eigene Auslagen muss Ihr Login unter Mitarbeiter mit Ihnen verknüpft sein.",
    employeeInvalid: "Dieser Mitarbeiter gehört nicht zum Unternehmen.",
    accountInvalid: "Wählen Sie ein aktives Aufwandskonto dieses Unternehmens.",
    dimensionInvalid: "Wählen Sie eine aktive Dimension dieses Unternehmens.",
    projectInvalid: "Wählen Sie ein Projekt dieses Unternehmens.",
    lineNotFound: "Diese Position gehört nicht zur Abrechnung.",
    companyPaidAccountRequired:
      "Einige Positionen hat das Unternehmen bezahlt. Wählen Sie die Karte, das Bank- oder Kassenkonto, über das sie bezahlt wurden.",
    companyPaidAccountInvalid:
      "Wählen Sie ein Bank-, Kassen- oder kurzfristiges Verbindlichkeitskonto dieses Unternehmens.",
    employeePayableMissing:
      "Kein Konto für Verbindlichkeiten gegenüber Mitarbeitern. Legen Sie ein Passivkonto mit dem Untertyp „Verbindlichkeiten gegenüber Mitarbeitern (Auslagen)“ (EMPLOYEE_PAYABLE) an oder setzen Sie ihn bei einem bestehenden Konto.",
    postingReversed:
      "Die Buchung dieser Abrechnung wurde storniert. Buche die Abrechnung erneut, bevor du sie auszahlst.",
    paidBeforePosting:
      "Das Zahlungsdatum liegt vor dem Buchungsdatum {{date}}. Wähle den {{date}} oder ein späteres Datum.",
    periodClosed:
      "Keine offene Buchungsperiode für {{date}}. Öffnen Sie die Periode oder wählen Sie ein anderes Datum.",
    posting:
      "Der Buchungssatz konnte nicht gebucht werden. Prüfen Sie die Konten und bei Fremdwährung den Wechselkurs.",
    nothingToReimburse:
      "Nichts zu erstatten: Das Unternehmen hat alle Positionen bezahlt.",
    bankAccountInvalid:
      "Wählen Sie ein aktives Bank- oder Kassenkonto dieses Unternehmens.",
  },
};
