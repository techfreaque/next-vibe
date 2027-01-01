import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Umziehen: Daten übernehmen",
  titleShort: "Umzug",
  description:
    "Übernehmen Sie Kunden, Lieferanten und Produkte aus lexoffice, sevdesk oder einer Excel-Liste. Sie sehen jede Zeile, bevor etwas gespeichert wird.",
  company: "Unternehmen",
  kind: "Was steht in der Datei?",
  file: "Datei wählen",
  fileHint:
    "CSV oder Excel, bis 2 MB. In der ersten Zeile stehen die Spaltennamen.",
  check: "Datei prüfen",
  apply: "Jetzt speichern",
  saved: "{{count}} gespeichert",
  found: "{{count}} Zeilen können gespeichert werden",
  summary: "Schon vorhanden: {{exists}}. Mit Fehlern: {{errors}}.",
  ignored: "Nicht übernommen: {{columns}}",
  history: "Frühere Importe",
  historyDescription: "Jeder Import, und der Weg, ihn zurückzunehmen.",
  noHistory: "Noch nichts importiert.",
  undo: "Zurücknehmen",
  undoDescription:
    "Löscht, was dieser Import angelegt hat. Was schon auf einem Beleg steht, wird archiviert.",
  undone: "Zurückgenommen",
  undoResult: "Gelöscht: {{removed}}. Archiviert, weil in Gebrauch: {{kept}}.",
  removed: "Gelöscht",
  kept: "Archiviert",
  kinds: {
    customers: "Kunden",
    suppliers: "Lieferanten",
    products: "Produkte",
  },
  statuses: {
    ready: "bereit",
    created: "gespeichert",
    exists: "schon vorhanden",
    error: "Fehler",
  },
  rows: {
    noName: "In dieser Zeile steht kein Name.",
    country:
      "Unbekanntes Land „{{value}}“. Nutzen Sie das Kürzel, zum Beispiel DE.",
    price: "„{{value}}“ ist kein Preis.",
    taxRate: "„{{value}}“ ist kein Steuersatz.",
    tooLong: "Der Name hat mehr als 255 Zeichen.",
  },
  errors: {
    file: "Diese Datei lässt sich nicht lesen. Wählen Sie eine CSV- oder Excel-Datei bis 2 MB mit Spaltennamen in der ersten Zeile, zum Beispiel Firmenname oder Name.",
    rows: "Die Datei muss zwischen 1 und {{max}} Zeilen haben.",
    forbidden: "Sie dürfen für dieses Unternehmen nicht importieren.",
    notFound: "Diesen Import gibt es nicht mehr.",
    conflict: "Dieser Import wurde schon zurückgenommen.",
    server:
      "Der Import ist fehlgeschlagen. Es wurde nichts weiter gespeichert.",
  },
};
