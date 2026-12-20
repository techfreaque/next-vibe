import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Varianti di percorso",
  description: "Gestisci le varianti registrate per i percorsi email",
  enums: {
    campaignType: {
      leadCampaign: "Campagna lead",
      newsletter: "Newsletter",
      signupNurture: "Onboarding nuovi iscritti",
      retention: "Fidelizzazione",
      winback: "Recupero utenti",
      transactional: "Transazionale",
      notification: "Notifica",
      system: "Sistema",
    },
  },
  get: {
    title: "Varianti di percorso",
    titleShort: "Varianti",
    description: "Elenca tutte le varianti di percorso email registrate",
    response: {
      id: "ID",
      variantKey: "Chiave variante",
      displayName: "Nome visualizzato",
      description: "Descrizione",
      weight: "Peso",
      active: "Attiva",
      campaignType: "Tipo di campagna",
      sourceFilePath: "Percorso file sorgente",
      senderName: "Nome mittente",
      companyName: "Nome azienda",
      companyEmail: "Email aziendale",
      checkErrors: "Errori di verifica",
      createdAt: "Creato il",
      updatedAt: "Aggiornato il",
      items: "Varianti",
      total: "Totale varianti",
    },
    errors: {
      unauthorized: {
        title: "Non autorizzato",
        description: "Richiesti privilegi di amministratore",
      },
      forbidden: { title: "Accesso negato", description: "Nessun permesso" },
      server: {
        title: "Errore del server",
        description: "Impossibile caricare le varianti di percorso",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      validation: {
        title: "Errore di validazione",
        description: "Parametri della richiesta non validi",
      },
      notFound: { title: "Non trovato", description: "Non trovato" },
      conflict: { title: "Conflitto", description: "Conflitto" },
      network: { title: "Errore di rete", description: "Errore di rete" },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Modifiche non salvate",
      },
    },
    success: {
      title: "Varianti caricate",
      description: "Varianti di percorso caricate con successo",
    },
  },
  post: {
    title: "Registra variante di percorso",
    titleShort: "Nuova variante",
    description: "Registra una nuova variante di percorso email",
    fields: {
      variantKey: {
        label: "Chiave variante",
        description:
          "Identificatore univoco (es. MY_VARIANT). Deve corrispondere a una chiave nell'enum EmailJourneyVariant.",
      },
      displayName: {
        label: "Nome visualizzato",
        description: "Nome leggibile per questa variante",
      },
      description: {
        label: "Descrizione",
        description: "Di cosa tratta questo percorso",
      },
      weight: {
        label: "Peso",
        description:
          "Peso per test A/B (1-100). Usato solo per campagne su lead freddi.",
      },
      campaignType: {
        label: "Tipo di campagna",
        description:
          "Tipo di campagna a cui è destinata questa variante (facoltativo)",
      },
      sourceFilePath: {
        label: "Percorso file sorgente",
        description:
          "Percorso relativo al file .email.tsx (es. journeys/my-variant.email)",
      },
      senderName: {
        label: "Nome mittente",
        description:
          "Nome mittente mostrato nel client email (es. Alex di Unbottled)",
      },
      companyName: {
        label: "Nome azienda",
        description: "Nome azienda mostrato nel footer o nel modello email",
      },
      companyEmail: {
        label: "Email aziendale",
        description:
          "Indirizzo email aziendale mostrato nel footer o nel modello email",
      },
    },
    errors: {
      unauthorized: {
        title: "Non autorizzato",
        description: "Richiesti privilegi di amministratore",
      },
      forbidden: { title: "Accesso negato", description: "Nessun permesso" },
      server: {
        title: "Errore del server",
        description: "Impossibile registrare la variante di percorso",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      validation: {
        title: "Errore di validazione",
        description: "Chiave o dati della variante non validi",
      },
      notFound: {
        title: "Non trovato",
        description: "Chiave variante non trovata nell'enum",
      },
      conflict: {
        title: "Conflitto",
        description: "Chiave variante già registrata",
      },
      network: { title: "Errore di rete", description: "Errore di rete" },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Modifiche non salvate",
      },
    },
    success: {
      title: "Variante registrata",
      description: "Variante di percorso registrata con successo",
    },
  },
  patch: {
    title: "Aggiorna variante di percorso",
    titleShort: "Modifica variante",
    description: "Aggiorna una variante di percorso email registrata",
    fields: {
      id: {
        label: "ID variante",
        description: "ID della variante da aggiornare",
      },
      active: {
        label: "Attiva",
        description: "Attiva o disattiva questa variante",
      },
      weight: {
        label: "Peso",
        description: "Peso per test A/B (1-100)",
      },
      displayName: {
        label: "Nome visualizzato",
        description: "Nome leggibile per questa variante",
      },
      description: {
        label: "Descrizione",
        description: "Di cosa tratta questo percorso",
      },
      senderName: {
        label: "Nome mittente",
        description: "Nome mittente mostrato nel client email",
      },
      companyName: {
        label: "Nome azienda",
        description: "Nome azienda mostrato nel footer o nel modello email",
      },
      companyEmail: {
        label: "Email aziendale",
        description:
          "Indirizzo email aziendale mostrato nel footer o nel modello email",
      },
    },
    errors: {
      unauthorized: {
        title: "Non autorizzato",
        description: "Richiesti privilegi di amministratore",
      },
      forbidden: { title: "Accesso negato", description: "Nessun permesso" },
      server: {
        title: "Errore del server",
        description: "Impossibile aggiornare la variante di percorso",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      validation: {
        title: "Errore di validazione",
        description: "Dati di aggiornamento non validi",
      },
      notFound: { title: "Non trovato", description: "Variante non trovata" },
      conflict: { title: "Conflitto", description: "Conflitto" },
      network: { title: "Errore di rete", description: "Errore di rete" },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Modifiche non salvate",
      },
    },
    success: {
      title: "Variante aggiornata",
      description: "Variante di percorso aggiornata con successo",
    },
  },
  widget: {
    title: "Varianti di percorso",
    refresh: "Aggiorna",
    register: "Registra variante",
    noVariants: "Nessuna variante registrata",
    activeLabel: "Attiva",
    inactiveLabel: "Inattiva",
    weightLabel: "Peso",
    campaignTypeLabel: "Tipo di campagna",
    sourceFileLabel: "File sorgente",
    toggleActivate: "Attiva",
    toggleDeactivate: "Disattiva",
    checkErrorsLabel: "Errori rilevati:",
    unsavedChanges: "modifiche non salvate",
    saving: "Salvataggio…",
    saveChanges: "Salva modifiche",
  },
};
