import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    threads: "Threads",
    import: "Import",
  },
  enums: {
    source: {
      chatgpt: "ChatGPT",
      claude: "Claude",
    },
  },
  post: {
    title: "Chatverlauf importieren",
    titleShort: "Chats importieren",
    description:
      "Importiert deinen ChatGPT- oder Claude-Verlauf aus der Exportdatei (conversations.json). Jede Unterhaltung wird ein privater Thread in einem Ordner, mit den Originalzeitstempeln. Ein erneuter Import derselben Datei überspringt, was schon da ist. Kostenlos, ohne KI-Aufrufe.",
    intro:
      "Nimm deinen ChatGPT- und Claude-Verlauf mit. Und rede unzensiert weiter.",
    supported:
      "Lade conversations.json aus deinem Export hoch. ZIP-Dateien werden nicht gelesen: vorher entpacken.",
    howTo: {
      title: "So kommst du an deinen Export",
      chatgpt:
        "ChatGPT: Einstellungen, Datenkontrollen, Daten exportieren. Link aus der Mail öffnen, entpacken, conversations.json wählen.",
      claude:
        "Claude: Einstellungen, Datenschutz, Daten exportieren. Link aus der Mail öffnen, entpacken, conversations.json wählen.",
      privacy:
        "Alles landet in deinem privaten Ordner. Bilder und Dateien erscheinen als kurzer Hinweis, nichts wird nachgeladen.",
    },
    conversations: {
      label: "Exportdatei (conversations.json)",
      description:
        "conversations.json von ChatGPT oder Claude. Das Format wird automatisch erkannt. Bis 50 MB.",
      validation: {
        required: "Wähle deine conversations.json aus",
        tooLarge: "Datei zu groß. Maximal 50 MB.",
      },
    },
    picker: {
      prompt: "conversations.json hier ablegen oder Datei auswählen",
      choose: "Datei auswählen",
      change: "Datei wechseln",
      clear: "Datei entfernen",
    },
    response: {
      source: { content: "Quelle" },
      folderId: { content: "Ordner-ID" },
      folderUrl: { content: "Ordner öffnen" },
      imported: { content: "Importierte Unterhaltungen" },
      duplicates: { content: "Bereits importiert" },
      messages: { content: "Importierte Nachrichten" },
      failed: { content: "Übersprungen (leer oder fehlerhaft)" },
      remaining: { content: "Übrig für den nächsten Durchlauf" },
    },
    folderName: "Importiert aus {{source}}",
    untitled: "Importierter Chat",
    placeholders: {
      image: "[Bild nicht importiert]",
      attachment: "[Anhang nicht importiert: {{name}}]",
      attachmentUnnamed: "[Anhang nicht importiert]",
      truncated: "[Nachricht beim Import gekürzt]",
    },
    result: {
      imported: "Aus {{source}} importiert: {{count}}. Jetzt gehören sie dir.",
      nothingNew:
        "Nichts Neues. Alles aus dieser {{source}}-Datei ist schon da.",
      stats:
        "Importierte Nachrichten: {{messages}}. Konversationen schon vorhanden: {{duplicates}}. Konversationen übersprungen: {{failed}}.",
      remaining:
        "Noch offen: {{remaining}}. Lade dieselbe Datei erneut hoch, um den Rest zu importieren.",
      openFolder: "Importierte Chats öffnen",
      importAnother: "Weitere Datei importieren",
    },
    backButton: { label: "Zurück" },
    submitButton: {
      label: "Importieren",
      loadingText: "Wird importiert...",
    },
    success: {
      title: "Import abgeschlossen",
      description: "Dein Chatverlauf liegt in deinem privaten Ordner",
    },
    errors: {
      validation: {
        title: "Ungültige Datei",
        description: "Prüfe die Datei und versuche es erneut",
      },
      tooLarge: "Datei zu groß. Maximal 50 MB.",
      zip: "Das ist das ZIP-Archiv. Entpacke es und lade conversations.json hoch.",
      invalidJson:
        "Diese Datei ist kein gültiges JSON. Lade conversations.json hoch.",
      unknownFormat:
        "Keine ChatGPT- oder Claude-Unterhaltungen gefunden. Lade conversations.json aus dem Export hoch.",
      network: {
        title: "Netzwerkfehler",
        description: "Server nicht erreichbar. Versuche es erneut.",
      },
      unauthorized: {
        title: "Anmeldung erforderlich",
        description: "Melde dich an, um deinen Chatverlauf zu importieren",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Du kannst hier keine Chats importieren",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Importziel nicht gefunden",
      },
      server: {
        title: "Import fehlgeschlagen",
        description:
          "Wir konnten deine Chats nicht importieren. Versuche es später erneut.",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Du hast ungespeicherte Änderungen",
      },
      conflict: {
        title: "Import läuft",
        description:
          "Für dein Konto läuft bereits ein Import. Warte, bis er fertig ist.",
      },
    },
  },
};
