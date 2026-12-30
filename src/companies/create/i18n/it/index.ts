import { translations as companyTranslations } from "@/companies/i18n/it";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: {
      owner: "Proprietario",
      admin: "Amministratore",
      member: "Membro",
      accountant: "Contabile",
      viewer: "Sola lettura",
    },
  },
  tags: {
    companies: "Aziende",
    create: "Creare",
  },
  post: {
    title: "Crea azienda",
    titleShort: "Nuova azienda",
    description:
      "Registra un'azienda. Ti verrà assegnato il ruolo di proprietario.",
    name: {
      label: "Nome dell'azienda",
      description: "Ragione sociale dell'azienda.",
      placeholder: "Acme GmbH",
    },
    type: {
      label: "A chi vendi?",
      description:
        "Indica se vendi ad aziende, a privati o se ti registri come persona fisica.",
      placeholder: "Scegli un tipo",
    },
    vatNumber: {
      label: "Partita IVA",
      description:
        "Numero di partita IVA, con il prefisso del Paese se previsto.",
      placeholder: "DE123456789",
    },
    sections: {
      additional: "Altri dati dell’azienda",
      identity: "Dati legali e fiscali",
      address: "Sede legale",
      contact: "Contatti",
    },
    taxId: {
      label: "Codice fiscale",
      description: "Identificativo fiscale nazionale",
      placeholder: "01234567890",
    },
    registrationNumber: {
      label: "Numero di registro",
      description: "Numero REA o di iscrizione al Registro delle imprese.",
      placeholder: "MI-1234567",
    },
    fiscalYearStart: {
      label: "Inizio esercizio fiscale",
      description: "Primo mese dell'esercizio contabile",
      placeholder: "Gennaio",
    },
    addressLine1: {
      label: "Via e numero civico",
      description: "Indirizzo della sede per fatture e adempimenti",
      placeholder: "Via Roma 12",
    },
    addressLine2: {
      label: "Indirizzo (riga 2)",
      description: "Interno, piano o dettagli aggiuntivi",
      placeholder: "Scala B",
    },
    postalCode: {
      label: "CAP",
      description: "Codice di avviamento postale",
      placeholder: "20121",
    },
    city: {
      label: "Città",
      description: "Comune o città",
      placeholder: "Milano",
    },
    region: {
      label: "Provincia o regione",
      description: "Provincia o regione (facoltativo)",
      placeholder: "Lombardia",
    },
    country: {
      label: "Paese",
      description: "Paese in cui la società è registrata",
      placeholder: "Seleziona il paese",
    },
    currency: {
      label: "Valuta predefinita",
      description: "Valuta usata di norma per le fatture.",
      placeholder: "EUR",
    },
    email: {
      label: "E-mail dell'azienda",
      description: "Indirizzo e-mail principale dell'azienda.",
      placeholder: "contact@company.com",
    },
    phone: {
      label: "Telefono della società",
      description: "Numero di telefono principale dell'azienda.",
      placeholder: "+43 1 234 5678",
    },
    website: {
      label: "Sito web",
      description: "Indirizzo del sito web dell'azienda",
      placeholder: "https://company.com",
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Controlla i campi del modulo e riprova",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi per creare un'azienda",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non hai il permesso di creare un'azienda",
      },
      conflict: {
        title: "Nome già in uso",
        description: "Una società con questo nome esiste già",
      },
      server: {
        title: "Errore del server",
        description: "Impossibile creare l'azienda. Riprova.",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      network: {
        title: "Errore di rete",
        description: "Controlla la connessione e riprova.",
      },
      notFound: {
        title: "Non trovato",
        description: "Risorsa non trovata",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Azienda creata",
      description:
        "La tua azienda è pronta. Ora puoi aggiungere i membri del team.",
    },
    response: {
      id: "ID azienda",
      name: "Nome dell'azienda",
    },
    widget: {
      next: "{{name}} è stata salvata. Prepara la contabilità per registrare il saldo in banca ed emettere fatture.",
      setupAccounting: "Configura la contabilità",
      viewCompany: "Apri azienda",
      back: "Torna alla lista",
    },
  },
};
