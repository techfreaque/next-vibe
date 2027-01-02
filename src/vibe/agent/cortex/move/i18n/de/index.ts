import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  post: {
    title: "Verschieben",
    titleShort: "Datei verschieben",
    description: "Datei oder Ordner verschieben oder umbenennen.",
    dynamicTitle: "{{from}} → {{to}}",
    plannedTitle: "Verschieben: {{from}} → {{to}}",
    status: {
      loading: "Verschieben...",
      done: "Verschoben",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      from: {
        label: "Von",
        description: "Aktueller Pfad",
      },
      to: {
        label: "Nach",
        description: "Neuer Pfad",
      },
    },
    submitButton: {
      label: "Verschieben",
      loadingText: "Wird verschoben...",
    },
    response: {
      from: { content: "Von" },
      to: { content: "Nach" },
      nodesAffected: { text: "Verschoben" },
    },
    errors: {
      destinationExists:
        "{{to}} gibt es schon, deshalb wurde nichts verschoben. Wähle einen anderen Namen oder lösche die Datei zuerst, wenn sie ersetzt werden soll.",
      sourceNotFound:
        "Unter {{from}} liegt nichts. Übernimm den genauen Pfad aus cortex-list.",
      samePath: "Quelle und Ziel sind derselbe Pfad: {{from}}.",
      invalidPath:
        "{{from}} oder {{to}} ist kein gültiger Pfad. Sende zwei vollständige Pfade ohne doppelte Punkte oder Steuerzeichen.",
      notAllowed:
        "{{from}} lässt sich nicht nach {{to}} verschieben. Verschieben geht nur in beschreibbaren Ordnern und innerhalb desselben Bereichs.",
      validation: {
        title: "Ungültige Eingabe",
        description: "Beide Pfade prüfen",
      },
      network: { title: "Offline", description: "Server nicht erreichbar" },
      unauthorized: { title: "Nicht eingeloggt", description: "Erst anmelden" },
      forbidden: {
        title: "Kein Zugriff",
        description: "Darfst du nicht verschieben",
      },
      notFound: { title: "Nicht gefunden", description: "Nichts am Quellpfad" },
      server: {
        title: "Serverfehler",
        description: "Etwas ist schiefgelaufen",
      },
      unknown: { title: "Fehler", description: "Etwas ist schiefgelaufen" },
      unsavedChanges: {
        title: "Nicht gespeichert",
        description: "Erst speichern oder verwerfen",
      },
      conflict: { title: "Blockiert", description: "Am Ziel ist schon etwas" },
    },
    success: {
      title: "Verschoben",
      description: "Erledigt",
    },
  },
};
