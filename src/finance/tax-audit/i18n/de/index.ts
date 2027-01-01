import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Buchhaltung",
  title: "Betriebsprüfung",
  titleShort: "Betriebsprüfung",
  description:
    "Alles, was das Finanzamt bei der Prüfung eines Geschäftsjahres verlangt: die Daten für sein Prüfprogramm, ein Entwurf der Verfahrensdokumentation und was du vorher klären solltest.",
  company: "Firma",
  year: "Beginn des Geschäftsjahres",
  from: "Von",
  to: "Bis",
  checksTitle: "Vor der Prüfung klären",
  checksHint:
    "Diese Punkte kommen in jeder Prüfung zur Sprache. 0 heißt: geprüft und in Ordnung.",
  notesTitle: "Gut zu wissen",
  none: "Nichts gefunden",
  show: "Anzeigen",
  back: "Zurück",
  invoiceGaps: "Fehlende Rechnungsnummern",
  invoiceGapsHint:
    "Kläre, was mit jeder Nummer passiert ist, und schreib es auf.",
  invoiceRepeats: "Doppelte Rechnungsnummern",
  invoiceRepeatsHint:
    "Jede Nummer darf es nur einmal geben. Storniere eine der beiden Rechnungen.",
  entryGaps: "Fehlende Buchungsnummern",
  entryGapsHint: "Schreib auf, warum es zu der Nummer keine Buchung gibt.",
  unbalanced: "Buchungen, die nicht aufgehen",
  unbalancedHint:
    "Soll und Haben sind verschieden. Nimm die Buchung zurück und buche sie neu.",
  billsWithoutOriginal: "Gebuchte Eingangsrechnungen ohne Datei",
  billsWithoutOriginalHint: "Lade die erhaltene Rechnung beim Beleg hoch.",
  drafts: "Noch nicht festgeschriebene Buchungen",
  draftsHint:
    "Schreib sie fest oder lösche sie. In den Prüfungsdaten fehlen sie.",
  openPeriods: "Noch offene Monate",
  openPeriodsHint: "Schließ sie ab, damit niemand aus Versehen hineinbucht.",
  lateEntries: "Spät gebucht",
  lateEntriesHint:
    "Erst nach dem Ende des Folgemonats gebucht. Ein Prüfer kann nach dem Grund fragen.",
  corrections: "Stornierte Buchungen",
  correctionsHint:
    "Beide Buchungen bleiben in den Büchern und verweisen aufeinander.",
  reopened: "Wieder geöffnete Monate",
  reopenedHint: "In den Daten steht, wer es wann und warum getan hat.",
  tillSales: "Buchungen aus der Kasse",
  tillSalesHint:
    "Die Kasse hier hat keine zertifizierte Sicherheitseinrichtung (TSE) und keinen DSFinV-K-Export. Der Prüfer braucht zusätzlich die Daten deiner zertifizierten Kasse.",
  dataTitle: "Daten für die Prüfung",
  dataHint:
    "Ein ZIP mit Konten, Buchungen, Rechnungen, Belegen, Zeiträumen und Kassenbuch des Geschäftsjahres. Die index.xml beschreibt jede Datei für das Prüfprogramm des Finanzamts. Du übergibst sie selbst.",
  dataButton: "Daten herunterladen",
  documentationTitle: "Verfahrensdokumentation",
  documentationHint:
    "Ein Entwurf mit den Einstellungen deiner Firma. Gelbe Stellen füllst du aus. Lass ihn von deiner Steuerberatung lesen.",
  documentationButton: "Entwurf herunterladen",
  preparing: "Wird erstellt …",
  ready: "Die Datei liegt in deinen Downloads.",
  download: "Noch einmal herunterladen",
  filename: "Datei",
  part: "Was erstellt wird",
  exportTitle: "Dateien für die Betriebsprüfung erstellen",
  exportDescription:
    "Erstellt die Daten eines Geschäftsjahres für eine deutsche Betriebsprüfung oder den Entwurf der Verfahrensdokumentation.",
  unsupported:
    "Finanzämter in diesem Land nutzen das deutsche Prüfformat nicht. Übergib stattdessen das Journal als Datei.",
  openJournalExport: "Journal-Export öffnen",
  tooMany:
    "Dieses Jahr hat zu viele Buchungen für eine Datei. Schreib dem Support, wir exportieren es in Teilen.",
  errorInvalid: "Bitte prüfe deine Eingaben.",
  errorForbidden: "Dafür brauchst du in dieser Firma die Rolle Buchhaltung.",
  errorNotFound: "Diese Firma gibt es nicht.",
  errorServer: "Das hat nicht geklappt. Bitte versuch es noch einmal.",
  errorUnsaved: "Du hast ungespeicherte Änderungen.",
};
