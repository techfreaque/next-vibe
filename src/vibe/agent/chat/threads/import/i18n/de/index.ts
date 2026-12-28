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
      "Importiere deine ChatGPT- oder Claude-Verläufe als ZIP-Datei oder conversations.json. Die Chats landen mit ihren ursprünglichen Zeitangaben in einem privaten Ordner. Beim erneuten Import entstehen keine Duplikate.",
    intro:
      "Nimm deinen ChatGPT- und Claude-Verlauf mit. Und rede unzensiert weiter.",
    supported: "Du kannst eine ZIP-Datei oder conversations.json auswählen.",
    howTo: {
      title: "So kommst du an deinen Export",
      chatgpt:
        "ChatGPT: Fordere den Datenexport in den Einstellungen unter Datenkontrollen an. Lade die Datei über den Link in der E-Mail herunter.",
      claude:
        "Claude: Fordere den Datenexport in den Datenschutzeinstellungen an. Lade die Datei über den Link in der E-Mail herunter.",
      privacy:
        "Deine Chats landen in einem privaten Ordner. Bilder und Anhänge erscheinen als Texthinweise. Die hochgeladene Datei löschen wir nach der Verarbeitung.",
    },
    conversations: {
      label: "Chat-Exportdatei",
      description:
        "Die Datei und die entpackten Chatdaten dürfen jeweils bis zu {{limit}} MiB groß sein.",
      validation: {
        required: "Wähle eine ZIP-Datei oder conversations.json aus.",
        tooLarge:
          "Die Datei oder die entpackten Chatdaten überschreiten {{limit}} MiB.",
      },
    },
    picker: {
      prompt: "Exportdatei hier ablegen oder auswählen",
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
    uploading: "Datei wird hochgeladen … {{percent}} %",
    result: {
      skippedNames: "Übersprungene Chats",
      unnamed: "Chat {{position}} ohne Titel",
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
      invalidZip:
        "Die ZIP-Datei lässt sich nicht öffnen. Lade den Export erneut herunter oder wähle conversations.json aus.",
      missingConversations:
        "In dieser ZIP-Datei fehlt conversations.json. Wähle einen Export aus ChatGPT oder Claude.",
      validation: {
        title: "Ungültige Datei",
        description: "Prüfe die Datei und versuche es erneut",
      },
      tooLarge:
        "Die Datei oder die entpackten Chatdaten überschreiten {{limit}} MiB.",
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
