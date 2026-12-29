import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Disattiva conto",
    titleShort: "Disattivare",
    description:
      "Disattiva un conto. I conti di sistema e quelli con movimenti nel libro giornale non si possono disattivare.",
    accountId: {
      label: "Conto",
      description: "Conto che vuoi disattivare",
      placeholder: "Scegli un conto",
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Login richiesto",
      },
      validation: {
        title: "Errore di convalida",
        description: "ID del conto non valido",
      },
      forbidden: {
        title: "Accesso negato",
        description: "I conti di sistema non possono essere disattivati",
      },
      server: {
        title: "Errore del server",
        description: "Impossibile disattivare il conto",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      conflict: {
        title: "Il conto ha dei movimenti",
        description:
          "Non puoi disattivare un conto con movimenti nel libro giornale",
      },
      network: {
        title: "Errore di rete",
        description: "Non è possibile raggiungere il server",
      },
      notFound: { title: "Non trovato", description: "Conto non trovato" },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Conto disattivato",
      description: "Il conto è ora inattivo",
    },
    widget: {
      confirmWarning:
        "Stai per disattivare questo conto. Se ci sono movimenti nel libro giornale, non puoi disattivarlo.",
      doneLabel: "Fatto",
      confirmTitle: "Disattivare Account?",
      confirmDescription:
        "Se disattivi il conto, non potrai più usarlo per nuove scritture. Le scritture esistenti restano valide.",
      confirmButton: "Sì, disattivare",
      cancelButton: "Annulla",
    },
  },
  title: "Disattiva conto",
  description: "Disattiva un conto mantenendolo nel piano dei conti.",
  category: "Piano dei conti",
  tag: "Conto",
};
