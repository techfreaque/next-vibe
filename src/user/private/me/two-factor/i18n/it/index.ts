import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Profilo utente",
  title: "Autenticazione a due fattori",
  titleShort: "Due fattori",
  description:
    "Proteggi il tuo account con un codice monouso da un'app di autenticazione. Configurala, disattivala o rigenera i codici di recupero.",
  tag: "due-fattori",
  enums: {
    action: {
      status: "Stato",
      setup: "Avvia configurazione",
      enable: "Conferma e attiva",
      disable: "Disattiva",
      regenerate: "Rigenera codici di recupero",
    },
  },
  fields: {
    action: {
      label: "Azione",
      description:
        "status, setup, enable, disable o regenerate. Setup restituisce una chiave segreta, poi enable la conferma con un codice.",
    },
    code: {
      label: "Codice di autenticazione",
      description:
        "Codice a 6 cifre dalla tua app di autenticazione o un codice di recupero.",
      placeholder: "123456",
    },
    password: {
      label: "Password",
      description:
        "La password del tuo account (in alternativa al codice per disattivare).",
      placeholder: "La tua password",
    },
  },
  response: {
    enabled: "Autenticazione a due fattori attiva",
    message: "Stato",
    recoveryCodesRemaining: "Codici di recupero rimanenti",
    otpauthUri: "URI dell'autenticatore",
    secret: "Chiave segreta",
    qrDataUri: "Codice QR",
    recoveryCodes: "Codici di recupero",
  },
  widget: {
    back: "Indietro",
    statusOn: "Attiva",
    statusOff: "Disattiva",
    offIntro:
      "Aggiungi un secondo passaggio all'accesso. Anche con la tua password, nessuno entra senza il codice dal tuo telefono.",
    startSetup: "Configura due fattori",
    setupStep1:
      "1. Scansiona questo codice QR con un'app di autenticazione (Google Authenticator, Aegis, 1Password, Authy).",
    setupStep2:
      "Non riesci a scansionarlo? Inserisci questa chiave manualmente:",
    setupStep3:
      "2. Inserisci il codice a 6 cifre mostrato dall'app per confermare.",
    confirm: "Conferma e attiva",
    confirming: "Conferma in corso…",
    cancelSetup: "Annulla",
    onIntro:
      "L'accesso richiede un codice dalla tua app di autenticazione. Codici di recupero rimanenti: {{count}}.",
    recoveryTitle: "Salva i tuoi codici di recupero",
    recoveryHint:
      "Ogni codice vale una sola volta se perdi il telefono. Vengono mostrati solo ora. Conservali al sicuro.",
    recoveryCopy: "Copia i codici",
    recoveryCopied: "Copiati",
    recoveryDone: "Li ho salvati",
    manageTitle: "Gestisci",
    manageHint:
      "Inserisci un codice attuale dell'autenticatore (o un codice di recupero) per modificare le impostazioni.",
    regenerate: "Rigenera codici di recupero",
    disable: "Disattiva due fattori",
    disablePasswordHint: "Oppure conferma con la tua password:",
    working: "Elaborazione...",
  },
  errors: {
    notConfigured:
      "L'autenticazione a due fattori richiede una chiave server (JWT_SECRET_KEY) che non è configurata.",
    alreadyEnabled:
      "L'autenticazione a due fattori è già attiva. Disattivala prima di ripetere la configurazione.",
    notEnabled: "L'autenticazione a due fattori non è attiva.",
    noPendingSetup: "Nessuna configurazione in corso. Avviala prima.",
    codeRequired: "Inserisci il codice a 6 cifre.",
    invalidCode: "Codice non valido. Controlla l'ora sul telefono e riprova.",
    credentialRequired:
      "Inserisci un codice attuale, un codice di recupero o la tua password.",
    invalidPassword: "Password errata.",
    tooManyAttempts:
      "Troppi tentativi errati. Attendi qualche minuto e riprova.",
    userNotFound: "Account non trovato.",
    failed: "Impossibile aggiornare le impostazioni a due fattori.",
    validation: {
      title: "Errore di convalida",
      description: "Controlla i dati inseriti e riprova",
    },
    unauthorized: {
      title: "Autenticazione richiesta",
      description: "Devi aver effettuato l'accesso per gestire i due fattori",
    },
    server: {
      title: "Errore del server",
      description: "Impossibile aggiornare l'autenticazione a due fattori",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore imprevisto",
    },
    network: {
      title: "Errore di rete",
      description: "Connessione di rete non riuscita",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Non hai il permesso di farlo.",
    },
    notFound: {
      title: "Non trovato",
      description: "Account non trovato",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate",
    },
    conflict: {
      title: "Conflitto",
      description: "Si è verificato un conflitto",
    },
  },
  success: {
    title: "Due fattori aggiornata",
    description: "Le impostazioni a due fattori sono state salvate",
    status: "Stato dell'autenticazione a due fattori caricato.",
    setupStarted:
      "Scansiona il codice QR, poi conferma con un codice per attivarla.",
    enabled:
      "Autenticazione a due fattori attiva. Salva ora i tuoi codici di recupero: vengono mostrati una sola volta.",
    disabled: "Autenticazione a due fattori disattivata.",
    regenerated:
      "Nuovi codici di recupero generati. Quelli vecchi non funzionano più.",
  },
};
