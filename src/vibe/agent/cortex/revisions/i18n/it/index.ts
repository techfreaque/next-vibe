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
      write: "Scrittura",
      revert: "Annullamento",
      restore: "Ripristino",
      create: "Creazione",
      delete: "Eliminazione",
      move: "Spostamento",
      protect: "Protezione",
      pin: "Fissa",
      unpin: "Non fissare più",
    },
  },
  fields: {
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
      "Elenca le versioni salvate di un file Cortex, dalla più recente. Ogni voce è una modifica: quando è avvenuta, chi l'ha fatta (IA o utente), con quale strumento (edit, write, revert, restore), quante righe ha aggiunto e rimosso e se coincide con il file attuale. cortex-revision mostra una versione e il suo diff rispetto al file attuale, cortex-restore la riporta indietro. Per ogni file teniamo le ultime 20 modifiche.",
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
  widget: {
    versionTitle: "Versione del {{date}}",
    emptyTitle: "Nessuna versione salvata",
    emptyMessage:
      "Qui trovi ogni modifica a questo file. Restano le ultime {{perFile}} per file.",
    fileGone:
      "Questo file non esiste più. Ripristinando una versione viene ricreato.",
    current: "Attuale",
    byAi: "Modificato dall'IA",
    byUser: "Modificato da te",
    byBackground: "Modificato da un'esecuzione in background",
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
  },
};
