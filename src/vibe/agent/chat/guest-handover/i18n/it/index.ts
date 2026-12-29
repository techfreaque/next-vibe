import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { maintenance: "Manutenzione" },
  post: {
    title: "Passa i contenuti degli ospiti agli account",
    titleShort: "Contenuti degli ospiti",
    description:
      "Assegna i risultati di Create, le chat e le cartelle creati come ospite all'account con cui quel visitatore si è registrato. Chi ha due account resta com'è.",
    submit: "Esegui",
    dryRun: "Prova a vuoto",
    dryRunHint: "Mostra cosa verrebbe spostato senza cambiare nulla",
    undoKeys: "Annulla queste voci",
    undoKeysHint:
      "Chiavi di annullamento di un'esecuzione precedente. Tornano all'ospite, il resto non cambia.",
    found: "Trovate",
    changed: "Modificate",
    accounts: "Account",
    rows: "Voci",
    nothing: "Niente in sospeso",
    nothingHint:
      "Tutte le voci degli ospiti con un proprietario certo sono già nel loro account.",
    kindLabel: "Tipo",
    kind: { studio: "Risultato di Create", folder: "Cartella", chat: "Chat" },
    undoKey: "Chiave di annullamento",
    account: "Account",
    success: "Esecuzione completata",
    errors: {
      validation: {
        title: "Controlla le chiavi di annullamento",
        description: "Almeno una chiave non è valida.",
      },
      access: {
        title: "Accesso negato",
        description: "Solo gli admin possono eseguirlo.",
      },
      server: {
        title: "Esecuzione non riuscita",
        description: "Non è cambiato nulla. La causa è nel registro errori.",
      },
      network: {
        title: "Nessuna connessione",
        description: "Controlla la connessione e riprova.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "I dati non sono ancora stati inviati.",
      },
    },
  },
};
