import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Cortex",
  backToChat: "Torna a Chat",
  description:
    "La memoria persistente del tuo AI. File, documenti, thread, competenze: sfogliare, modificare, eliminare.",
  openFullPage: "Aprire la pagina completa",
  signIn: {
    title: "Il tuo AI ricorda. Una volta che ti conosce.",
    description:
      "Cortex è la memoria di AI attraverso ogni chat. Accedi per vedere cosa sa e modellarlo.",
    logIn: "Accedi",
    signUp: "Crea un account gratuito",
  },
  modal: {
    title: "Cortex",
    description: "Sfoglia e gestisci la memoria persistente del tuo AI.",
  },
  workspace: {
    explorer: "Esplora",
    searchTab: "Cerca",
    filterPlaceholder: "Filtra per nome file",
    refresh: "Aggiorna",
    loading: "Caricamento",
    emptyFolder: "Cartella vuota",
    loadFailed: "Impossibile caricare la cartella",
    retry: "Riprova",
    noFilterMatch:
      "Nessun file caricato corrisponde. Apri altre cartelle o cerca nei contenuti.",
    showTree: "Mostra albero dei file",
    hideTree: "Nascondi albero dei file",
    quickOpen: "Vai al file",
    quickOpenPlaceholder: "Scrivi un nome di file",
    quickOpenEmpty: "Nessun file trovato",
    quickOpenOpenFiles: "File aperti",
    quickOpenFiles: "File",
    quickOpenSearch: 'Cerca "{{query}}" nei contenuti',
    emptyTitle: "Nessun file aperto",
    emptyMessage:
      "Scegli un file dall'albero o premi {{shortcut}} per raggiungerlo subito.",
    save: "Salva",
    saving: "Salvataggio",
    saveFailed: "Non salvato: {{message}}",
    readOnly: "Sola lettura",
    readOnlyHint: "Nasce dalle tue chat, competenze o attività. Modificalo lì.",
    unsaved: "Modifiche non salvate",
    closeTab: "Chiudi {{name}}",
    discardTitle: "Scartare le modifiche a {{name}}?",
    discardMessage:
      "Perderai tutto ciò che hai scritto dall'ultimo salvataggio.",
    discard: "Scarta",
    keepEditing: "Continua a modificare",
    stats: "{{lines}} righe, {{size}}",
    history: "Cronologia",
    closeHistory: "Chiudi cronologia",
    restoreDiff: "Cosa cambia un ripristino nel file attuale",
    changeDiff: "Cosa ha fatto questa modifica",
    noDiff: "Nessuna differenza",
    diffTruncated: "Diff lungo, accorciato.",
    unsavedBeforeRestore:
      "Salva o scarta le modifiche prima di ripristinare una versione.",
    searchPlaceholder: "Cerca in nomi e contenuti",
    searchHint: "Premi Invio per cercare. Trova nomi di file e testo.",
    searchNoResults: "Nessun risultato",
    searchFailed: "Ricerca non riuscita: {{message}}",
    fileFailed: "Impossibile aprire il file",
  },
};
