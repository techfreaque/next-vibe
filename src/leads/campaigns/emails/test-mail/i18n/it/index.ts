import { regionalCountryNames } from "next-vibe/core/i18n/core/regions";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Lead",
  countries: {
    ...regionalCountryNames("it"),
    global: "Globale",
    de: "Germania",
    pl: "Polonia",
    fr: "Francia",
    us: "Stati Uniti",
  },
  languages: {
    it: "Italiano",
    es: "Spagnolo",
    sk: "Slovacco",
    hi: "Hindi",
    pt: "Portoghese",
    id: "Indonesiano",
    en: "Inglese",
    de: "Tedesco",
    pl: "Polacco",
    fr: "Francese",
  },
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
    emailJourneyVariant: {
      uncensoredConvert: "Convertito senza censura",
      sideHustle: "Entrata extra",
      quietRecommendation: "Consiglio discreto",
      signupNurture: "Onboarding nuovi iscritti",
      retention: "Fidelizzazione",
      winback: "Recupero utenti",
      newsletterMay2026: "Newsletter maggio 2026",
      newsletterNov2026: "Newsletter novembre 2026",
    },
    emailCampaignStage: {
      notStarted: "Non avviata",
      initial: "Iniziale",
      followup1: "Follow-up 1",
      followup2: "Follow-up 2",
      followup3: "Follow-up 3",
      nurture: "Fidelizzazione",
      reactivation: "Riattivazione",
    },
    leadStatus: {
      new: "Nuovo",
      pending: "In attesa",
      campaignRunning: "Campagna attiva",
      websiteUser: "Utente sito web",
      newsletterSubscriber: "Iscritto newsletter",
      inContact: "In contatto",
      signedUp: "Registrato",
      subscriptionConfirmed: "Iscrizione confermata",
      unsubscribed: "Disiscritto",
      bounced: "Respinto",
      invalid: "Non valido",
    },
    leadSource: {
      website: "Sito web",
      socialMedia: "Social media",
      emailCampaign: "Campagna email",
      referral: "Referral",
      csvImport: "Importazione CSV",
    },
  },
  tags: {
    campaigns: "Campagne",
    leads: "Lead",
  },
  post: {
    title: "Email di prova",
    titleShort: "Email di prova",
    description: "Invia un'email di prova con dati lead personalizzati",
    form: {
      title: "Configurazione email di prova",
      description:
        "Configura i parametri dell'email di prova e i dati del lead",
    },
    campaignType: {
      label: "Tipo di campagna",
      description: "Tipo di campagna email",
      placeholder: "Inserisci il tipo di campagna",
    },
    emailJourneyVariant: {
      label: "Variante di percorso",
      description: "Variante di test A/B per il percorso email",
      placeholder: "Scegli una variante di percorso",
    },
    emailCampaignStage: {
      label: "Fase della campagna",
      description: "Fase attuale nella campagna email",
      placeholder: "Scegli una fase della campagna",
    },
    testEmail: {
      label: "Indirizzo email di prova",
      description: "Indirizzo a cui inviare l'email di prova",
      placeholder: "test@example.com",
    },
    leadData: {
      title: "Dati del lead",
      description: "Informazioni del lead per generare il modello",
      businessName: {
        label: "Nome azienda",
        description: "Nome dell'azienda",
        placeholder: "Acme Corporation",
      },
      contactName: {
        label: "Nome contatto",
        description: "Nome della persona di contatto",
        placeholder: "Mario Rossi",
      },
      website: {
        label: "Sito web",
        description: "URL del sito web aziendale",
        placeholder: "https://example.com",
      },
      country: {
        label: "Paese",
        description: "Codice paese",
        placeholder: "GLOBAL",
      },
      language: {
        label: "Lingua",
        description: "Codice lingua preferita",
        placeholder: "it",
      },
      status: {
        label: "Stato",
        description: "Stato del lead",
        placeholder: "NEW",
      },
      source: {
        label: "Origine",
        description: "Origine del lead",
        placeholder: "WEBSITE",
      },
      notes: {
        label: "Note",
        description: "Note aggiuntive sul lead",
        placeholder: "Aggiungi eventuali note",
      },
    },
    response: {
      title: "Risultato email di prova",
      description: "Esito dell'invio dell'email di prova",
      success: {
        content: "Inviata",
      },
      messageId: {
        content: "ID messaggio",
      },
      testEmail: {
        content: "Email di prova",
      },
      subject: {
        content: "Oggetto email",
      },
      sentAt: {
        content: "Inviata il",
      },
    },
    errors: {
      unauthorized: {
        title: "Non autorizzato",
        description: "Autenticazione richiesta",
      },
      validation: {
        title: "Errore di validazione",
        description: "Parametri della richiesta non validi",
      },
      server: {
        title: "Errore del server",
        description: "Si è verificato un errore interno del server",
        detail: "Invio di prova non riuscito: {{error}}",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      network: {
        title: "Errore di rete",
        description: "Si è verificato un errore di rete",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non hai i permessi per accedere",
      },
      notFound: {
        title: "Non trovato",
        description: "Risorsa non trovata",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono modifiche non salvate",
      },
      conflict: {
        title: "Conflitto",
        description: "Si è verificato un conflitto di dati",
      },
      templateNotFound: {
        title:
          "Nessun modello per {{emailJourneyVariant}} / {{emailCampaignStage}}",
        description: "Modello email non trovato per i parametri specificati",
      },
      sendingFailed: {
        title: "Invio a {{recipient}} non riuscito ({{subject}}): {{error}}",
        description: "Impossibile inviare l'email di prova",
      },
    },
    success: {
      title: "Inviata",
      description: "Email di prova inviata con successo",
    },
    selectionCriteria: "Criteri di selezione SMTP",
    widget: {
      title: "Invia email di prova",
      send: "Invia email di prova",
      sending: "Invio in corso...",
      successMessage: "Email di prova inviata con successo",
      sentTo: "Inviata a: ",
      subject: "Oggetto: ",
      sentAt: "Inviata il: ",
      campaignConfig: "Configurazione campagna",
      sendAnother: "Invia un'altra",
    },
  },
};
