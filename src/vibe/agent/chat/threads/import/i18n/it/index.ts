import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    threads: "Thread",
    import: "Importa",
  },
  enums: {
    source: {
      chatgpt: "ChatGPT",
      claude: "Claude",
    },
  },
  post: {
    title: "Importa la cronologia chat",
    titleShort: "Importa chat",
    description:
      "Porta qui le tue chat di ChatGPT o Claude usando il file ZIP o conversations.json. Le conversazioni conservano le date originali e finiscono in una cartella privata. Puoi importare di nuovo lo stesso file senza duplicati.",
    intro:
      "Porta con te la cronologia di ChatGPT e Claude. E continua a parlare, senza censura.",
    supported: "Puoi scegliere il file ZIP oppure conversations.json.",
    howTo: {
      title: "Come ottenere l'esportazione",
      chatgpt:
        "ChatGPT: apri le impostazioni dei dati e richiedi l’esportazione. Scarica il file dal link nell’email.",
      claude:
        "Claude: richiedi l’esportazione nelle impostazioni della privacy. Scarica il file dal link nell’email.",
      privacy:
        "Le chat finiscono in una cartella privata. Al posto di immagini e allegati vedrai una nota. Eliminiamo il file caricato dopo averlo elaborato.",
    },
    conversations: {
      label: "File di esportazione delle chat",
      description:
        "Il file e le conversazioni estratte dallo ZIP possono pesare fino a {{limit}} MiB ciascuno.",
      validation: {
        required: "Scegli un file ZIP o conversations.json.",
        tooLarge: "Il file o le conversazioni estratte superano {{limit}} MiB.",
      },
    },
    picker: {
      prompt: "Trascina qui il file di esportazione o selezionalo",
      choose: "Scegli file",
      change: "Cambia file",
      clear: "Rimuovi file",
    },
    response: {
      source: { content: "Origine" },
      folderId: { content: "ID cartella" },
      folderUrl: { content: "Apri cartella" },
      imported: { content: "Conversazioni importate" },
      duplicates: { content: "Già importate" },
      messages: { content: "Messaggi importati" },
      failed: { content: "Saltate (vuote o con errori)" },
      remaining: { content: "Rimaste per il prossimo import" },
    },
    folderName: "Importato da {{source}}",
    untitled: "Chat importata",
    placeholders: {
      image: "[Immagine non importata]",
      attachment: "[Allegato non importato: {{name}}]",
      attachmentUnnamed: "[Allegato non importato]",
      truncated: "[Messaggio accorciato durante l'import]",
    },
    uploading: "Caricamento del file… {{percent}}%",
    result: {
      skippedNames: "Conversazioni saltate",
      unnamed: "Conversazione {{position}} senza titolo",
      imported: "Importate da {{source}}: {{count}}. Ora sono tue.",
      nothingNew:
        "Niente di nuovo. Tutto ciò che c'è in questo file {{source}} è già qui.",
      stats:
        "Messaggi importati: {{messages}}. Conversazioni già presenti: {{duplicates}}. Conversazioni saltate: {{failed}}.",
      remaining:
        "Conversazioni rimaste: {{remaining}}. Carica di nuovo lo stesso file per importare il resto.",
      openFolder: "Apri le chat importate",
      importAnother: "Importa un altro file",
    },
    backButton: { label: "Indietro" },
    submitButton: {
      label: "Importa",
      loadingText: "Importazione...",
    },
    success: {
      title: "Import completato",
      description: "La tua cronologia chat è nella tua cartella privata",
    },
    errors: {
      invalidZip:
        "Impossibile aprire il file ZIP. Scarica di nuovo l’esportazione o scegli conversations.json.",
      missingConversations:
        "Lo ZIP non contiene conversations.json. Scegli un’esportazione di ChatGPT o Claude.",
      validation: {
        title: "File non valido",
        description: "Controlla il file e riprova",
      },
      tooLarge: "Il file o le conversazioni estratte superano {{limit}} MiB.",
      zip: "Questo è l'archivio ZIP. Estrailo e carica conversations.json.",
      invalidJson: "Questo file non è JSON valido. Carica conversations.json.",
      unknownFormat:
        "Nessuna conversazione di ChatGPT o Claude trovata. Carica conversations.json dall'esportazione.",
      network: {
        title: "Errore di rete",
        description: "Server non raggiungibile. Riprova.",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi per importare la tua cronologia chat",
      },
      forbidden: {
        title: "Non consentito",
        description: "Non puoi importare chat qui",
      },
      notFound: {
        title: "Non trovato",
        description: "Destinazione dell'import non trovata",
      },
      server: {
        title: "Import non riuscito",
        description:
          "Non siamo riusciti a importare le tue chat. Riprova più tardi.",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
      conflict: {
        title: "Import in corso",
        description:
          "C'è già un import in corso per il tuo account. Aspetta che finisca.",
      },
    },
  },
};
