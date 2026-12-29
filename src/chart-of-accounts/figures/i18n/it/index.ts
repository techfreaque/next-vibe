import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Contabilità",
  },
  get: {
    title: "Cifre della contabilità",
    titleShort: "Cifre",
    description:
      "Saldo di cassa e banche, utile e stato dei libri, come cifre per le panoramiche.",
    fields: {
      companyId: {
        label: "Azienda",
        description: "Azienda di cui caricare la panoramica contabile",
      },
      range: "Periodo",
      figures: "Solo questi dati",
    },
    figures: {
      cashBalance: {
        label: "Cassa e banche",
        description: "Saldo registrato oggi di tutti i conti cassa e banca",
        lastPosted: "Ultima registrazione cassa/banca del {{timestamp}}",
      },
      profit: {
        label: "Utile",
        description: "Ricavi meno costi delle scritture registrate fino a oggi",
      },
      income: {
        label: "Ricavi",
        description: "Ricavi registrati fino a oggi",
      },
      costs: {
        label: "Costi",
        description: "Costi registrati fino a oggi",
      },
      resultByMonth: {
        label: "Ricavi e costi per mese",
        description: "Ricavi, costi e utile registrati per mese",
      },
      books: {
        label: "Stato dei libri",
        description:
          "Il periodo aperto oggi e le scritture ancora da registrare",
        currentPeriod: "Periodo attuale",
        noPeriod: "Nessun periodo aperto",
        noPeriodHint:
          "Apra un periodo contabile prima di registrare le scritture.",
        reviewPeriods: "Verifica e chiudi",
        drafts: "Scritture in bozza",
      },
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Login richiesto",
      },
      validation: {
        title: "Errore di convalida",
        description: "Controlla i tuoi input",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Nessun accesso a questa azienda",
      },
      server: {
        title: "Errore del server",
        description: "Non poteva caricare la dashboard",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      conflict: {
        title: "Conflitto",
        description: "Conflittuale dei dati",
      },
      network: {
        title: "Errore di rete",
        description: "Non è possibile raggiungere il server",
      },
      notFound: {
        title: "Non trovato",
        description: "Società non trovata",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Operazione riuscita",
      description: "Dati di Dashboard caricato",
    },
  },
};
