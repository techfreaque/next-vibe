import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  search: "Vorlagen nach Namen suchen",
  noMatches: "Keine Vorlage passt zu dieser Suche",
  openTemplate: "Gespeicherte Vorlage öffnen",
  chooseTemplate: "Buchungsvorlage auswählen",
  listTitle: "Buchungsvorlagen",
  listDescription:
    "Wählen Sie eine gespeicherte Vorlage für dieses Unternehmen.",
  listSuccess: "Vorlagen geladen",
  detailTitle: "Buchungsvorlage",
  detailDescription:
    "Prüfen Sie die hinterlegten Konten, Beträge und Buchungstexte.",
  detailSuccess: "Vorlage geladen",
  saveTitle: "Als Vorlage speichern",
  saveDescription:
    "Speichern Sie diese Buchungszeilen und Vorgaben für das Unternehmen.",
  saveSuccess: "Vorlage gespeichert",
  contextTitle: "Einstellungen für den Buchungsentwurf",
  contextDescription:
    "Laden Sie die offenen Perioden und bebuchbaren Konten des Unternehmens.",
  contextSuccess: "Buchungseinstellungen geladen",
  loadTemplate: "Vorlage verwenden",
  useInDraft: "Für neuen Entwurf verwenden",
  openEditor: "Buchungsmaske öffnen",
  editorFirst:
    "Erfassen Sie die Buchungszeilen im Entwurf und speichern Sie sie anschließend als Vorlage.",
  reviewDraft:
    "Prüfen und bearbeiten Sie die Angaben, bevor Sie den Entwurf speichern.",
  back: "Zurück",
  empty: "Für dieses Unternehmen gibt es noch keine Buchungsvorlagen.",
  name: "Vorlagenname",
  entryDescription: "Buchungstext",
  memo: "Notiz",
  company: "Unternehmen",
  templateId: "Vorlagen-ID",
  companyId: "Unternehmens-ID",
  page: "Seite",
  pageSize: "Vorlagen pro Seite",
  total: "Vorlagen insgesamt",
  previous: "Zurück",
  next: "Weiter",
  lines: "Buchungszeilen",
  account: "Konto",
  accountId: "Konto-ID",
  side: "Soll oder Haben",
  debit: "Soll",
  credit: "Haben",
  amount: "Vorgabebetrag",
  currency: "Währung",
  lineDescription: "Zeilentext",
  accounts: "Bebuchbare Konten",
  periods: "Offene Perioden",
  periodName: "Periode",
  startDate: "Beginn",
  endDate: "Ende",
  duplicate:
    "Für dieses Unternehmen gibt es bereits eine Vorlage mit diesem Namen.",
  unavailable: "Die Vorlage enthält ein Konto, das nicht mehr bebuchbar ist.",
  scopeChanged:
    "Seit dem Speichern der Vorlage haben sich das Buchführungsland oder die Buchungswährung geändert.",
  currencyMismatch:
    "Erfassen Sie die Vorgabebeträge in der Buchungswährung des Unternehmens.",
  invalidDefaults:
    "Erfassen Sie mindestens zwei gültige Buchungszeilen mit gleicher Soll- und Habensumme.",
  notFound: "Der gesuchte Datensatz wurde nicht gefunden.",
  errors: {
    unauthorized: "Melden Sie sich an, um fortzufahren.",
    validation:
      "Prüfen Sie die Angaben zur Vorlage und versuchen Sie es erneut.",
    forbidden: "Sie haben für dieses Unternehmen keine Berechtigung.",
    server: "Der Vorgang konnte nicht abgeschlossen werden.",
    unknown: "Ein unerwarteter Fehler ist aufgetreten.",
    conflict: "Die Vorlage konnte nicht verwendet oder gespeichert werden.",
    network: "Die Verbindung wurde unterbrochen.",
    notFound: "Der gesuchte Datensatz wurde nicht gefunden.",
    unsaved: "Sie haben ungespeicherte Änderungen.",
  },
};
