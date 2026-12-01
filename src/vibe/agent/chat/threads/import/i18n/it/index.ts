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
      "Importa la tua cronologia di ChatGPT o Claude dal file di esportazione (conversations.json). Ogni conversazione diventa un thread privato in una cartella, con le date originali. Importare di nuovo lo stesso file salta ciò che c'è già. Gratis, senza chiamate all'IA.",
    intro:
      "Porta con te la cronologia di ChatGPT e Claude. E continua a parlare, senza censura.",
    supported:
      "Carica conversations.json dalla tua esportazione. I file ZIP non vengono letti: prima estrai.",
    howTo: {
      title: "Come ottenere l'esportazione",
      chatgpt:
        "ChatGPT: Impostazioni, Controlli dati, Esporta dati. Apri il link nella mail, estrai, scegli conversations.json.",
      claude:
        "Claude: Impostazioni, Privacy, Esporta dati. Apri il link nella mail, estrai, scegli conversations.json.",
      privacy:
        "Tutto finisce nella tua cartella privata. Immagini e file compaiono come una breve nota, non viene scaricato nulla.",
    },
    conversations: {
      label: "File di esportazione (conversations.json)",
      description:
        "conversations.json di ChatGPT o Claude. Il formato viene riconosciuto da solo. Fino a 50 MB.",
      validation: {
        required: "Scegli il tuo file conversations.json",
        tooLarge: "File troppo grande. Il limite è 50 MB.",
      },
    },
    picker: {
      prompt: "Trascina qui conversations.json oppure scegli un file",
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
    result: {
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
      validation: {
        title: "File non valido",
        description: "Controlla il file e riprova",
      },
      tooLarge: "File troppo grande. Il limite è 50 MB.",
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
