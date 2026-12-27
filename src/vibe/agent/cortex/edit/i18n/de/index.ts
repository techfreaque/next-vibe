import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  patch: {
    title: "Datei bearbeiten",
    titleShort: "Datei bearbeiten",
    description:
      "Bearbeite einen Teil einer vorhandenen Datei. Gib immer path an. Zum Ersetzen von Text gib find und replace gemeinsam an. Für einen Zeilenbereich brauchst du startLine, endLine und newContent. Mit cortex-write legst du Dateien an oder ersetzt ihren gesamten Inhalt.",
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
          "Exakter Text aus genau dieser Datei, so wie cortex-read ihn zeigt. Die Dateivorschauen in deinen Anweisungen sind gekürzt und mit · verbunden, sie passen nie. Jeder Treffer wird ersetzt (kein replace_all nötig)",
      },
      replace: {
        label: "Ersetzen",
        description: "Damit ersetzen",
      },
      startLine: {
        label: "Ab Zeile",
        description:
          "Erste Zeile, die ersetzt wird. Immer zusammen mit endLine senden; dieselbe Nummer ersetzt genau eine Zeile.",
      },
      endLine: {
        label: "Bis Zeile",
        description:
          "Letzte Zeile, die ersetzt wird, einschließlich. Pflicht zusammen mit startLine; dieselbe Nummer wie startLine ersetzt eine Zeile.",
      },
      newContent: {
        label: "Neuer Inhalt",
        description:
          "Neuer Text für einen Zeilenbereich. Gib neben newContent auch startLine und endLine an. Nutze cortex-write für die gesamte Datei.",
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
          "Diese Dateien sind bereits im Ordner vorhanden. Kopiere den genauen Pfad der Datei, die du bearbeiten möchtest.\n{{files}}",
        findPath:
          "Datei nicht gefunden. Suche sie mit {{listTool}} und versuche es erneut mit dem vollständigen Pfad.",
        candidates:
          "Unter {{path}} liegt keine Datei. Dateien mit dem Namen {{name}}: {{candidates}}. Bearbeite erneut mit dem vollen Pfad der gemeinten Datei.",
      },
      findNotFoundClosest:
        "Text nicht gefunden: „{{snippet}}“ in {{path}}. Die ähnlichsten Zeilen der Datei:\n{{closest}}\nVersuch es erneut mit dem genauen Text aus diesen Zeilen, oder ersetze sie mit startLine {{startLine}} und endLine {{endLine}}.",
      findNotFound:
        'Text nicht gefunden: "{{snippet}}" in {{path}}. Datei mit cortex-read lesen und mit dem exakten Text erneut versuchen.',
      lineRangeOutOfBounds:
        "Zeilenbereich {{startLine}}-{{endLine}} liegt außerhalb der Datei. Die Datei hat {{lineCount}} Zeilen.",
      missingEditStrategy:
        "Entweder find + replace oder startLine + endLine + newContent angeben. Erhalten: {{provided}}. Verwende {{writeTool}}, um die gesamte Datei zu ersetzen.",
      noParamsProvided: "nichts",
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
