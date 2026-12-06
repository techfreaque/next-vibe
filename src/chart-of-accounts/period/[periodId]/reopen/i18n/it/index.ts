import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Riapri il periodo",
  titleShort: "Riapri il periodo",
  description:
    "Rimuovi il blocco interno per tornare a registrare scritture. Verifica prima lo stato della chiusura dell’esercizio.",
  tag: "Periodo contabile",
  periodId: {
    label: "Periodo contabile",
    description: "Seleziona un periodo contabile chiuso.",
    placeholder: "Seleziona il periodo",
  },
  closedAt: "Data e ora del blocco",
  reason: {
    label: "Motivo della riapertura",
    description: "Spiega perché occorre riaprire il periodo.",
  },
  confirm: {
    label:
      "Ho verificato che il blocco è interno e che tutti gli esercizi interessati possono ancora essere modificati.",
    description:
      "Prima di confermare, controlla i documenti di approvazione e deposito.",
  },
  success: {
    title: "Periodo riaperto",
    description:
      "Puoi registrare di nuovo le scritture. Il motivo è salvato nello storico del periodo.",
  },
  widget: {
    back: "Indietro",
    loading: "Verifica del periodo in corso…",
  },
  history: {
    title: "Ultime riaperture",
    event: "{{reopenedAt}} UTC · Utente {{actor}}",
  },
  errors: {
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per riaprire un periodo.",
    },
    validation: {
      title: "Conferma incompleta",
      description:
        "Indica un motivo e conferma che il periodo può essere riaperto.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Solo l’amministratore o il titolare dell’azienda può riaprire il periodo.",
    },
    server: {
      title: "Impossibile riaprire il periodo",
      description: "Riprova o contatta l’assistenza.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Riprova a riaprire il periodo.",
    },
    conflict: {
      title: "Riapertura non disponibile",
      description:
        "Il blocco è cambiato, risulta una chiusura legale oppure non è stato possibile verificare il blocco interno. Ricarica il periodo.",
    },
    network: {
      title: "Connessione interrotta",
      description: "Verifica la connessione e riprova.",
    },
    notFound: {
      title: "Periodo non disponibile",
      description: "Non è stato possibile caricare il periodo contabile.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Il motivo non è ancora stato salvato.",
    },
  },
};
