import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Story-Importe",
  description:
    "Verfolge die Indexierung, durchsuche Passagen und sieh dir Kanonvorschläge aus importierten Geschichten an.",
  uploadDescription:
    "Wähle eine UTF-8-Datei in Markdown oder als Klartext bis 1 MiB. Gib den Namen mit Dateiendung ein.",
  indexDescription:
    "Indexiere die nächsten Passagen. Du kannst in den Wissensdateien dieses Projekts fortfahren.",
  fields: {
    folder: "Projektordner",
    file: "Story-Datei",
    name: "Dateiname mit Endung",
    page: "Seite",
    query: "Passagen durchsuchen",
    indexed: "Bereits indexierte Passagen",
  },
  errors: {
    invalid:
      "Die Datei enthält keinen lesbaren Text. Wähle eine UTF-8-Datei mit Text bis 1 MiB.",
    invalidName:
      "Der Dateiname muss auf .md, .markdown oder .txt enden. Er darf nicht mit einem Punkt beginnen und keine Anführungszeichen, Schrägstriche oder zwei Punkte hintereinander enthalten.",
    denied: "Du brauchst die Berechtigung, dieses Projekt zu verwalten.",
    missing: "Dieses Projekt oder die importierte Quelle ist nicht verfügbar.",
    changed:
      "Die Passagen haben sich geändert. Entferne und importiere die Quelle erneut, um den Index neu aufzubauen.",
    failed: "Der Story-Import konnte nicht aktualisiert werden.",
  },
  ui: {
    saved: "Story-Import aktualisiert.",
    back: "Zurück",
    upload: "Story importieren",
    saving: "Story wird gespeichert…",
    duplicate:
      "Diese Datei ist bereits im Projekt. Indexierte Passagen wurden wiederverwendet.",
    progress: "{{indexed}} von {{total}} Passagen indexiert",
    estimate: "Geschätzte Indexierungskosten: {{credits}} Credits",
    open: "Quelle ansehen",
    continue: "Nächste Passagen indexieren",
    indexing: "Passagen werden indexiert…",
    download: "Original herunterladen",
    passages: "Indexierte Passagen",
    suggestions: "Kanonvorschläge",
    noSuggestions:
      "Keine neuen Kanon-Anmerkungen auf dieser Seite. Schlage Fakten mit Zeilen wie Character: Iona: Hütet den Leuchtturm vor.",
    lines: "Zeilen {{first}}–{{last}}",
    current: "Aktuell: {{value}}",
    proposed: "Vorschlag: {{value}}",
    empty: "Noch keine Geschichten importiert.",
    search: "Suchen",
    noMatches: "Keine passenden Passagen gefunden.",
    previous: "Zurück",
    next: "Weiter",
  },
};
