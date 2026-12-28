import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { providers: "Provider IA" },
  list: {
    title: "Provider IA",
    description:
      "Tutti i provider IA in un solo posto: accessi, quote, chiavi API e saldi. In cima trovi ciò che richiede attenzione.",
    refresh: "Controlla di nuovo",
    refreshDescription:
      "Interroga tutti i provider invece di usare i dati dell’ultimo minuto.",
    subscriptions: "Abbonamenti",
    quotas: "Quote",
    keys: "Chiavi API",
    writable: "Qui si possono salvare le chiavi",
    attention: "Da sistemare",
    rules: "Regole d’uso",
    back: "Indietro",
    notInstalled: "Non installato su questo server",
    signedOut: "Disconnesso",
    signedIn: "Connesso",
    signIn: "Accedi",
    signInAgain: "Accedi di nuovo",
    addAccount: "Aggiungi account",
    addKey: "Aggiungi chiave",
    replaceKey: "Sostituisci chiave",
    openAccount: "Apri account",
    readOnly: "Questo server legge le chiavi dal suo ambiente. Modificale lì.",
    balance: "Saldo {{amount}}",
    credits: "{{amount}} crediti",
    lowBelow: "Basso sotto {{amount}}",
    pausedUntil: "In pausa fino a {{time}}",
    asOf: "Aggiornato {{time}}",
    states: {
      rejected: "Chiave rifiutata",
      empty: "Saldo esaurito",
      paused: "Rifiutato dal provider",
      low: "Saldo basso",
      unreachable: "Non raggiungibile",
      restart: "Salvata, attiva dopo il riavvio",
      working: "Funziona",
      saved: "Salvata, nessuna verifica gratuita",
      missing: "Nessuna chiave",
    },
  },
  key: {
    title: "Chiave del provider",
    description:
      "Verifica una chiave API con il provider e la salva. Se viene rifiutata, non viene salvata.",
    envKey: "Impostazione",
    envKeyDescription: "Nome dell’impostazione, ad esempio OPENROUTER_API_KEY.",
    apiKey: "Chiave API",
    apiKeyDescription:
      "Verificata con una richiesta gratuita prima di salvarla.",
    provider: "Provider",
    checked: "Verificata dal provider",
    balance: "Saldo",
    submit: "Verifica e salva",
    saved: "Chiave salvata.",
    savedWorks: "{{provider}} ha accettato la chiave. È salvata.",
    savedUnchecked:
      "La chiave di {{provider}} è salvata. Questo provider non offre una verifica gratuita: sarà la prima richiesta a dire se funziona.",
    restart: "Riavvia il server per usarla.",
    getKey: "Ottieni una chiave da {{provider}}",
    errors: {
      unknownProvider: "Nessun provider usa questa impostazione.",
      rejected:
        "{{provider}} ha rifiutato questa chiave. Non è cambiato nulla. Controlla di averla copiata per intero.",
    },
  },
  errors: {
    validation: {
      title: "Controlla i dati",
      description: "Un valore manca o non è valido.",
    },
    network: {
      title: "Nessuna connessione",
      description: "Il server non è raggiungibile.",
    },
    unauthorized: {
      title: "Accesso non effettuato",
      description: "Accedi per gestire i provider.",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Solo gli admin possono gestire i provider.",
    },
    notFound: {
      title: "Non trovato",
      description: "Questo provider non esiste.",
    },
    server: {
      title: "Errore del server",
      description: "Impossibile caricare o salvare i provider.",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "È successo qualcosa di imprevisto.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate.",
    },
    conflict: {
      title: "Conflitto",
      description:
        "Le impostazioni sono cambiate nel frattempo. Ricarica e riprova.",
    },
  },
};
