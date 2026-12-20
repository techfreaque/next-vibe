import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Story-Kanon",
    description:
      "Zeigt den aktuellen Kanon, abgeschlossene Geschichten und alle Änderungen dieses Projekts.",
  },
  post: {
    title: "Story-Abschluss vorschlagen",
    description:
      "Speichert eine Zusammenfassung mit Quellenverweis und legt Änderungen zur Prüfung vor.",
  },
  patch: {
    title: "Kanonänderungen prüfen",
    description:
      "Übernimmt ausgewählte Änderungen oder macht eine Änderung aus dem Verlauf rückgängig.",
  },
  fields: {
    folder: "Projektordner",
    page: "Seite",
    thread: "Quellgeschichte",
    message: "Quellnachricht",
    detail: "Umfang der Zusammenfassung",
    retention: "Aufbewahrung der Zusammenfassung",
    summary: "Zusammenfassung",
    changes: "Vorgeschlagene Änderungen",
    decision: "Prüfentscheidung",
    story: "Story-Eintrag",
    events: "Kanonverlauf",
    entries: "Aktueller Kanon",
    sources: "Quellgeschichten",
  },
  ui: {
    labelWithDetail: "{{label}} · {{detail}}",
    next: "Nächste Seite",
    previous: "Vorherige Seite",
    close: "Geschichte abschließen",
    source: "Quellgeschichte öffnen",
    selectSource: "Geschichte auswählen",
    key: "Kanoneintrag",
    afterInput: "Neuer Kanontext",
    remove: "Aus dem Kanon entfernen",
    add: "Änderung hinzufügen",
    discard: "Änderung verwerfen",
    save: "Vorschlag speichern",
    apply: "Ausgewählte Änderungen übernehmen",
    finish: "Prüfung abschließen",
    undo: "Diese Änderungen rückgängig machen",
    confirmUndo: "Rückgängig bestätigen",
    back: "Zurück",
    pending: "Prüfung offen",
    reviewed: "Geprüft",
    reversal: "Rückgängig gemacht",
    emptyStories: "Noch keine Geschichte abgeschlossen.",
    emptyEntries: "Noch keine Kanoneinträge.",
    emptyEvents: "Noch keine Kanonänderungen.",
    before: "Vorher",
    after: "Nachher",
    none: "Kein Eintrag",
    summaryDiscarded: "Zusammenfassung nach Prüfung gelöscht.",
    loading: "Story-Kanon wird geladen…",
    selectChanges: "Wähle die Änderungen aus, die du übernehmen möchtest.",
    publish:
      "Alle mit Lesezugriff auf das Projekt sehen die übernommenen Änderungen.",
    stories: "Abgeschlossene Geschichten",
    saved: "Story-Kanon aktualisiert.",
  },
  kind: {
    character: "Figur",
    relationship: "Beziehung",
    world: "Weltgestaltung",
    timeline: "Zeitlinie",
  },
  detail: {
    brief: "Kurz",
    detailed: "Ausführlich",
  },
  retention: {
    keep: "Zusammenfassung behalten",
    reviewOnly: "Zusammenfassung nach Prüfung löschen",
  },
  errors: {
    missing: "Projekt oder Eintrag nicht gefunden.",
    source:
      "Wähle eine eigene Geschichte mit einer geschriebenen Antwort in diesem Projekt.",
    denied: "Nur Personen mit Verwaltungsrechten dürfen den Kanon ändern.",
    invalid:
      "Prüfe die Länge der Zusammenfassung, die Namen und die Auswahl der Änderungen.",
    conflict:
      "Kanon oder Prüfstatus haben sich geändert. Öffne den Eintrag erneut.",
    failed: "Story-Kanon konnte nicht gespeichert oder geladen werden.",
  },
};
