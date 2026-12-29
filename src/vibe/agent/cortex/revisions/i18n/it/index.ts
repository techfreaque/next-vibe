import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    cortex: "Cortex",
  },
  enums: {
    source: {
      ai: "IA",
      user: "Utente",
      background: "Esecuzione in background",
      sync: "Sincronizzazione",
    },
    operation: {
      edit: "Modifica",
      write: "Modifica",
      revert: "Annullato",
      restore: "Ripristino",
      create: "Creazione",
      delete: "Eliminazione",
      move: "Spostamento",
      protect: "Protezione",
      pin: "Ora è una regola",
      unpin: "Non è più una regola",
    },
  },
  fields: {
    onlyChange: {
      label: "Solo una modifica",
      description:
        "Il changeId da vedere. Lascialo vuoto per le ultime modifiche",
    },
    changeId: {
      label: "Modifica",
      description:
        "Lascia vuoto per annullare l'ultima modifica di questa chat. Per le altre, il changeId preso da cortex-changes",
    },
    limit: {
      label: "Quante",
      description: "Quante voci mostrare, dalla più recente",
    },
    everything: {
      label: "Tutto",
      description: "Elimina per sempre tutto quello che c'è nel cestino",
    },
    path: {
      label: "File",
      description:
        "Percorso del file Cortex, ad es. /memories/identity/name.md",
      placeholder: "/memories/identity/name.md",
    },
    revisionId: {
      label: "Versione",
      description: "revisionId di una voce di cortex-history",
    },
    beforeChange: {
      label: "Versione prima di questa modifica",
      description:
        "Ripristina il contenuto di subito prima di questa modifica invece di quello subito dopo",
    },
  },
  response: {
    title: { content: "Nome" },
    changeId: { content: "Modifica" },
    chatTitle: { content: "Chat" },
    taskName: { content: "Attività" },
    fileCount: { content: "File" },
    previousPath: { content: "Prima" },
    reason: { content: "Motivo" },
    undoId: { content: "Annulla questo annullamento" },
    deletedAt: { content: "Eliminato" },
    deletedTotal: { text: "Nel cestino" },
    erased: { text: "Eliminati per sempre" },
    path: { content: "File" },
    fileExists: { text: "Il file esiste" },
    total: { text: "Versioni" },
    revisions: { content: "Versioni" },
    revisionId: { content: "Versione" },
    createdAt: { content: "Modificato" },
    source: { content: "Modificato da" },
    operation: { content: "Strumento" },
    added: { content: "Righe aggiunte" },
    removed: { content: "Righe rimosse" },
    firstChange: { content: "Prime parole modificate" },
    size: { content: "Dimensione" },
    isCurrent: { text: "Versione attuale" },
    content: { content: "Contenuto di questa versione" },
    changeDiff: { content: "Cosa ha fatto questa modifica" },
    currentDiff: { content: "Cosa cambierebbe il ripristino" },
    changed: { text: "Ripristinato" },
    newRevisionId: { content: "Versione per annullare" },
    updatedAt: { content: "Aggiornato" },
  },
  errors: {
    changeNotFound:
      "Questa modifica non è più salvata. cortex-changes mostra cosa si può annullare.",
    notInTrash: "Questo file non è nel cestino.",
    chooseTrash:
      "Indica il revisionId di un file eliminato, oppure everything true per svuotare il cestino.",
    validation: {
      title: "Dati non validi",
      description:
        "Indica un percorso di file Cortex o un revisionId da cortex-history",
    },
    network: { title: "Offline", description: "Server non raggiungibile" },
    unauthorized: { title: "Non connesso", description: "Accedi prima" },
    forbidden: {
      title: "Accesso negato",
      description: "Non puoi modificare questo file",
    },
    notFound: {
      title: "Versione non trovata",
      description: "Questa versione non è più conservata",
    },
    revisionNotFound:
      "Questa versione non è più conservata. Per ogni file teniamo solo le ultime {{perFile}} modifiche. Usa cortex-history per vedere cosa resta.",
    server: {
      title: "Errore del server",
      description: "Impossibile caricare la cronologia",
    },
    unknown: { title: "Errore", description: "Qualcosa è andato storto" },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Prima salva o scarta",
    },
    conflict: {
      title: "Conflitto",
      description: "Il file è cambiato durante il ripristino. Riprova.",
    },
  },
  list: {
    title: "Cronologia del file",
    titleShort: "Cronologia",
    description:
      "Elenca le versioni salvate di un file Cortex, dalla più recente. Ogni voce è una modifica: quando è avvenuta, chi l'ha fatta (IA o utente), con quale strumento (edit, write, revert, restore), quante righe ha aggiunto e rimosso e se coincide con il file attuale. cortex-revision mostra una versione e il suo diff rispetto al file attuale, cortex-restore la riporta indietro. Per ogni file teniamo le ultime 100 modifiche.",
    dynamicTitle: "Cronologia di {{path}}",
    status: {
      loading: "Caricamento cronologia...",
      done: "Cronologia",
    },
    submitButton: {
      label: "Mostra cronologia",
      loadingText: "Caricamento...",
    },
    success: {
      title: "Cronologia caricata",
      description: "Versioni salvate del file",
    },
  },
  view: {
    title: "Versione del file",
    titleShort: "Versione",
    description:
      "Mostra una versione salvata di un file Cortex: il contenuto completo, cosa ha fatto quella modifica (diff prima e dopo) e in cosa differisce dal file attuale (currentDiff è esattamente ciò che applicherebbe cortex-restore). Il revisionId viene da cortex-history.",
    dynamicTitle: "Versione di {{path}}",
    status: {
      loading: "Caricamento versione...",
      done: "Versione",
    },
    submitButton: {
      label: "Mostra versione",
      loadingText: "Caricamento...",
    },
    success: {
      title: "Versione caricata",
      description: "Versione salvata con i suoi diff",
    },
  },
  restore: {
    title: "Ripristina versione",
    titleShort: "Ripristina",
    description:
      "Riporta indietro una versione salvata di un file Cortex: il contenuto subito dopo quella modifica diventa il contenuto attuale. Con beforeChange a true torna invece il contenuto di subito prima, cioè la modifica viene annullata insieme a tutto quello che è venuto dopo. Un file eliminato viene ricreato. Il ripristino viene salvato come nuova versione, quindi si può annullare: richiama lo strumento con il newRevisionId restituito e beforeChange a true. Il revisionId viene da cortex-history.",
    dynamicTitle: "{{path}} ripristinato",
    status: {
      loading: "Ripristino...",
      done: "Ripristinato",
    },
    submitButton: {
      label: "Ripristina",
      loadingText: "Ripristino...",
    },
    success: {
      title: "Versione ripristinata",
      description: "Il file ha il contenuto ripristinato",
    },
  },
  changes: {
    title: "Modifiche recenti",
    titleShort: "Modifiche",
    description:
      "Mostra cosa è cambiato di recente nei file dell'utente, dalla modifica più recente, una voce per richiesta: tutto ciò che l'assistente ha fatto per un messaggio, con la chat e cosa è successo a ogni file (creato, modificato, spostato, eliminato). Per annullare un'intera richiesta, passa il suo changeId a cortex-undo. Per le versioni di un singolo file usa cortex-history.",
    status: { loading: "Carico le modifiche...", done: "Modifiche" },
    submitButton: { label: "Mostra modifiche", loadingText: "Carico..." },
    success: {
      title: "Modifiche caricate",
      description: "Cosa è cambiato di recente",
    },
  },
  undo: {
    title: "Annulla una richiesta",
    titleShort: "Annulla",
    description:
      "Annulla tutto ciò che una richiesta ha cambiato nei file dell'utente: i file modificati riprendono il testo di prima, quelli eliminati tornano, quelli spostati tornano al loro posto, quelli nuovi vanno nel cestino. Un file cambiato di nuovo nel frattempo resta com'è e viene indicato con il motivo. La protezione non cambia. Con l'undoId restituito si può annullare anche questo. Senza changeId annulla l'ultima modifica di questa chat; per le altre, il changeId è in cortex-changes.",
    status: { loading: "Annullo...", done: "Annullato" },
    submitButton: { label: "Annulla le modifiche", loadingText: "Annullo..." },
    success: { title: "Annullato", description: "I file sono come prima" },
    changedSince:
      "Nel frattempo è cambiato di nuovo, quindi resta com'è. Con cortex-history puoi riprendere una singola versione.",
  },
  trash: {
    title: "Cestino",
    titleShort: "Cestino",
    description:
      "Mostra i file eliminati dell'utente, dal più recente. Il testo resta qui finché l'utente non lo elimina per sempre. Per riprenderne uno, chiama cortex-restore con il suo revisionId e beforeChange true.",
    status: { loading: "Carico il cestino...", done: "Cestino" },
    submitButton: { label: "Mostra cestino", loadingText: "Carico..." },
    success: { title: "Cestino caricato", description: "File eliminati" },
  },
  trashDelete: {
    title: "Elimina per sempre",
    titleShort: "Elimina per sempre",
    description:
      "Elimina per sempre un file del cestino, o tutto il contenuto, con tutte le versioni salvate. Non si può annullare.",
    status: { loading: "Elimino...", done: "Eliminato per sempre" },
    submitButton: { label: "Elimina per sempre", loadingText: "Elimino..." },
    success: {
      title: "Eliminato per sempre",
      description: "I file e le loro versioni non ci sono più",
    },
  },
  widget: {
    askedUndo: "Questi file tornano com'erano prima.",
    noChangesTitle: "Ancora nessuna modifica",
    noChangesMessage:
      "Quando tu o l'assistente cambiate un file, lo trovi qui.",
    oneChange: "Modificato fuori da una chat",
    moreFiles: "e altri {{count}}",
    undoChange: "Annulla modifiche",
    undoFiles: "Annulla in tutti i {{count}} file",
    undoUndo: "Rimetti le modifiche",
    undoneFiles: "Di nuovo come prima",
    nothingToUndo: "Niente da annullare. I file sono già come prima.",
    leftFiles: "Lasciati come sono",
    confirmUndoTitle: "Annullare tutto ciò che ha fatto questa richiesta?",
    confirmUndoDescription:
      "Tutti i file che ha cambiato tornano come prima. Quelli cambiati di nuovo nel frattempo restano come sono. Puoi annullare anche questo.",
    cancel: "Indietro",
    deleteForGood: "Elimina per sempre",
    emptyTrash: "Svuota cestino",
    confirmEraseTitle: "Eliminare questo file per sempre?",
    confirmEraseDescription:
      "{{path}} e tutte le sue versioni spariranno. Non si torna indietro.",
    confirmEmptyTitle: "Svuotare il cestino?",
    confirmEmptyDescription:
      "Tutti i file eliminati e le loro versioni spariranno. Non si torna indietro.",
    trashEmptyTitle: "Il cestino è vuoto",
    trashEmptyMessage:
      "I file eliminati restano qui finché non li elimini per sempre.",
    versionTitle: "Versione del {{date}}",
    emptyTitle: "Nessuna versione salvata",
    emptyMessage:
      "Qui trovi ogni modifica a questo file. Restano le ultime {{perFile}} per file.",
    fileGone:
      "Questo file non esiste più. Ripristinando una versione viene ricreato.",
    current: "Attuale",
    renamed: "Cambio di nome",
    byAi: "Modificato dall'IA",
    byUser: "Modificato da te",
    byBackground: "Modificato dalla tua IA di sua iniziativa",
    earlierChanges: "Modifiche precedenti a questo file: {{count}}",
    bySync: "Sincronizzato da un altro dispositivo",
    view: "Vedi",
    restore: "Ripristina",
    restoreBefore: "Ripristina la versione prima di questa modifica",
    restoring: "Ripristino...",
    restored:
      "Ripristinato. Il contenuto precedente è salvato come nuova versione.",
    alreadyCurrent:
      "Niente da ripristinare. Il file ha già esattamente questo contenuto.",
    undo: "Annulla ripristino",
    undone: "Ripristino annullato.",
    sameAsCurrent: "Questa versione coincide con il file attuale.",
    showContent: "Mostra contenuto",
    hideContent: "Nascondi contenuto",
    emptyContent: "File vuoto",
    confirmTitle: "Ripristinare questa versione?",
    confirmDescription:
      "{{path}} riprende il contenuto del {{date}}. Il contenuto attuale resta salvato come versione, quindi puoi tornare indietro.",
    confirmBeforeTitle: "Ripristinare la versione prima di questa modifica?",
    confirmBeforeDescription:
      "{{path}} torna com'era subito prima della modifica del {{date}}. Il contenuto attuale resta salvato come versione, quindi puoi tornare indietro.",
    confirmCancel: "Tieni il file attuale",
    confirmProceed: "Ripristina",
    failedTitle: "{{name}}: caricamento non riuscito",
    failedText: "I tuoi file non sono coinvolti.",
    retry: "Riprova",
  },
};
