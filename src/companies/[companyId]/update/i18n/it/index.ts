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
    update: "Aggiornamento",
    management: "Gestione",
  },
  patch: {
    logo: {
      label: "Logo",
      description:
        "Compare su fatture, note di credito e preventivi. PNG, JPG, WebP o SVG.",
      remove: "Rimuovi logo",
      removed: "Il logo verrà rimosso al salvataggio.",
      notReadable:
        "Non riusciamo a leggere questo file come immagine. Scegli PNG, JPG, WebP o SVG.",
    },
    title: "Modifica azienda",
    titleShort: "Modifica azienda",
    description:
      "Nome, indirizzo, numeri fiscali e logo della tua azienda. Possono modificarli proprietari e amministratori.",
    companyId: {
      label: "ID azienda",
      description: "Azienda di cui vuoi modificare i dati.",
    },
    name: {
      label: "Nome dell'azienda",
      description: "Ragione sociale dell'azienda.",
      placeholder: "Acme GmbH",
    },
    type: {
      label: "A chi vendi?",
      description: "Modello di business",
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
      placeholder: "",
    },
    addressLine2: {
      label: "Indirizzo (riga 2)",
      description: "Interno, piano o dettagli aggiuntivi",
      placeholder: "",
    },
    postalCode: {
      label: "CAP",
      description: "Codice di avviamento postale",
      placeholder: "",
    },
    city: {
      label: "Città",
      description: "Comune o città",
      placeholder: "",
    },
    region: {
      label: "Provincia o regione",
      description: "Provincia o regione (facoltativo)",
      placeholder: "",
    },
    country: {
      label: "Paese",
      description: "Paese di registrazione",
      placeholder: "Scegli un Paese",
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
        description: "Controlla il modulo e riprova",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi per aggiornare i dettagli dell'azienda",
      },
      forbidden: {
        title: "Accesso negato",
        description:
          "Solo proprietari e amministratori possono modificare i dati aziendali.",
      },
      conflict: {
        title: "Conflitto",
        description: "Conflitto tra i dati.",
      },
      server: {
        title: "Errore del server",
        description: "Qualcosa è andato storto. Riprova.",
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
        title: "Società non trovata",
        description: "Questa azienda non esiste.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Dati aziendali aggiornati",
      description: "I dati dell'azienda sono stati salvati.",
    },
    response: {
      id: "ID azienda",
      name: "Nome dell'azienda",
    },
    widget: {
      next: "Le modifiche a {{name}} sono state salvate. Puoi controllarle o creare una fattura.",
      back: "Indietro",
      successLabel: "Azienda aggiornata",
      viewCompany: "Apri azienda",
    },
  },
};
