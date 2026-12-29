import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    support: "Assistenza",
  },
  fields: {
    owner: {
      label: "Proprietario",
      description: "ID dell'utente o del lead a cui appartiene il file.",
    },
    file: {
      label: "File",
      description: "Riferimento del file nell'elenco: cartella/nome.",
    },
  },
  get: {
    title: "Trova i file generati di un utente",
    titleShort: "File dell'utente",
    description:
      "Mostra immagini, video e audio salvati di un utente o ospite: ora, modello, dimensione e costo. Niente prompt né anteprime. Per chi ha pagato e non riesce ad aprire il suo file.",
    fields: {
      owner: {
        label: "Utente, ospite o addebito",
        description:
          "ID utente, email, ID del lead, ID della generazione o ID dell'addebito.",
      },
      page: "Pagina",
      lookup: "Trovato tramite",
      userId: "ID utente",
      leadId: "ID del lead",
      sharedLeads: "Browser condivisi",
      createdAt: "Creato",
      kind: "Tipo",
      size: "Dimensione",
      model: "Modello",
      credits: "Crediti",
      hidden: "Non in elenco",
    },
    success: {
      title: "File trovati",
      description: "Qui sotto trovi i file salvati del proprietario.",
    },
  },
  post: {
    title: "Crea un link al file di un utente",
    titleShort: "Link al file",
    description:
      "Crea un link per scaricare un file salvato, valido 7 giorni, da inviare al proprietario. Ogni link viene registrato con admin, proprietario e file.",
    fields: {
      url: "Link per il download",
      expiresAt: "Valido fino al",
    },
    success: {
      title: "Link creato",
      description:
        "Invialo solo al proprietario. Chiunque abbia il link può aprire il file.",
    },
  },
  widget: {
    search: "Cerca file",
    previous: "Indietro",
    next: "Avanti",
    pageOf: "Pagina {{page}} di {{count}}",
    empty: {
      title: "Nessun file generato",
      message:
        "Non c'è nulla di salvato per questo proprietario o addebito. I file più vecchi possono non comparire tramite l'addebito: cerca per ID utente o del lead.",
    },
    sharedHint:
      "Più account hanno usato questi browser, quindi i loro file non sono qui. Cerca l'ID del lead o l'addebito stesso:",
    hidden:
      "File caricati o eliminati non mostrati in questa pagina: {{count}}.",
    createLink: "Crea link di 7 giorni",
    copy: "Copia link",
    copied: "Copiato",
    copyFailed: "Copia non riuscita. Seleziona il link e copialo a mano.",
    validUntil: "Valido fino al {{date}}",
    byTime: "abbinato per orario",
    credits: "{{credits}} crediti",
    unknownModel: "Modello sconosciuto",
    privacy: "Solo metadati. Ciò che creano gli utenti resta privato.",
    allFiles: "Tutti i file di questo proprietario",
    lookup: {
      user: "Utente",
      lead: "Ospite o browser",
      generation: "Generazione",
      charge: "Addebito",
    },
    kind: {
      image: "Immagine",
      video: "Video",
      audio: "Audio",
      other: "Altro",
    },
  },
  errors: {
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi con un account amministratore.",
    },
    forbidden: {
      title: "Solo per admin",
      description: "Solo gli admin possono cercare file e creare link.",
    },
    server: {
      title: "Ricerca non riuscita",
      description: "La causa è nei log del server.",
    },
    unknown: {
      title: "Qualcosa è andato storto",
      description: "La causa è nei log del server.",
    },
    validation: {
      title: "Controlla i dati",
      description:
        "Inserisci l'ID di un utente, lead, generazione o addebito, oppure un'email.",
    },
    notFound: {
      title: "Proprietario non trovato",
      description: "Nessun utente, lead, generazione o addebito corrisponde.",
    },
    conflict: {
      title: "File modificato",
      description: "Cerca di nuovo per vedere i file attuali.",
    },
    network: {
      title: "Errore di rete",
      description: "La richiesta non è arrivata al server. Riprova.",
    },
    unsaved: {
      title: "Modifiche non salvate",
      description: "Prima invia o annulla il modulo.",
    },
    fileNotFound:
      "Questo file generato non è nell'archivio. Forse è stato eliminato.",
    ownerMismatch:
      "Questo file non appartiene a questo proprietario. Nessun link creato.",
  },
};
