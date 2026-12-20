import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Ferma tutte le campagne",
  description: "Interrompi tutte le campagne email attive",
  post: {
    title: "Ferma tutte le campagne",
    titleShort: "Ferma campagne",
    description:
      "Interrompi subito tutte le campagne email attive e annulla gli invii in coda",
    fields: {
      confirm: {
        label: "Conferma arresto",
        description:
          "Seleziona per confermare che vuoi fermare tutte le campagne",
      },
      reason: {
        label: "Motivo",
        description: "Motivo dell'arresto (facoltativo)",
      },
    },
    response: {
      halted: "Campagne fermate",
      emailsCancelled: "Email annullate",
    },
    errors: {
      unauthorized: {
        title: "Non autorizzato",
        description: "Richiesti privilegi di amministratore",
      },
      forbidden: { title: "Accesso negato", description: "Nessun permesso" },
      server: {
        title: "Errore del server",
        description: "Impossibile fermare le campagne",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      validation: {
        title: "Errore di validazione",
        description: "Devi spuntare la conferma",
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
      title: "Campagne fermate",
      description: "Tutte le campagne sono state fermate correttamente",
    },
  },
  widget: {
    title: "Arresto di emergenza",
    description:
      "Interrompi subito tutte le campagne email attive. Usalo in caso di errori o problemi urgenti.",
    haltButton: "Ferma tutte le campagne",
    halting: "Arresto in corso...",
    confirmTitle: "Fermare tutte le campagne?",
    confirmDescription:
      "Questo interromperà subito tutte le campagne email attive e annullerà gli invii in coda. L'azione non può essere annullata.",
    confirmButton: "Sì, ferma tutto",
    cancelButton: "Annulla",
    done: "Fermate",
  },
};
