import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Decidi su un'informazione di altri",
    titleShort: "Informazione di altri",
    description:
      "Porta nelle tue note quello che diceva una mail, una pagina o una risposta, oppure toglilo.",
    tags: { cortex: "Cortex" },
    status: { loading: "Salvataggio...", done: "Salvato" },
    fields: {
      id: { label: "Riga" },
      choice: { label: "Cosa fare" },
    },
    choices: { fact: "È giusto", deleted: "Togli", open: "Annulla" },
    buttons: {
      keep: "È ancora vero",
      outdated: "Non è più vero, togli",
      adopt: "Aggiungi alle mie note",
      discard: "Scarta",
    },
    response: { state: { content: "Decisione" } },
    states: { fact: "È nelle tue note", deleted: "Tolto" },
    gone: "Questa riga non c'è più.",
    errors: {
      validation: {
        title: "Errore di validazione",
        description: "Non è stato possibile salvare la tua scelta.",
      },
      network: {
        title: "Errore di rete",
        description: "Non è stato possibile salvare la tua scelta.",
      },
      unauthorized: {
        title: "Non autorizzato",
        description: "Non è stato possibile salvare la tua scelta.",
      },
      forbidden: {
        title: "Vietato",
        description: "Non è stato possibile salvare la tua scelta.",
      },
      notFound: {
        title: "Non trovato",
        description: "Non è stato possibile salvare la tua scelta.",
      },
      server: {
        title: "Errore del server",
        description: "Non è stato possibile salvare la tua scelta.",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Non è stato possibile salvare la tua scelta.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Non è stato possibile salvare la tua scelta.",
      },
      conflict: {
        title: "Conflitto",
        description: "Non è stato possibile salvare la tua scelta.",
      },
    },
    success: {
      title: "Salvato",
      description:
        "Porta nelle tue note quello che diceva una mail, una pagina o una risposta, oppure toglilo.",
    },
  },
};
