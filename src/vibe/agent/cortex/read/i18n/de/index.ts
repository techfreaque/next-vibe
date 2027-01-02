import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  get: {
    title: "Datei lesen",
    titleShort: "Datei lesen",
    description:
      "Öffne jede deiner Dateien: Notizen, Chats, Erinnerungen, Skills oder Aufgaben.",
    aiDescription:
      "Beliebige Datei öffnen - Notizen, Threads, Erinnerungen, Skills oder Aufgaben. Download-Links: Zeige jeden Link immer als Markdown-Link [Dateiname](url), nie in Backticks oder im Codeblock. Ein Link funktioniert im angemeldeten Browser des Nutzers (Cookie-Login), per Klick oder im neuen Tab; für Fetch-Tools oder andere Sitzungen ist er nicht gedacht.",
    dynamicTitle: "Gelesen: {{path}}",
    status: {
      loading: "Lesen...",
      done: "Geladen",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Pfad",
        description:
          "Welche Datei. Deutsche Wurzel: /erinnerungen/, /dokumente/. Beispiel: /dokumente/notizen/ideen.md. Immer der volle Dateipfad ab der Wurzel, nie ein Ordner (dafür cortex-list nutzen) oder nur der Dateiname.",
      },
      startLine: {
        label: "Erste Zeile",
        description: "Zeile, ab der gelesen wird. Die Zählung beginnt bei 1.",
      },
      startByte: {
        label: "Startbyte",
        description:
          "Mit dem Startbyte der vorherigen Seite innerhalb einer Zeile weiterlesen.",
      },
      maxLines: {
        label: "Max. Zeilen",
        description:
          "Maximale Zeilenzahl. Für eine vollständige Vorschau kurzer Dateien leer lassen.",
      },
      endLine: {
        label: "Endzeile",
        description:
          "Bis einschließlich dieser Zeile lesen. Alternative zu maxLines.",
      },
      query: {
        label: "In der Datei suchen",
        description:
          "Zeigt nur die Abschnitte, die zu diesem Text oder Regex passen.",
      },
      download: {
        label: "Herunterladen",
        description: "Liefert die Datei selbst, statt sie anzuzeigen",
      },
    },
    submitButton: {
      label: "Lesen",
      loadingText: "Wird gelesen...",
    },
    download: {
      label: "Datei herunterladen",
    },
    missingDownload: {
      title: "Datei nicht gefunden",
      description: "Unter {{path}} liegt keine Datei.",
      filesHeading: "Diese Dateien liegen in {{folder}}:",
      noFiles: "In {{folder}} liegen keine Dateien.",
      openCortex: "Cortex öffnen",
    },
    emptyFile: "Diese Datei ist leer.",
    query: {
      matched:
        'Nur die Abschnitte, die zu "{{query}}" passen, die besten zuerst. Ohne query liest du die Datei.',
      noMatch: 'Nichts passt zu "{{query}}". Das ist die Datei ohne Suche.',
    },
    resolvedByName:
      "Unter {{requested}} liegt keine Datei. Die einzige Datei mit diesem Namen ist {{path}}, sie wird hier gezeigt. Nutze ab jetzt diesen vollen Pfad.",
    partial: {
      tooLarge:
        "Die Datei ist größer als das, was hier steht: Das ist nur ihr Anfang. Andere Teile liest du mit einem Befehl, zum Beispiel sed -n oder tail.",
      notText:
        "Diese Datei ist kein UTF-8-Text: Einige Zeichen werden falsch angezeigt. Sie lässt sich hier nicht bearbeiten.",
    },
    response: {
      coverage: { content: "In diesem Gespräch gelesen" },
      path: { content: "Pfad" },
      content: { content: "Inhalt" },
      size: { text: "Größe" },
      truncated: { text: "Gekürzt" },
      page: { content: "Seitenbereich", next: "Weiterlesen" },
      totalLines: { text: "Zeilen" },
      readonly: { text: "Nur lesen" },
      pinned: { text: "Angeheftet" },
      pinFits: { text: "Passt in den Prompt" },
      nodeType: { text: "Typ" },
      updatedAt: { content: "Aktualisiert" },
      lastChange: { content: "Zuletzt geändert von" },
      link: { content: "Link für Notizen" },
      links: { content: "Verlinkte Dateien" },
      usedIn: { content: "Verwendet in" },
      downloadUrl: { content: "Download-Link" },
      note: { content: "Hinweis" },
    },
    archive: {
      missingFile: "NICHT-ENTHALTEN.txt",
      missing:
        "Diese Dateien ließen sich nicht lesen und fehlen in diesem Zip:",
    },
    errors: {
      endBeforeStart:
        "endLine {{endLine}} liegt vor startLine {{startLine}}. Schick eine endLine ab startLine oder nutze maxLines.",
      isDirectory:
        "{{path}} ist ein Ordner. Zeig seine Dateien mit cortex-list an und lies dann eine davon.",
      pathEncoding:
        "Kopiere den Dateipfad aus cortex-list. Übernimm Leerzeichen direkt und verwende keine URL-Codierung wie %20.",
      isDirectoryNoList:
        "{{path}} ist ein Ordner. Lies eine Datei darin über ihren vollständigen Pfad.",
      pathEncodingNoList:
        "Übernimm den Dateipfad genau so, wie er geschrieben ist: Leerzeichen bleiben, URL-Codierung wie %20 fällt weg.",
      validation: { title: "Ungültige Eingabe", description: "Pfad prüfen" },
      network: { title: "Offline", description: "Server nicht erreichbar" },
      unauthorized: { title: "Nicht eingeloggt", description: "Erst anmelden" },
      forbidden: {
        title: "Kein Zugriff",
        description: "Darfst du nicht lesen",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Nichts unter diesem Pfad",
        noMatch:
          "Unter {{path}} liegt keine Datei, und keine Datei heißt {{name}}. Ruf cortex-list mit dem Pfad {{folder}} auf, um zu sehen, was dort liegt, und lies dann den genauen Pfad.",
        noMatchNoList:
          "Unter {{path}} gibt es keine Datei, und keine Datei heißt {{name}}. Bitte um den genauen Pfad oder eine Kopie der Datei.",
        nearbyFiles:
          "Unter {{path}} gibt es keine Datei. Vorhandene Dateien in der Nähe. Wenn die gesuchte Datei dabei ist, lies sie über ihren genauen Pfad:\n{{files}}",
        candidates:
          "Unter {{path}} liegt keine Datei. Dateien mit dem Namen {{name}}: {{candidates}}. Lies erneut mit dem vollen Pfad der gemeinten Datei.",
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
        title: "Konflikt",
        description: "Versionen stimmen nicht überein",
      },
    },
    success: {
      title: "Geladen",
      description: "Datei geladen",
    },
  },
};
