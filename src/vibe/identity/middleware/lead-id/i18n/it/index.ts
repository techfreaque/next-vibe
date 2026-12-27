import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  toolsUnavailable: {
    title: "Strumenti di amministrazione temporaneamente non disponibili",
    description: "Ricarica la pagina tra poco.",
    reload: "Ricarica la pagina",
  },
  pageRetry: {
    title: "La pagina ci sta mettendo più del solito",
    description: "Si ricarica da sola. Non devi fare nulla.",
    reload: "Carica ora",
  },
  formNotSent: {
    title: "Il modulo non è stato inviato",
    description:
      "La pagina non aveva finito di caricarsi. Torna indietro per ritrovare quello che hai scritto, oppure ricarica la pagina e compila di nuovo il modulo.",
    reload: "Ricarica la pagina",
  },
};
