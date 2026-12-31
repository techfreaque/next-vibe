import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  patch: {
    title: "Datei bearbeiten",
    titleShort: "Datei bearbeiten",
    description:
      "Ändert einen Teil einer vorhandenen Datei: find nennt den Text, der jetzt dort steht, replace den Text, der an seine Stelle kommt. Mit cortex-write legst du Dateien an oder ersetzt ihren gesamten Inhalt.",
    dynamicTitle: "Bearbeitet: {{path}}",
    plannedTitle: "{{path}} bearbeiten",
    status: {
      loading: "Bearbeiten...",
      done: "Bearbeitet",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Pfad",
        description: "Welche Datei bearbeiten",
      },
      find: {
        label: "Suchen",
        description:
          "Exakter Text aus genau dieser Datei, so wie cortex-read ihn zeigt, und so lang, dass er nur an einer Stelle passt. Die Dateivorschauen in deinen Anweisungen sind gekürzt und mit · verbunden, sie passen nie",
      },
      replace: {
        label: "Ersetzen",
        description:
          "Was danach dort steht. Leer löscht den Text. Zum Einfügen wiederholst du den Text aus find und ergänzt den neuen",
      },
      replaceAll: {
        label: "Alle Stellen ändern",
        description:
          "Nur wenn sich jede Stelle mit diesem Text ändern soll, zum Beispiel ein Name. Sonst wird ein Text, der mehrmals vorkommt, mit den Fundstellen abgelehnt",
      },
    },
    submitButton: {
      label: "Anwenden",
      loadingText: "Wird angewendet...",
    },
    response: {
      path: { content: "Pfad" },
      size: { text: "Größe" },
      replacements: { text: "Änderungen" },
      updatedAt: { content: "Aktualisiert" },
      revisionId: { content: "Revision" },
      diff: { content: "Änderungen" },
      pinned: { text: "Angeheftet" },
      pinFits: { text: "Passt in den Prompt" },
      note: { content: "Hinweis zur Anheftung" },
    },
    errors: {
      validation: {
        title: "Ungültige Eingabe",
        description: "Pfad und Suchen/Ersetzen prüfen",
      },
      network: { title: "Offline", description: "Server nicht erreichbar" },
      unauthorized: { title: "Nicht eingeloggt", description: "Erst anmelden" },
      forbidden: {
        title: "Kein Zugriff",
        description: "Darfst du nicht bearbeiten",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Datei existiert nicht",
        noSuchName:
          "In {{roots}} gibt es keine Datei namens {{name}}. Zum Anlegen rufst du {{writeTool}} mit dem Pfad {{path}} auf. Eine vorhandene Datei findest du mit {{listTool}}.",
        existingFiles:
          "Vorhandene Dateien in der Nähe. Kopiere den genauen Pfad der Datei, die du ändern möchtest.\n{{files}}",
        findPath:
          "Datei nicht gefunden. Suche sie mit {{listTool}} und versuche es erneut mit dem vollständigen Pfad.",
        candidates:
          "Unter {{path}} liegt keine Datei. Dateien mit dem Namen {{name}}: {{candidates}}. Bearbeite erneut mit dem vollen Pfad der gemeinten Datei.",
      },
      findNotFoundFile:
        "Text nicht gefunden: „{{snippet}}“ in {{path}}. Es wurde nichts geändert. So steht es jetzt in der Datei:\n{{text}}\nÜbernimm den Text, den du ändern willst, von hier in find.",
      findNotFoundClosest:
        "Text nicht gefunden: „{{snippet}}“ in {{path}}. Es wurde nichts geändert. Die ähnlichste Stelle in der Datei:\n{{closest}}\nÜbernimm den Text, den du ändern willst, von hier in find.",
      findMany:
        "Dieser Text steht {{count}}-mal in {{path}}. Es wurde nichts geändert. Übernimm mehr Text rund um die richtige Stelle in find, damit er nur dort passt, oder sende replaceAll true, um alle Stellen zu ändern. Die Stellen:\n{{places}}",
      tooLarge:
        "{{path}} ist zu groß, um sie hier zu bearbeiten. Nichts wurde geändert. Ändere die Datei mit einem Befehl, zum Beispiel sed.",
      notText:
        "{{path}} ist kein UTF-8-Text, eine Bearbeitung würde die Datei beschädigen. Nichts wurde geändert. Ändere sie mit einem Befehl.",
      findNotFound:
        'Text nicht gefunden: "{{snippet}}" in {{path}}. Datei mit cortex-read lesen und mit dem exakten Text erneut versuchen.',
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
        title: "Konflikt",
        description: "Datei wurde gleichzeitig geändert",
      },
    },
    success: {
      title: "Bearbeitet",
      description: "Änderungen gespeichert",
    },
  },
};
