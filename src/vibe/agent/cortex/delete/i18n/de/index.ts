import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  delete: {
    title: "Löschen",
    titleShort: "Datei löschen",
    description:
      "Verschiebt eine Datei oder einen Ordner in den Papierkorb. Von dort lässt sich alles zurückholen. Skills und Dateien auf einem verbundenen Rechner sind endgültig weg.",
    dynamicTitle: "Gelöscht: {{path}}",
    plannedTitle: "{{path}} löschen",
    status: {
      loading: "Löschen...",
      done: "Gelöscht",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Pfad",
        description:
          "Genauer Cortex-Pfad. Mit cortex-preview und change=delete kannst du vorher auch einen Cortex-Link oder eine Medienadresse prüfen.",
      },
      recursive: {
        label: "Mit Inhalt",
        description: "Auch alles darin löschen",
      },
    },
    submitButton: {
      preview: "Löschen vorab prüfen",
      label: "Löschen",
      loadingText: "Wird gelöscht...",
    },
    response: {
      path: { content: "Pfad" },
      usedIn: { content: "Noch verlinkt in" },
      nodesDeleted: { text: "Gelöscht" },
    },
    errors: {
      invalidPath:
        "Dieser Pfad ist ungültig. Ermittle mit {{listTool}} den genauen Pfad des Elements, das du löschen möchtest.",
      recursiveRequired:
        "Beim Löschen eines Ordners wird auch sein Inhalt gelöscht. Setze recursive nur dann auf true, wenn du den gesamten Inhalt löschen möchtest.",
      validation: { title: "Ungültige Eingabe", description: "Pfad prüfen" },
      network: { title: "Offline", description: "Server nicht erreichbar" },
      unauthorized: { title: "Nicht eingeloggt", description: "Erst anmelden" },
      rootFolder:
        "{{path}} ist ein Hauptordner und bleibt bestehen. Lösch die Dateien und Ordner darin, {{listTool}} zeigt sie dir.",
      readOnly:
        "{{path}} ist schreibgeschützt und lässt sich nicht löschen. Löschen kannst du nur Dateien und Ordner in deinen Erinnerungen und Dokumenten.",
      forbidden: {
        title: "Kein Zugriff",
        description: "Darfst du nicht löschen",
      },
      notFoundAt:
        "Unter diesem Pfad liegt nichts. Liste den Ordner mit cortex-list auf und nimm einen Pfad aus dem Ergebnis.",
      notFoundSimilar: "Unter {{path}} liegt nichts. Ähnliche Pfade: {{paths}}",
      notFound: {
        title: "Nicht gefunden",
        description: "Nichts unter diesem Pfad",
      },
      server: {
        title: "Serverfehler",
        description: "Etwas ist schiefgelaufen",
      },
      unknown: { title: "Fehler", description: "Etwas ist schiefgelaufen" },
      unsavedChanges: {
        title: "Nicht gespeichert",
        description: "Erst speichern oder verwerfen",
      },
      conflict: {
        title: "Nicht leer",
        description: "Ordner ist nicht leer - Mit Inhalt aktivieren",
      },
    },
    success: {
      title: "Gelöscht",
      description: "Liegt im Papierkorb",
    },
  },
};
