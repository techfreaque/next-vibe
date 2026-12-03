import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Periodi contabili",
    titleShort: "Periodi",
    description:
      "Controlla i periodi contabili aperti e chiusi prima della chiusura mensile.",
    companyId: {
      label: "Azienda",
      description: "Azienda di cui elencare i periodi",
      placeholder: "Seleziona un'azienda",
    },
    response: {
      periods: "Periodi",
      id: "ID",
      name: "Nome",
      startDate: "Inizio",
      endDate: "Fine",
      status: "Stato",
      closedAt: "Chiuso a",
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Login richiesto",
      },
      validation: {
        title: "Errore di convalida",
        description: "Società non valida ID",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Autorizzazioni insufficienti",
      },
      server: {
        title: "Errore del server",
        description: "Non si possono caricare periodi",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      conflict: { title: "Conflitto", description: "Conflittuale dei dati" },
      network: {
        title: "Errore di rete",
        description: "Non è possibile raggiungere il server",
      },
      notFound: { title: "Non trovato", description: "Nessun periodo trovato" },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Periodi caricati",
      description: "Periodi contabili recuperati",
    },
    widget: {
      back: "Indietro",
      loadFailed: "Impossibile caricare i periodi contabili",
      retry: "Riprova",
      loading: "Caricamento periodi…",
      empty: "Nessun periodo contabile",
      emptyHint:
        "Apri un periodo prima di registrare scritture o chiudere il mese.",
      emptyFiltered: "Nessun periodo per questo filtro",
      emptyFilteredHint:
        "Azzera il filtro stato o azienda per mostrare tutti i periodi.",
      clearFilters: "Mostra tutti i periodi",
      allStatuses: "Tutti",
      createButton: "Crea periodo",
    },
  },
  enums: {
    periodStatus: {
      OPEN: "Aperto",
      CLOSED: "Chiuso",
      LOCKED: "Bloccato",
    },
  },
  title: "Elenco periodi",
  description: "Elenco dei periodi contabili",
  category: "Piano dei conti",
  tag: "Periodo",
};
