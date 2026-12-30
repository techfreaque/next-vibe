import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Eröffnungsbilanz (bisherige Kontostände)",
  title: "Eröffnungsbilanz (bisherige Kontostände)",
  description:
    "Übernimm Salden und offene Posten aus deinem bisherigen System. Du erhältst eine Eröffnungsbuchung zum Stichtag und kannst offene Rechnungen sofort bezahlen.",
  bank: {
    title: "Bankstand eintragen",
    help: "Trag das Geld ein, das du selbst in den Laden gesteckt hast und das schon auf der Bank liegt. Übernimmst du eine bestehende Buchhaltung, verwende den vollständigen Import.",
    account: "Bankkonto",
    funding: "Wie kam das Geld in deine Firma?",
    fundingHelp:
      "Wähle, ob du das Geld bei der Gründung zugesagt oder zusätzlich eingezahlt hast.",
    foundingMoney: "Bei der Gründung zugesagtes Geld ({{account}})",
    additionalMoney: "Zusätzlich eingezahltes eigenes Geld ({{account}})",
    ownerFunds: "Eigenes Geld eingezahlt ({{account}})",
    chooseFunding: "Wähle die Art der Einzahlung",
    chooseAccount: "Wähle dein Bankkonto",
    amount: "Betrag auf der Bank",
    amountError: "Gib einen Betrag über null ein, zum Beispiel 125,50.",
    date: "Stand vom",
    dateError: "Gib an, für welchen Tag der Betrag gilt.",
    save: "Bankstand speichern",
    saved: "Dein Bankstand von {{amount}} ist gespeichert.",
    next: "Trag als Nächstes ein, welche Waren du schon im Laden hast. Danach kannst du deine erste Rechnung schreiben.",
    stock: "Warenbestand eintragen",
    loadError: "Die Bankkonten konnten nicht geladen werden",
    retry: "Erneut versuchen",
    unavailable: "Die Bank ist noch nicht eingerichtet",
    unavailableHint:
      "Bereite zuerst deine Buchhaltung vor. Danach kannst du den Betrag auf der Bank eintragen.",
    fullImport: "Alte Kontostände und offene Rechnungen übernehmen",
  },
  previewTitle: "Eröffnungsbilanz prüfen",
  previewDescription:
    "Die Vorschau gleicht Saldenliste und offene Posten mit deinem Kontenplan ab. Sie speichert nichts.",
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
    help: "Trag für jedes Konto den Saldo vom Tag vor dem Start ein. Bank, Forderungen und andere Vermögenswerte stehen meist im Soll, Darlehen, Verbindlichkeiten und Eigenkapital im Haben. Beide Spalten müssen dieselbe Summe ergeben.",
    account: "Konto",
    chooseAccount: "Konto wählen",
    noAccounts:
      "Es gibt noch keine bebuchbaren Konten. Lege zuerst deinen Kontenplan an.",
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
    notReady: "Behebe diese Fehler vor dem Buchen",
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
    help: "Die Eröffnungsbuchung ist storniert und die importierten Belege sind ungültig. Du kannst den Import wiederholen.",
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
      "Dieses Konto ist ein Sammelkonto oder inaktiv. Wähle ein Konto, auf das du buchen kannst.",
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
      "Für diese Währung fehlt der Kurs zum Vortag des Stichtags. Füge eine Spalte exchangeRate hinzu.",
    itemDuplicate: "Derselbe Beleg steht zweimal in der Datei.",
    itemAccount:
      "Der accountCode ist kein bebuchbares Forderungskonto (Rechnungen) oder Verbindlichkeitenkonto (Eingangsrechnungen).",
    itemAccountRequired:
      "Die Saldenliste verteilt Forderungen oder Verbindlichkeiten auf mehrere Konten. Füge die Spalte accountCode hinzu und gib für jeden Posten das Konto an.",
    itemExists:
      "Ein Beleg mit dieser Nummer existiert in diesem Unternehmen bereits.",
    receivableMismatch:
      "Die offenen Ausgangsrechnungen stimmen nicht mit dem Forderungssaldo der Saldenliste überein.",
    payableMismatch:
      "Die offenen Eingangsrechnungen stimmen nicht mit dem Verbindlichkeitensaldo der Saldenliste überein.",
    reasonRequired: "Gib einen Grund an, wenn du eine Differenz akzeptierst.",
    noReceivableAccount: "Der Kontenplan hat kein bebuchbares Forderungskonto.",
    noPayableAccount:
      "Der Kontenplan hat kein bebuchbares Verbindlichkeitenkonto.",
    noOpenPeriod:
      "Zum Stichtag gibt es keine offene Buchungsperiode. Öffne zuerst die passende Periode.",
    alreadyImported:
      "Für dieses Unternehmen ist bereits eine Eröffnungsbilanz gebucht. Storniere zuerst den früheren Import.",
  },
  errors: {
    validation: "Prüfe die markierten Felder.",
    format:
      "Die Tabelle ließ sich nicht lesen. Prüfe die Kopfzeile und die Trennzeichen.",
    forbidden:
      "Nur Inhaber, Administratoren und Buchhalter dieses Unternehmens dürfen die Eröffnungsbilanz buchen.",
    notFound: "Dieser Import der Eröffnungsbilanz existiert nicht.",
    conflict:
      "Die Eröffnungsbilanz wurde inzwischen geändert. Prüfe sie erneut.",
    server:
      "Die Eröffnungsbilanz ließ sich nicht verarbeiten. Versuch es erneut.",
    confirm: "Bestätige, dass du die Vorschau geprüft hast.",
    notReady: "Behebe die verbleibenden Fehler und prüfe den Import erneut.",
    posting:
      "Die Buchung ist fehlgeschlagen. Prüfe die Konten und die Buchungsperiode.",
    alreadyReversed: "Dieser Import ist bereits storniert.",
    hasPayments:
      "Mindestens ein importierter Beleg hat eine Zahlung oder Gutschrift. Storniere zuerst die Zahlung oder Gutschrift.",
    unsaved: "Du hast ungespeicherte Änderungen.",
  },
};
