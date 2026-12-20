import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Google Sheets",
  titleShort: "Google Sheets",
  description:
    "Aggiungi automaticamente ogni nuovo contatto come riga nel tuo foglio Google. Collega il tuo account Google senza chiavi API.",
  connect: {
    label: "Collega account Google",
    description:
      "Accedi con Google per autorizzare l'accesso ai tuoi fogli di calcolo",
  },
  connected: {
    label: "Collegato",
    description: "Il tuo account Google è collegato",
  },
  spreadsheetId: {
    label: "Foglio di calcolo",
    description: "Seleziona il foglio di calcolo in cui aggiungere i contatti",
    placeholder: "Seleziona un foglio di calcolo...",
  },
  sheetTab: {
    label: "Scheda del foglio (facoltativa)",
    description:
      "Il nome della scheda nel foglio di calcolo. Lascia vuoto per usare la prima scheda.",
    placeholder: "es. Contatti",
  },
  saveTag: "lead-magnet-google-sheets",
  saveTitle: "Salva configurazione Google Sheets",
  saveDescription: "Collega il tuo foglio Google per raccogliere contatti",
  saveSuccess: {
    title: "Collegato",
    description: "I nuovi contatti appariranno come righe nel tuo foglio.",
  },
  oauthStart: {
    title: "Collega Google Sheets",
    description:
      "Avvia il flusso Google OAuth per autorizzare l'accesso ai fogli di calcolo",
  },
  oauthCallback: {
    title: "Callback OAuth Google Sheets",
    description:
      "Gestisce lo scambio del codice OAuth dopo il reindirizzamento da Google",
  },
  sheetsList: {
    title: "Elenco fogli di calcolo",
    titleShort: "Fogli di calcolo",
    description:
      "Restituisce l'elenco dei fogli di calcolo accessibili dall'account Google collegato",
  },
  errors: {
    validation: {
      title: "Errore di convalida",
      description: "Controlla i dati inseriti",
    },
    unauthorized: {
      title: "Autenticazione richiesta",
      description: "Accedi per continuare",
    },
    forbidden: { title: "Accesso negato", description: "Accesso negato" },
    notFound: {
      title: "Non trovato",
      description: "Risorsa non trovata",
    },
    conflict: {
      title: "Conflitto",
      description: "Si è verificato un conflitto",
    },
    network: {
      title: "Errore di rete",
      description: "Si è verificato un errore di rete",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate",
    },
    internal: {
      title: "Errore del server",
      description: "Si è verificato un errore interno",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore sconosciuto",
    },
    oauthFailed: "Autorizzazione Google non riuscita. Riprova.",
    noRefreshToken:
      "Google non ha restituito un token di aggiornamento. Scollega e ricollega il tuo account.",
    sheetsApiFailed:
      "Impossibile caricare i fogli di calcolo. Controlla la connessione con Google.",
    appendFailed:
      "Impossibile scrivere nel foglio Google. Il token potrebbe essere scaduto.",
  },
  response: {
    provider: "Provider",
    isActive: "Attivo",
    spreadsheetId: "ID foglio di calcolo",
    sheetTab: "Scheda del foglio",
    sheets: "Fogli di calcolo",
    connected: "Collegato",
  },
  widget: {
    connectTitle: "Collega Google Sheets",
    connectDescription:
      "Accedi con Google per aggiungere automaticamente ogni nuovo contatto come riga nel tuo foglio di calcolo.",
    redirectNote:
      "Verrai reindirizzato a Google per autorizzare l'accesso ai fogli di calcolo.",
    reconnect: "Ricollega",
    loading: "Caricamento fogli...",
    noSheets: "Nessun foglio di calcolo trovato",
    refresh: "Aggiorna elenco",
    selectRequired: "Seleziona un foglio di calcolo",
    saveFailed: "Impossibile salvare. Riprova.",
    saving: "Salvataggio...",
  },
};
