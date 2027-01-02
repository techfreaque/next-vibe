import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    openRepaymentsByEmployee: "Geschuldet je Mitarbeiter",
    openRepaymentsTotal: "Mitarbeitern geschuldet",
  },
  category: "Auslagen und Reisen",
  tags: {
    expenses: "Auslagen",
  },
  enums: {
    reportStatus: {
      draft: "Entwurf",
      submitted: "Eingereicht",
      approved: "Genehmigt",
      refused: "Abgelehnt",
      posted: "In den Büchern erfasst",
      paid: "Zurückgezahlt",
      cancelled: "Storniert",
    },
    paidBy: {
      employee: "Privat bezahlt (Geld zurück)",
      company: "Unternehmen",
    },
    reportScope: {
      openRepayments: "Noch zurückzuzahlen",
      all: "Alle Abrechnungen",
      mine: "Meine Auslagen",
      toApprove: "Wartet auf dich",
      toPost: "Für die Bücher erfassen",
      toReimburse: "Bereit zur Rückzahlung",
    },
  },
  fields: {
    companyId: {
      label: "Unternehmen",
      description: "Das Unternehmen, zu dem die Auslagen gehören.",
    },
    reportId: {
      label: "Auslage",
      description: "Die Auslage, die geöffnet wird.",
    },
    lineId: {
      label: "Ausgabe",
      description: "Die Position, die entfernt wird.",
    },
    employeeId: {
      label: "Mitarbeiter",
      description:
        "Wer hat das Geld ausgelegt? Lass das Feld leer, wenn du für dich selbst abrechnest.",
      placeholder: "Mitarbeiter auswählen",
    },
    employeeFilter: {
      description: "Nur Abrechnungen dieses Mitarbeiters.",
    },
    title: {
      label: "Wofür hast du bezahlt?",
      description: "Zum Beispiel eine Taxifahrt zum Kunden.",
      placeholder: "Taxifahrt zum Kunden",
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
      label: "Art der Ausgabe",
      description:
        "Zum Beispiel Fahrt, Essen mit Kunden oder Bürobedarf. Ohne Auswahl zählt es als sonstige Betriebsausgabe.",
      placeholder: "Art der Ausgabe wählen",
    },
    amount: {
      label: "Betrag laut Beleg",
      description: "Trag den vollen Betrag ein, den du bezahlt hast.",
    },
    taxRate: {
      label: "Umsatzsteuer in %",
      description:
        "Steuersatz auf dem Beleg, z. B. 19 oder 7. 0, wenn keine Steuer ausgewiesen ist.",
    },
    paidBy: {
      label: "Bezahlt von",
      description:
        "Wähle privat, wenn du dein eigenes Geld zurückbekommen sollst.",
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
      label: "Datum für die Bücher",
      description:
        "Wähle, unter welchem Datum die Ausgabe in den Büchern steht. Ohne Auswahl gilt heute.",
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
    openAmount: "Noch offen",
    id: "ID",
    count: "Abrechnungen",
    currentPage: "Seite",
    pageSizeApplied: "Pro Seite",
    pageCount: "Seiten",
    selectedCompanyId: "Unternehmen",
    canCreate: "Kann Auslagen erstellen",
    canRecordBills: "Kann Lieferantenrechnungen erfassen",
    canManageEmployees: "Kann Mitarbeiter verwalten",
    canWrite: "Darf bearbeiten",
    reportNumber: "Nummer",
    title: "Ausgabe",
    employeeName: "Mitarbeiter",
    status: "Status",
    currency: "Währung",
    total: "Gesamt",
    taxAmount: "Umsatzsteuer im Betrag",
    netAmount: "Betrag ohne Umsatzsteuer",
    reimbursableTotal: "Privat bezahlt",
    companyPaidTotal: "Vom Unternehmen bezahlt",
    firstExpenseDate: "Datum",
    lineCount: "Positionen",
    submittedAt: "Eingereicht",
    approvedAt: "Genehmigt",
    refusedReason: "Ablehnungsgrund",
    journalEntryNumber: "Eintrag in den Büchern",
    postedAt: "In den Büchern erfasst",
    paymentJournalEntryNumber: "Eintrag zur Rückzahlung",
    paidAt: "Zurückgezahlt",
    createdAt: "Angelegt",
    receiptCount: "Belege",
    receiptsRequired: "Belege erforderlich",
    lines: "Einzelne Ausgaben",
    report: "Auslage",
    canEdit: "Darf bearbeiten",
    canSubmit: "Darf einreichen",
    canDecide: "Darf entscheiden",
    canPost: "Darf buchen",
    canReimburse: "Darf erstatten",
    canCancel: "Darf stornieren",
  },
  create: {
    title: "Auslage erfassen",
    titleShort: "Auslage erfassen",
    description: "Trag ein, was du bezahlt hast, und hänge den Beleg an.",
    success: {
      title: "Abrechnung angelegt",
      description: "Erfasse die Ausgaben und hänge die Belege an.",
    },
    widget: {
      send: "Zur Freigabe senden",
      receiptRequired: "Füge ein Foto oder PDF vom Beleg hinzu.",
      forWhom: "Wer hat bezahlt?",
      forMe: "Ich selbst",
      receipt: "Beleg",
      more: "Mehr",
      titleHelp: "Schreib kurz, wofür du bezahlt hast.",
      amountHelp: "Gib einen Betrag von mindestens 0,01 ein.",
      taxHelp: "Gib einen Steuersatz von 0 bis 100 % ein.",
      receiptTooLarge: "Wähle eine kleinere Datei.",
      receiptUnreadable: "Wähle ein lesbares Foto oder eine PDF-Datei.",
      savedAmount: "{{amount}} als Entwurf gespeichert",
      trip: "Dienstreise",
      saveReceipt: "Beleg speichern",
      savedForTrip:
        "Der Beleg liegt bei der Reise. Er wird zusammen mit den Pauschalen ausgezahlt, sobald du die Reise abrechnest.",
      savedReady:
        "Dein Beleg ist dabei. Du kannst die Auslage jetzt einreichen.",
      savedNeedsAmount:
        "Dein Beleg ist dabei. Trag den Betrag ein, bevor du die Auslage einreichst.",
      savedNeedsReceipt: "Hänge den Beleg an, bevor du die Auslage einreichst.",
      submit: "Entwurf speichern",
      tripTitle: "Beleg zur Reise hinzufügen",
    },
  },
  list: {
    title: "Auslagen",
    titleShort: "Auslagen",
    description:
      "Reiche Belege ein, genehmige Auslagen und sieh, wem die Firma noch Geld schuldet.",
    success: {
      title: "Abrechnungen geladen",
      description: "Die Auslagen werden angezeigt.",
    },
  },
  get: {
    title: "Auslage",
    titleShort: "Abrechnung",
    description:
      "Eine Auslage mit Positionen, Belegen, Genehmigung und Buchungen.",
    success: {
      title: "Abrechnung geladen",
      description: "Die Auslage wird angezeigt.",
    },
  },
  update: {
    title: "Auslage bearbeiten",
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
        "Öffne die Abrechnung und wähle die Ausgabe aus, die du entfernen möchtest.",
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
      description: "Deine Auslage wartet auf Genehmigung.",
    },
    widget: {
      consequence:
        "Reiche die Auslage zur Prüfung ein. Wenn sie zurückkommt, kannst du sie ändern.",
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
      description:
        "Als Nächstes kommt die Abrechnung in die Bücher. Eine Rückzahlung steht noch aus, wenn jemand privat bezahlt hat.",
    },
    widget: {
      approvedFor: "{{amount}} für {{name}} sind freigegeben.",
      consequence:
        "Prüfe, wer bezahlt hat und wie viel Geld zurückgezahlt werden muss.",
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
        "Der Mitarbeiter erhält die Abrechnung mit deiner Begründung zurück.",
      submit: "Ablehnen",
    },
  },
  post: {
    title: "Auslage in den Büchern erfassen",
    titleShort: "In den Büchern erfassen",
    description:
      "Trag die genehmigte Ausgabe in die Bücher ein. Privat bezahltes Geld bleibt zur Rückzahlung offen.",
    success: {
      title: "Abrechnung gebucht",
      description:
        "Die Auslage steht in den Büchern. Privat bezahltes Geld kannst du jetzt als zurückgezahlt erfassen.",
    },
    widget: {
      consequence:
        "Die Auslage erscheint in den Büchern. Wer privat bezahlt hat, bekommt das Geld in einem eigenen Schritt zurück.",
      companyPaidHint:
        "Einige Positionen hat das Unternehmen bezahlt. Wähle das Karten-, Bank- oder Kassenkonto.",
      submit: "In den Büchern erfassen",
    },
  },
  reimburse: {
    title: "Auslagen erstatten",
    titleShort: "Rückzahlung erfassen",
    description:
      "Halte fest, von welchem Konto du das Geld zurückgezahlt hast.",
    success: {
      title: "Rückzahlung erfasst",
      description: "Die Abrechnung ist abgeschlossen.",
    },
    widget: {
      consequence:
        "Erfasse die Rückzahlung, nachdem du das Geld überwiesen oder ausgezahlt hast.",
      submit: "Rückzahlung erfassen",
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
  repayment: {
    mark: "Als bezahlt markieren",
    explain:
      "Markiere den Betrag erst, wenn du ihn überwiesen oder ausgezahlt hast. Das Datum wird gespeichert. Den Eintrag für die Bücher kannst du getrennt erfassen.",
    marked: "Als bezahlt markiert",
    markedDescription: "Die Zahlung ist vermerkt.",
    markedAmount: "{{amount}} für {{name}} sind als bezahlt markiert.",
    changed:
      "Der offene Betrag hat sich geändert. Öffne die Liste erneut und prüfe den neuen Betrag.",
    book: "Zahlung in den Büchern erfassen",
  },
  widget: {
    unnamedApprover:
      "Jemand mit Freigaberecht kann den Beleg prüfen. Frag in deiner Firma, wer die Auslagen freigibt.",
    approvers: "Wer kann genehmigen?",
    approverNames: "Diese Auslage kann von {{names}} genehmigt werden.",
    noApprover:
      "Zurzeit kann niemand anderes diese Auslage genehmigen. Bitte darum, dass dein Unternehmen einer weiteren Person das Recht zur Genehmigung gibt.",
    manageApprovers: "Zugriff im Unternehmen verwalten",
    approvalQueue:
      "Hier siehst du die Auslagen, die du genehmigen kannst. Deine eigenen findest du unter „{{mine}}“.",
    back: "Zurück",
    loading: "Auslagen werden geladen…",
    retry: "Erneut versuchen",
    noCompany: "Lege zuerst ein Unternehmen an oder tritt einem bei.",
    newReport: "Auslage erfassen",
    allReports: "Alle Abrechnungen",
    openReport: "Auslage öffnen",
    empty: "Noch keine Auslagen.",
    reimbursementTitle: "Auslagenerstattung für Mitarbeiter",
    useBillsHint:
      "Erfasse Belege und Rechnungen für betriebliche Einkäufe unter „Eingangsrechnungen“.",
    addEmployeeHint:
      "Lege einen aktiven Mitarbeiter an, bevor du eine Auslagenerstattung erfasst.",
    linkEmployeeHint:
      "Bitte deinen Firmenadmin, dein Benutzerkonto mit einem aktiven Mitarbeiter zu verknüpfen. Dann kannst du eine Abrechnung einreichen.",
    recordBill: "Eingangsrechnung erfassen",
    openEmployees: "Mitarbeiter öffnen",
    emptyHint: "Abrechnung anlegen, Belege erfassen, einreichen.",
    nothingToApprove: "Keine Abrechnung wartet auf deine Genehmigung.",
    nothingToPost: "Du hast keine genehmigten Auslagen für die Bücher.",
    nothingToReimburse: "Für diese Auswahl ist kein Geld zurückzuzahlen.",
    select: "Auslage öffnen",
    edit: "Bearbeiten",
    addLine: "Ausgabe erfassen",
    removeLine: "Entfernen",
    submit: "Einreichen",
    approve: "Genehmigen",
    refuse: "Ablehnen",
    post: "In den Büchern erfassen",
    reimburse: "Rückzahlung erfassen",
    cancel: "Abrechnung stornieren",
    openJournal: "Eintrag in den Büchern",
    openPayment: "Eintrag zur Rückzahlung",
    openEmployee: "Mitarbeiter",
    details: "Abrechnung",
    amounts: "Beträge",
    accounting: "Buchhaltung",
    noLines: "Trag zuerst ein, wofür und wie viel du bezahlt hast.",
    noValue: "Nicht angegeben",
    colDate: "Datum",
    colDescription: "Beschreibung",
    colAccount: "Art der Ausgabe",
    colPaidBy: "Bezahlt von",
    colTax: "Umsatzsteuer",
    colAmount: "Betrag",
    refusedTitle: "Abgelehnt",
    receiptsMissing:
      "Hänge einen Beleg an. Danach kannst du die Auslage einreichen.",
    blocked: "Dieser Schritt ist für diese Abrechnung gerade nicht möglich.",
  },
  errors: {
    validation: {
      title: "Eingaben prüfen",
      description: "Einige Felder fehlen oder sind ungültig.",
    },
    network: {
      title: "Verbindungsproblem",
      description: "Der Server ist nicht erreichbar. Versuch es erneut.",
    },
    unauthorized: {
      title: "Anmelden",
      description: "Melde dich an, um mit Auslagen zu arbeiten.",
    },
    forbidden: {
      title: "Nicht erlaubt",
      description: "Deine Rolle im Unternehmen erlaubt das nicht.",
    },
    notFound: {
      title: "Nicht gefunden",
      description:
        "Die Abrechnung existiert nicht oder du hast keinen Zugriff darauf.",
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
        "Die Abrechnung wurde inzwischen geändert. Lade die Seite neu und versuch es erneut.",
    },
    notSelfService: "Du kannst nur deine eigenen Auslagen bearbeiten.",
    selfApproval:
      "Deine eigene Auslage kannst du weder genehmigen noch ablehnen.",
    notApprover:
      "Über diese Abrechnung entscheiden nur die Führungskraft des Mitarbeiters, ein Inhaber oder ein Admin.",
    notFinance: "Das dürfen nur Inhaber, Admins oder Buchhalter.",
    wrongStatus:
      "Die Abrechnung hat den Status {{status}}. Dieser Schritt ist gerade nicht möglich.",
    notEditable:
      "Positionen lassen sich nur ändern, solange die Abrechnung ein Entwurf oder abgelehnt ist.",
    noLines: "Erfasse zuerst mindestens eine Ausgabe.",
    receiptMissing: "Hänge vor dem Einreichen mindestens einen Beleg an.",
    refuseReason: "Gib an, warum du die Abrechnung ablehnst.",
    noEmployee:
      "Wähle die Person aus, die das Geld ausgelegt hat. Für eigene Auslagen muss dein Benutzerkonto unter „Mitarbeiter“ mit deinem Eintrag verknüpft sein.",
    employeeInvalid: "Dieser Mitarbeiter gehört nicht zum Unternehmen.",
    accountInvalid:
      "Wähle eine Art der Ausgabe, die dein Unternehmen noch verwendet.",
    dimensionInvalid:
      "Wähle eine Abteilung oder ein Projekt, das dein Unternehmen noch verwendet.",
    projectInvalid: "Wähle ein Projekt dieses Unternehmens.",
    lineNotFound: "Diese Position gehört nicht zur Abrechnung.",
    companyPaidAccountRequired:
      "Einige Positionen hat das Unternehmen bezahlt. Wähle das Karten-, Bank- oder Kassenkonto, über das die Zahlung lief.",
    companyPaidAccountInvalid:
      "Wähle ein Bank-, Kassen- oder kurzfristiges Verbindlichkeitskonto dieses Unternehmens.",
    employeePayableMissing:
      "In den Büchern fehlt ein Konto für Geld, das die Firma ihren Mitarbeitern schuldet. Richte in der Buchhaltung ein Konto mit der Art „Verbindlichkeiten gegenüber Mitarbeitern (Auslagen)“ ein oder wähle diese Art für ein bestehendes Konto.",
    postingReversed:
      "Die Buchung dieser Abrechnung wurde storniert. Erfasse die Auslage erneut in den Büchern, bevor du die Rückzahlung einträgst.",
    paidBeforePosting:
      "In den Büchern steht die Auslage unter dem {{date}}. Die Rückzahlung darf nicht davor liegen. Wähle den {{date}} oder ein späteres Datum.",
    periodClosed:
      "Der Zeitraum für den {{date}} ist in den Büchern geschlossen. Wähle ein anderes Datum oder öffne den Zeitraum.",
    posting:
      "Die Buchung ist fehlgeschlagen. Prüfe die Konten und bei Fremdwährung auch den Wechselkurs.",
    nothingToReimburse:
      "Nichts zu erstatten: Das Unternehmen hat alle Positionen bezahlt.",
    bankAccountInvalid:
      "Wähle ein aktives Bank- oder Kassenkonto dieses Unternehmens.",
    tripCurrency:
      "Belege dieser Reise zählen in {{currency}}. Trag den Betrag ein, der dir in {{currency}} abgebucht wurde.",
  },
  trip: {
    belongs: "Belege der Reise nach {{destination}}",
    sentTogether:
      "Sie warten hier, bis die Reise abgerechnet ist. Dann kommen die Pauschalen dazu und alles geht zusammen raus.",
    open: "Reise öffnen",
    back: "Zurück zur Reise",
    perDiem: "Verpflegungspauschale für die Reise",
    mileage: "Kilometergeld für das eigene Auto",
  },
};
