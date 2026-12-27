import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Cortex",
  backToChat: "Torna alla chat",
  description:
    "Esplora, modifica o elimina i file persistenti, i documenti, i thread e le skill della tua IA.",
  openFullPage: "Apri pagina intera",
  signIn: {
    title: "La tua IA ricorda, appena ti conosce.",
    description:
      "Cortex è la memoria della tua IA in tutte le chat. Accedi per vedere cosa sa e plasmarla.",
    logIn: "Accedi",
    signUp: "Crea account gratuito",
  },
  modal: {
    title: "Cortex",
    description: "Esplora e gestisci la memoria persistente della tua IA.",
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
    newFile: "Nuovo file",
    newFileTitle: "Percorso del nuovo file",
    newFileMessage:
      "I ricordi ({{memories}}) sono ciò che la tua IA sa di te e usa in ogni chat. I documenti ({{documents}}) sono le tue note e i file di progetto. Inserisci un percorso in una delle due cartelle.",
    newFileInvalid:
      "Il percorso deve essere un file in {{memories}} o {{documents}}.",
    newFileFailed: "Impossibile creare il file: {{message}}",
    newFileCreate: "Crea",
    cancel: "Annulla",
    delete: "Elimina",
    deleteTitle: "Eliminare {{name}}?",
    deleteMessage:
      "Il file viene rimosso dal tuo Cortex e la tua IA non lo vedrà più.",
    deleteFailed: "Impossibile eliminare: {{message}}",
    emptyGuide:
      "I ricordi sono ciò che la tua IA ricorda di te in ogni chat. I documenti sono le tue note e i file di progetto. Thread, skill, upload e le altre cartelle nascono dalle tue chat e qui sono in sola lettura. Crea un file in {{memories}} o {{documents}} per aggiungere i tuoi contenuti.",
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
    searchHint:
      "Premi Invio per cercare. Trova i nomi, il testo di documenti e ricordi e il messaggio inviato con un file.",
    searchNoResults: "Nessun risultato",
    searchFailed: "Ricerca non riuscita: {{message}}",
    fileFailed: "Impossibile aprire il file",
  },
};
