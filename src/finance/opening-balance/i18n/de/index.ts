import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Eröffnungsbilanz",
  title: "Eröffnungsbilanz",
  description:
    "Übernehmen Sie Salden und offene Posten aus Ihrem bisherigen System. Eine Eröffnungsbuchung zum Stichtag, die offenen Rechnungen sind sofort zahlbar.",
  previewTitle: "Eröffnungsbilanz prüfen",
  previewDescription:
    "Gleicht Saldenliste und offene Posten mit Ihrem Kontenplan ab. Es wird nichts gespeichert.",
  applyTitle: "Eröffnungsbilanz buchen",
  applyDescription:
    "Bucht die Eröffnungsbuchung und legt die offenen Ausgangs- und Eingangsrechnungen in einem Schritt an.",
  reverseTitle: "Eröffnungsbilanz stornieren",
  reverseDescription:
    "Storniert die Eröffnungsbuchung und die importierten Rechnungen. Nur möglich, solange auf keine davon eine Zahlung gebucht ist.",
  company: "Unternehmen",
  goLiveDate: "Stichtag der Umstellung",
  goLiveHelp:
    "Erster Buchungstag in diesem System. Die Saldenliste enthält die Salden zum Ende des Vortags.",
  trialBalance: "Saldenliste",
  trialBalanceHelp:
    "Eine Zeile pro Konto: accountCode, debit, credit. CSV mit Komma, Semikolon oder Tab als Trennzeichen oder ein JSON-Array.",
  openItems: "Offene Posten",
  openItemsHelp:
    "Unbezahlte Ausgangs- und Eingangsrechnungen am Vortag des Stichtags. Leer lassen, wenn es keine gibt.",
  acceptDifference: "Abstimmungsdifferenz akzeptieren",
  acceptDifferenceHelp:
    "Trotzdem buchen, obwohl die offenen Posten nicht mit dem Saldo der Forderungen oder Verbindlichkeiten übereinstimmen.",
  differenceReason: "Begründung der Differenz",
  confirmed: "Ich habe die Vorschau geprüft",
  confirm: "Eröffnungsbilanz buchen",
  check: "Prüfen",
  cancel: "Abbrechen",
  file: "Datei laden",
  editor: {
    manual: "Salden eingeben",
    paste: "Datei einfügen oder hochladen",
    help: "Tragen Sie für jedes Konto den Saldo vom Tag vor dem Start ein. Bank, Forderungen und andere Vermögenswerte stehen meist im Soll, Darlehen, Verbindlichkeiten und Eigenkapital im Haben. Beide Spalten müssen dieselbe Summe ergeben.",
    account: "Konto",
    chooseAccount: "Konto wählen",
    noAccounts:
      "Noch keine bebuchbaren Konten. Legen Sie zuerst Ihren Kontenplan an.",
    addRow: "Konto hinzufügen",
    remove: "Zeile entfernen",
    balanced: "Soll und Haben stimmen überein",
  },
  template: {
    title: "Dateiformat",
    help: "Dezimaltrennzeichen . oder , verwenden, keine Tausendertrennzeichen. Datumsangaben als YYYY-MM-DD. Die englischen Spaltennamen beibehalten.",
    trialBalance: "Vorlage Saldenliste herunterladen",
    openItems: "Vorlage offene Posten herunterladen",
  },
  preview: {
    label: "Prüfergebnis",
    ready: "Bereit zum Buchen",
    notReady: "Beheben Sie vor dem Buchen die folgenden Fehler",
    alreadyApplied:
      "Genau dieser Import ist bereits gebucht. Erneutes Buchen liefert den bestehenden Import zurück.",
    accounts: "Konten",
    items: "Offene Posten",
    totals: "Summen",
    debit: "Soll",
    credit: "Haben",
    difference: "Differenz",
    accountCode: "Konto",
    accountName: "Bezeichnung",
    type: "Art",
    partner: "Geschäftspartner",
    partnerMatched: "Einem bestehenden Kontakt zugeordnet",
    partnerNew: "Kein passender Kontakt: Name bleibt auf dem Beleg",
    documentNumber: "Belegnummer",
    issueDate: "Belegdatum",
    dueDate: "Fällig",
    openAmount: "Offen",
    functionalAmount: "In Hauswährung",
    exchangeRate: "Kurs",
    receivable: "Forderungen",
    payable: "Verbindlichkeiten",
    ledger: "Saldenliste",
    itemsTotal: "Offene Posten",
    row: "Zeile",
    importKey: "Importschlüssel",
  },
  itemType: {
    INVOICE: "Ausgangsrechnung",
    BILL: "Eingangsrechnung",
  },
  receipt: {
    label: "Eröffnungsbilanz gebucht",
    help: "Die Eröffnungsbuchung ist gebucht. Die offenen Posten lassen sich wie jeder andere Beleg bezahlen, ausgleichen und mahnen.",
    entry: "Eröffnungsbuchung",
    invoices: "Ausgangsrechnungen",
    bills: "Eingangsrechnungen",
    alreadyApplied: "Bereits gebucht: Das ist der bestehende Import.",
  },
  imports: {
    label: "Importe",
    empty: "Für dieses Unternehmen ist noch keine Eröffnungsbilanz gebucht.",
    goLive: "Stichtag",
    entry: "Eröffnungsbuchung",
    reversal: "Stornobuchung",
    documents: "Belege",
    debitTotal: "Summe Soll",
    reason: "Akzeptierte Differenz",
  },
  status: {
    posted: "Gebucht",
    reversed: "Storniert",
  },
  result: {
    label: "Storno",
    help: "Die Eröffnungsbuchung ist storniert, die importierten Belege sind ungültig. Sie können erneut importieren.",
    entry: "Stornobuchung",
    voidedInvoices: "Stornierte Rechnungen",
    removedBills: "Stornierte Eingangsrechnungen",
  },
  importId: "Import",
  reverseConfirm: "Import stornieren",
  reverseWarning:
    "Damit werden die Eröffnungsbuchung und alle importierten Rechnungen storniert.",
  issues: {
    amount:
      "Betrag ist keine gültige, nicht negative Zahl mit höchstens zwei Nachkommastellen.",
    unknownAccount: "Diese Kontonummer gibt es im Kontenplan nicht.",
    notPostable:
      "Dieses Konto ist ein Sammel- oder inaktives Konto. Buchen Sie auf ein bebuchbares Konto.",
    emptyTrialBalance:
      "Die Saldenliste braucht mindestens zwei Konten mit Saldo.",
    unbalanced: "Soll- und Habensumme weichen voneinander ab.",
    itemType: "Art muss INVOICE oder BILL sein.",
    itemFields:
      "Name des Geschäftspartners und Belegnummer sind Pflichtfelder.",
    itemDate:
      "Das Belegdatum muss ein gültiges Datum vor dem Stichtag sein. Das Fälligkeitsdatum muss gültig oder leer sein.",
    itemCurrency: "Diese Währung wird nicht unterstützt.",
    itemRate:
      "Für diese Währung fehlt der Kurs zum Vortag des Stichtags. Ergänzen Sie eine Spalte exchangeRate.",
    itemDuplicate: "Derselbe Beleg steht zweimal in der Datei.",
    itemAccount:
      "Der accountCode ist kein bebuchbares Forderungskonto (Rechnungen) oder Verbindlichkeitenkonto (Eingangsrechnungen).",
    itemAccountRequired:
      "Die Saldenliste verteilt Forderungen oder Verbindlichkeiten auf mehrere Konten. Ergänzen Sie die Spalte accountCode und geben Sie für jeden Posten das Konto an.",
    itemExists:
      "Ein Beleg mit dieser Nummer existiert in diesem Unternehmen bereits.",
    receivableMismatch:
      "Die offenen Ausgangsrechnungen stimmen nicht mit dem Forderungssaldo der Saldenliste überein.",
    payableMismatch:
      "Die offenen Eingangsrechnungen stimmen nicht mit dem Verbindlichkeitensaldo der Saldenliste überein.",
    reasonRequired:
      "Geben Sie eine Begründung an, wenn Sie eine Differenz akzeptieren.",
    noReceivableAccount: "Der Kontenplan hat kein bebuchbares Forderungskonto.",
    noPayableAccount:
      "Der Kontenplan hat kein bebuchbares Verbindlichkeitenkonto.",
    noOpenPeriod:
      "Zum Stichtag gibt es keine offene Buchungsperiode. Eröffnen Sie zuerst eine.",
    alreadyImported:
      "Für dieses Unternehmen ist bereits eine Eröffnungsbilanz gebucht. Stornieren Sie zuerst diesen Import.",
  },
  errors: {
    validation: "Prüfen Sie die markierten Felder.",
    format:
      "Die Tabelle konnte nicht gelesen werden. Prüfen Sie Kopfzeile und Trennzeichen.",
    forbidden:
      "Nur Inhaber, Administratoren und Buchhalter dieses Unternehmens dürfen die Eröffnungsbilanz buchen.",
    notFound: "Dieser Import der Eröffnungsbilanz existiert nicht.",
    conflict:
      "Die Eröffnungsbilanz wurde zwischenzeitlich geändert. Prüfen Sie erneut.",
    server:
      "Die Eröffnungsbilanz konnte nicht verarbeitet werden. Versuchen Sie es erneut.",
    confirm: "Bestätigen Sie, dass Sie die Vorschau geprüft haben.",
    notReady:
      "Der Import enthält noch Fehler. Prüfen Sie erneut und beheben Sie sie.",
    posting:
      "Die Buchung konnte nicht erfolgen. Prüfen Sie die Konten und die Buchungsperiode.",
    alreadyReversed: "Dieser Import ist bereits storniert.",
    hasPayments:
      "Mindestens ein importierter Beleg hat eine Zahlung oder Gutschrift. Stornieren Sie diese zuerst.",
    unsaved: "Sie haben ungespeicherte Änderungen.",
  },
};
