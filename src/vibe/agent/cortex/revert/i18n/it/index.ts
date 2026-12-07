import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Annulla modifica al file",
    titleShort: "Annulla modifica",
    description:
      "Annulla un cortex-edit o cortex-write: il file torna alla versione di prima di quella modifica. Passa la revisionId presa dal risultato della modifica. Se il file è cambiato di nuovo dopo, la chiamata si ferma con un conflitto; imposta force a true per ripristinare comunque la versione precedente e scartare le modifiche successive.",
    dynamicTitle: "{{path}} ripristinato",
    status: {
      loading: "Ripristino...",
      done: "Ripristinato",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      revisionId: {
        label: "Revisione",
        description: "revisionId dal risultato di cortex-edit o cortex-write",
      },
      force: {
        label: "Sovrascrivi le modifiche successive",
        description:
          "Ripristina la versione precedente anche se il file è cambiato dopo la modifica",
      },
    },
    submitButton: {
      label: "Annulla modifica",
      loadingText: "Ripristino...",
    },
    response: {
      path: { content: "Percorso" },
      changed: { text: "Ripristinato" },
      forced: { text: "Modifiche successive sovrascritte" },
      size: { text: "Dimensione" },
      updatedAt: { content: "Aggiornato" },
      newRevisionId: { content: "Revisione per tornare indietro" },
      diff: { content: "Cosa è cambiato" },
    },
    errors: {
      validation: {
        title: "Dati non validi",
        description: "Indica una revisionId presa da una modifica",
      },
      network: { title: "Offline", description: "Server non raggiungibile" },
      unauthorized: { title: "Non connesso", description: "Accedi prima" },
      forbidden: {
        title: "Accesso negato",
        description: "Non puoi modificare questo file",
      },
      notFound: {
        title: "Revisione non trovata",
        description: "La cronologia di questa modifica non è più salvata",
      },
      revisionNotFound:
        "La cronologia di questa modifica non è più salvata. Per ogni file teniamo solo le ultime {{perFile}} modifiche.",
      server: {
        title: "Errore del server",
        description: "Ripristino non riuscito",
      },
      unknown: { title: "Errore", description: "Qualcosa è andato storto" },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Prima salva o scarta",
      },
      conflict: {
        title: "File cambiato nel frattempo",
        description: "Il file è cambiato dopo questa modifica",
      },
      changedSince:
        "{{path}} è cambiato dopo questa modifica. Annullare ora cancella anche quelle modifiche successive. Richiama con force: true per ripristinare comunque la versione precedente.",
      fileGone:
        "{{path}} è stato eliminato o spostato dopo questa modifica. Richiama con force: true per ricrearlo con il contenuto precedente.",
    },
    success: {
      title: "Ripristinato",
      description: "Il file è tornato alla versione precedente",
    },
    widget: {
      showAll: "Mostra tutto il diff ({{count}})",
      showLess: "Mostra meno",
      truncated: "Diff accorciato. Il resto lo trovi nel file.",
      noLineChanges: "Nessuna riga cambiata",
      revert: "Annulla questa modifica",
      reverting: "Ripristino...",
      reverted: "Fatto. Il file è tornato com'era prima di questa modifica.",
      revertedForced:
        "Fatto. La versione precedente ha sostituito le modifiche successive.",
      alreadyReverted:
        "Niente da annullare. Il file è già com'era prima di questa modifica.",
      conflictTitle: "Il file è cambiato dopo questa modifica",
      conflictDescription:
        "Ripristinare la versione precedente butta via anche tutto quello che è stato cambiato dopo.",
      restoreAnyway: "Ripristina comunque la versione precedente",
      confirmTitle: "Sovrascrivere le modifiche successive?",
      confirmDescription:
        "{{path}} torna com'era prima di questa modifica. Quello che è cambiato dopo va perso, a meno che tu non annulli il ripristino.",
      confirmCancel: "Tieni il file attuale",
      confirmProceed: "Ripristina comunque",
      undoRevert: "Annulla il ripristino",
      cliHint: "Annulla: vibe cortex-revert --revisionId={{revisionId}}",
    },
  },
};
