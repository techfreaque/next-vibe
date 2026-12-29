import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  dates: "{{from}} bis {{through}}",
  asOf: "Stand {{day}}",
  fiscalPeriod: "Buchungsperiode {{period}}",
  comparison: "Vergleich mit {{dates}}",
  comparisonUnavailable: "Keine Vergleichsdaten verfügbar",
  readAt: "Abgerufen am {{time}} (UTC)",
  watermarkUnavailable: "Buchungs- und Prüfstand unbekannt",
  account: "Konto",
  debitCredit: "Soll {{debit}} · Haben {{credit}}",
  ledgerTitle: "Einträge hinter diesem Betrag",
  sortAmount: "Größte zuerst",
  sortDate: "Älteste zuerst",
  included: "Was zählt zur Summe?",
  openEntry: "Eintrag öffnen",
  operatingPopulation:
    "Hier zählt dein laufendes Geschäft. Einträge, mit denen du das Geschäftsjahr abschließt oder einen Abschluss rückgängig machst, bleiben außen vor.",
  postedPopulation:
    "Erfasste Vorgänge, auch wenn du sie rückgängig gemacht hast.",
  originalCurrency:
    "Hier siehst du nur Beträge, die ursprünglich in {{currency}} erfasst wurden.",
  loadingEvidence: "Einträge werden geladen …",
  reconciled: "Summe der Einträge",
  noEntries: "Keine Einträge in diesem Zeitraum",
  originalAmount: "In Originalwährung gebucht: {{amount}}",
  bookedRate: "Gebuchter Wechselkurs {{rate}}",
  mismatch:
    "Die Summe hat sich geändert. Lade die Übersicht neu und öffne diesen Betrag erneut.",
  evidenceUnavailable:
    "Für diesen Betrag konnten wir nicht alle Einträge laden.",
  retryEvidence: "Einträge neu laden",
  profitLossQuestion: "Hat {{company}} Gewinn gemacht?",
  balanceSheetQuestion:
    "Was besitzt {{company}} und was schuldet das Unternehmen?",
  trialBalanceQuestion: "Stimmen Soll und Haben bei {{company}} überein?",
  profit: "Die Erträge lagen über den Aufwendungen.",
  loss: "Die Aufwendungen lagen über den Erträgen.",
  breakEven: "Erträge und Aufwendungen waren gleich hoch.",
  revenueExplanation:
    "Umsätze und sonstige Erträge abzüglich Erstattungen und Stornos.",
  expenseExplanation:
    "Gebuchte Aufwendungen abzüglich Erstattungen und Stornos.",
  balanceMatches:
    "Das Vermögen entspricht der Summe aus Verbindlichkeiten und Eigenkapital.",
  balanceMismatch:
    "Das Vermögen weicht von der Summe aus Verbindlichkeiten und Eigenkapital ab. Prüfe die Buchungen.",
  trialMatches: "Die Soll- und Habensummen stimmen überein.",
  trialMismatch:
    "Die Soll- und Habensummen weichen voneinander ab. Prüfe die Buchungen.",
  tabProfitLoss: "Gewinn und Verlust (GuV)",
  tabBalanceSheet: "Bilanz",
  tabTrialBalance: "Summen- und Saldenliste",
  statementSwitcherLabel: "Buchhaltungsberichte",
  postingSourcesTitle: "Woher die Buchungen kommen",
  sourceAutoPayments: "Automatisch aus Zahlungen: {{count}}",
  sourceSupplierBills: "Eingangsrechnungen: {{count}}",
  sourceManual: "Manuelle Buchungen: {{count}}",
  sourceNeedsReview: "Zu prüfen: {{count}}",
  sourceNonePosted: "Noch 0 gebucht",
  emptyNextStepsTitle: "Noch keine Buchungen in diesem Zeitraum",
  emptyNextStepsDetail:
    "Buchungen erscheinen hier automatisch aus Zahlungen, Eingangsrechnungen, Bankimporten und manuellen Buchungen.",
  actionRecordBill: "Eingangsrechnung erfassen",
  actionImportBank: "Kontoauszug importieren",
  actionSwitchYtd: "Auf laufendes Jahr wechseln",
  noPostingsAnswer:
    "Für {{company}} wurden in diesem Zeitraum keine Erlöse oder Aufwendungen gebucht.",
  noRevenueEntries: "Keine Erlösbuchungen in diesem Zeitraum.",
  noExpenseEntries: "Keine Aufwandsbuchungen in diesem Zeitraum.",
  zeroEntriesHint: "0 Buchungen",
  accountCountHint: {
    one: "{{count}} Konto",
    few: "{{count}} Konten",
    many: "{{count}} Konten",
    other: "{{count}} Konten",
  },
  openJournal: "Journal öffnen",
  reviewFlag: "Zu prüfen",
  priorPeriodHeader: "Vorperiode ({{dates}})",
  samePeriodLastYear: "Gleicher Zeitraum im Vorjahr: {{amount}}",
  samePeriodLastMonth: "Gleicher Zeitraum im Vormonat: {{amount}}",
  sameDateLastYear: "Gleicher Stichtag im Vorjahr: {{amount}}",
};
