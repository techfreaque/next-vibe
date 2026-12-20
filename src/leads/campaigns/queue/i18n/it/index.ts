import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Coda campagne",
  description: "Lead attualmente attivi nelle campagne email",
  enums: {
    delivery: {
      stuck: "Invii bloccati",
      dueNow: "In scadenza ora",
      overdue: "In ritardo da oltre 24h",
      scheduled: "Pianificati",
      failed: "Non inviati",
      sent: "Inviati",
      opened: "Inviati e aperti",
      clicked: "Inviati con clic",
      unsubscribed: "Disiscritti",
      bounced: "Respinti",
    },
    emailJourneyVariantFilter: {
      all: "Tutti",
      uncensoredConvert: "Convertito senza censura",
      sideHustle: "Entrata extra",
      quietRecommendation: "Consiglio discreto",
      signupNurture: "Onboarding nuovi iscritti",
      retention: "Fidelizzazione",
      winback: "Recupero utenti",
      newsletterMay2026: "Newsletter maggio 2026",
      newsletterNov2026: "Newsletter novembre 2026",
    },
    emailCampaignStageFilter: {
      all: "Tutte",
    },
    emailCampaignStage: {
      notStarted: "Non avviata",
      initial: "Contatto iniziale",
      followup1: "Follow-up 1",
      followup2: "Follow-up 2",
      followup3: "Follow-up 3",
      nurture: "Fidelizzazione",
      reactivation: "Riattivazione",
    },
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
    campaignTypeFilter: {
      all: "Tutti",
    },
  },
  get: {
    title: "Coda campagne",
    titleShort: "Coda campagne",
    description:
      "Visualizza l'elenco paginato dei lead attualmente nelle campagne email",
    fields: {
      delivery: {
        label: "Stato email",
        description:
          "Lead con un'email in questo stato. Inviati, aperti, cliccati, disiscritti, respinti e non inviati usano l'intervallo di date",
        placeholder: "Qualsiasi stato",
      },
      journeyVariant: {
        label: "Variante di percorso",
        description: "Solo email di questo percorso",
        placeholder: "Qualsiasi percorso",
      },
      stage: {
        label: "Fase",
        description: "Solo email di questa fase della campagna",
        placeholder: "Qualsiasi fase",
      },
      locale: {
        label: "Lingua/regione",
        description: "Lingua renderizzata (it-IT) o codice lingua (it)",
        placeholder: "Qualsiasi lingua",
      },
      eventFrom: {
        label: "Dal",
        description: "Primo giorno dell'intervallo degli eventi email",
      },
      eventTo: {
        label: "Al",
        description: "Ultimo giorno dell'intervallo degli eventi email",
      },
      page: {
        label: "Pagina",
        description: "Numero di pagina",
      },
      pageSize: {
        label: "Elementi per pagina",
        description: "Numero di record per pagina",
      },
      campaignType: {
        label: "Tipo di campagna",
        description: "Filtra per tipo di campagna",
      },
    },
    response: {
      matchedAt: "Corrispondenza più recente",
      matchedSubject: "Oggetto dell'email corrispondente",
      daysOverdue: "Giorni di ritardo",
      nextSubject: "Oggetto pianificato",
      leadId: "ID lead",
      leadEmail: "Email",
      businessName: "Azienda",
      campaignType: "Tipo di campagna",
      journeyVariant: "Variante di percorso",
      currentStage: "Fase attuale",
      nextScheduledAt: "Prossima email",
      emailsSent: "Inviate",
      emailsOpened: "Aperte",
      emailsClicked: "Clic",
      startedAt: "Avviata il",
      total: "Totale",
      page: "Pagina",
      pageSize: "Elementi per pagina",
      items: "Elementi in coda",
    },
    errors: {
      unauthorized: {
        title: "Non autorizzato",
        description: "Devi accedere per visualizzare la coda delle campagne",
      },
      forbidden: {
        title: "Accesso negato",
        description:
          "Non hai i permessi per visualizzare la coda delle campagne",
      },
      server: {
        title: "Errore del server",
        description: "Errore durante il caricamento della coda delle campagne",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      validation: {
        title: "Errore di validazione",
        description: "Parametri di input non validi",
      },
    },
    success: {
      title: "Coda recuperata",
      description: "Coda delle campagne caricata con successo",
    },
  },
  widget: {
    matchedEvents:
      "Una riga per lead. Ogni riga mostra l'evento corrispondente più recente.",
    overdueDays: "In ritardo di {{days}} giorni, mai inviata",
    titleWithCount: "Coda campagne ({{count}})",
    eventWindow: "Eventi email dal {{from}} al {{to}}",
    title: "Coda campagne",
    refresh: "Aggiorna",
    noData: "Nessuna voce nella coda campagne",
    emptyDescription:
      "Le email in coda e i lead con campagne attive compaiono qui.",
    back: "Indietro",
    loading: "Caricamento coda campagne",
    selectedLead: "Lead selezionato",
    clearFilters: "Azzera filtri",
    leadEmpty: "Nessuna voce in coda per questo lead",
    firstPage: "Vai alla prima pagina",
    scheduledFor: "Pianificata per il {{date}}",
    noScheduledEmail: "Nessuna email pianificata",
    deliveryStats: "{{sent}} inviate · {{opened}} aperte · {{clicked}} clic",
    startedOn: "Avviata il {{date}}",
    openLead: "Apri lead",
    openLeadNamed: "Apri lead {{recipient}}",
    previous: "Precedente",
    next: "Successiva",
    pagination: "Pagina {{page}} di {{totalPages}} · {{total}} lead",
  },
};
