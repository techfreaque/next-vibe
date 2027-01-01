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
    get: "Consulta",
  },
  get: {
    title: "Profilo aziendale",
    titleShort: "Profilo aziendale",
    description: "Visualizza le informazioni dell'azienda",
    companyId: {
      label: "ID azienda",
      description: "Azienda da consultare.",
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "L'ID dell'azienda non è valido.",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi per visualizzare i dettagli dell'azienda",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non fai parte di questa azienda.",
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
        description: "Questa società non esiste o hai perso l'accesso",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Dati aziendali caricati",
      description: "Ora puoi consultare i dati dell'azienda.",
    },
    widget: {
      nextInvoiceSequence: "Prossimo numero di fattura previsto",
      address: "Indirizzo",
      addressMissing: "Manca. Deve comparire sulle tue fatture.",
      taxNumberMissing:
        "Manca. Le tue fatture devono riportare questo numero o la partita IVA.",
      addTaxNumber: "Aggiungi il codice fiscale",
      addAddress: "Aggiungi indirizzo",
      bankAccount: "Conto bancario",
      bankAccountMissing: "Nessun conto bancario salvato",
      addBankAccount: "Aggiungi conto bancario",
      activeMembers: "Membri attivi",
      backToList: "Aziende",
      type: "Tipo di azienda",
      loadFailed: "Impossibile caricare questa azienda",
      retry: "Riprova",
      related: "Lavora in questa azienda",
      setupAccounting: "Configura la contabilità",
      back: "Indietro",
      loading: "Caricamento dei dati aziendali…",
      edit: "Modifica",
      members: "Team",
      invite: "Invita un membro",
      chartOfAccounts: "Piano dei conti",
      viewInvoices: "Visualizza le fatture",
      viewTerminals: "Visualizza i terminali POS",
      active: "Attiva",
      inactive: "Inattiva",
      country: "Paese",
      currency: "Valuta",
      vatNumber: "Partita IVA",
      taxId: "Codice fiscale",
      registrationNumber: "Numero di registro",
      fiscalYearStart: "Inizio esercizio",
      email: "Email",
      phone: "Telefono",
      website: "Sito web",
      createdAt: "Creata il",
      actions: "Azioni",
      modules: {
        accounting: {
          label: "Contabilità",
        },
        invoices: {
          label: "Fatture",
        },
        estimates: {
          label: "Preventivi",
        },
        bills: {
          label: "Fatture fornitori",
        },
        pos: {
          label: "Punto vendita",
        },
        purchasing: {
          label: "Acquisti",
        },
        inventory: {
          label: "Inventario",
        },
        team: {
          label: "Membri del team",
        },
        tax: {
          label: "Imposte e IVA",
        },
        bank: {
          label: "Riconciliazione bancaria",
        },
        paymentSettings: {
          label: "Impostazioni pagamenti",
        },
      },
      change: "Modifica",
      changeAddress: "Modifica indirizzo",
      changeTaxNumber: "Modifica il codice fiscale",
      changeBankAccount: "Modifica conto bancario",
    },
  },
};
