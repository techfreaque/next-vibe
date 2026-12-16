import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Crea app IA open source con next-vibe | {{appName}}",
    category: "Sviluppatori",
    description:
      "next-vibe trasforma ogni endpoint in modulo web, comando CLI, strumento MCP, schermata nativa e skill per l'IA. Automatizza tutto il lavoro al computer.",
    imageAlt: "Piattaforma di sviluppo next-vibe: {{appName}}",
    keywords:
      "next-vibe, automazione AI, piattaforma per sviluppatori, automazione aziendale, integrazione ERP, automazione della produzione, {{appName}}",
    ogTitle: "Sviluppa con next-vibe: {{appName}}",
    ogDescription:
      "Un solo codice. Tutte le interfacce. Automatizza linee di produzione, sistemi ERP, flussi desktop: tutto ciò che una persona fa al computer.",
    twitterTitle: "Sviluppa con next-vibe: {{appName}}",
    twitterDescription:
      "Un solo codice. Tutte le interfacce. Automatizza linee di produzione, sistemi ERP, flussi desktop: tutto ciò che una persona fa al computer.",
  },

  hero: {
    eyebrow: "Carriere",
    title: "Il lavoro si fa in pubblico.",
    subtitle:
      "Qui trovi il lavoro, senza annunci di assunzione. Porta next-vibe ai tuoi clienti, automatizza attività reali e guadagna con le skill che pubblichi. Tutto quello che ti serve è su GitHub.",
    ctaPrimary: "Inizia a sviluppare",
    ctaSecondary: "Leggi la documentazione",
  },

  audience: {
    title: "Chi sviluppa con next-vibe",
    items: {
      freelancers: {
        title: "Freelance e agenzie",
        description:
          "Consegna ai clienti strumenti basati sull'AI senza costruire backend, CLI e interfacce separati. Un solo codice, tutte le interfacce.",
      },
      businessDevs: {
        title: "Sviluppatori gestionali",
        description:
          "Collega ERP, CRM o qualsiasi sistema interno ai flussi AI. Entrano i dati, escono le decisioni: niente codice collante.",
      },
      industrialDevs: {
        title: "Industria ed embedded",
        description:
          "Automatizza la configurazione dei dispositivi sulle linee di produzione. Attiva skill AI quando scattano i sensori. Misura con Vibe Sense, agisci con Autopilot.",
      },
      enterpriseDevs: {
        title: "Team enterprise",
        description:
          "Sostituisci strumenti frammentati con un'unica piattaforma. Web UI, CLI, MCP, app nativa: stesso endpoint, zero duplicazioni.",
      },
    },
  },

  useCases: {
    title: "Cosa puoi costruire",
    items: {
      erpIntegration: {
        title: "Integrazione con ERP e sistemi aziendali",
        description:
          "Passa i dati di produzione a una skill AI che classifica i difetti, aggiorna l'inventario o avvia i riordini. Il ponte è il tuo endpoint.",
      },
      desktopAutomation: {
        title: "Automazione completa del desktop",
        description:
          "next-vibe può controllare l'intero desktop, browser compreso. Compilazione di moduli, scraping, navigazione, operazioni sui file: lo scrivi una volta, gira ovunque.",
      },
      productionLine: {
        title: "Automazione delle linee di produzione",
        description:
          "Configura i dispositivi da remoto tramite endpoint. Avvia i controlli qualità con Vibe Sense. Quando una misura supera una soglia, risponde una skill AI.",
      },
      autopilotScheduling: {
        title: "Azioni AI programmate",
        description:
          "Autopilot esegue le tue skill a orari prestabiliti. Interroga una fonte dati ogni ora, riassume i log della notte, invia avvisi quando compaiono anomalie.",
      },
      vibeSenseMonitoring: {
        title: "Pipeline misura → decidi → agisci",
        description:
          "Vibe Sense misura qualsiasi cosa: produzione delle macchine, stato delle API, lunghezza delle code. Passa la lettura a una skill. La skill decide. Un endpoint agisce.",
      },
      skillEconomy: {
        title: "Vendi quello che costruisci",
        description:
          "Impacchetta la tua automazione in una skill. Condividi il link. Guadagna il {{directPct}} di ogni pagamento di chi si registra tramite quel link: ricorrente, finché paga.",
      },
    },
  },

  architecture: {
    title: "Una definizione. Tutte le interfacce.",
    subtitle:
      "Scrivi un file definition.ts per ogni funzionalità. Il resto viene generato.",
    surfaces: {
      web: "Modulo web",
      cli: "Comando CLI",
      mcp: "Strumento MCP",
      native: "Schermata nativa",
      cron: "Cron job",
      ai: "Skill richiamabile dall'AI",
    },
    description:
      "La piattaforma viene rilevata a runtime. Lo stesso endpoint che mostra una web UI a una persona diventa uno strumento richiamabile da un agente AI: senza codice in più.",
  },

  referral: {
    title: "Costruiscilo. Condividilo. Guadagnaci.",
    description:
      "Ogni skill che condividi porta con sé il tuo link referral. Il {{directPct}} di ogni pagamento degli utenti che porti. Più il {{skillBonusPct}} quando il link di qualcun altro porta un utente alla tua skill. Ricorrente, finché pagano.",
    cta: "Come funziona l'economia delle skill",
  },

  cta: {
    title: "Parti da un endpoint.",
    subtitle:
      "Aggiungi next-vibe a un progetto esistente in pochi minuti. Oppure parti dallo scaffold e pubblica oggi stesso uno strumento completo su tutte le interfacce.",
    primary: "Inizia",
    secondary: "Esplora gli articoli",
  },

  // kept for type compatibility
  post: {
    title: "Costruisci con next-vibe",
    description: "Endpoint della piattaforma per sviluppatori",
    form: {
      title: "Configurazione",
      description: "Configura i parametri",
    },
    response: {
      title: "Risposta",
      description: "Dati di risposta",
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      validation: {
        title: "Errore di convalida",
        description: "Parametri della richiesta non validi",
      },
      server: {
        title: "Errore del server",
        description: "Si è verificato un errore interno del server",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore sconosciuto",
      },
      network: {
        title: "Errore di rete",
        description: "Si è verificato un errore di rete",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Accesso non consentito",
      },
      notFound: {
        title: "Non trovato",
        description: "Risorsa non trovata",
      },
      conflict: {
        title: "Conflitto",
        description: "I dati sono in conflitto",
      },
    },
    success: {
      title: "Operazione riuscita",
      description: "Operazione completata",
    },
  },
};
