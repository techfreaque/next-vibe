import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  emailTemplate: {
    name: "Avviso di pagamento contestato",
    description:
      "Inviato una volta quando la banca della carta contesta o segnala un pagamento e i soldi tornano indietro: crediti rimossi, piano terminato",
    category: "Pagamenti",
    preview: {
      privateName: {
        label: "Nome",
        description: "Nome del cliente",
      },
      planEnded: {
        label: "Piano terminato",
        description: "Se l'email dice che il piano è terminato",
      },
    },
  },

  email: {
    subject: "Il tuo pagamento a {{appName}} è tornato sulla tua carta",
    previewText:
      "La banca della tua carta ha contestato un pagamento. I soldi sono tornati, i crediti di quel pagamento sono stati rimossi.",
    headline: "Il tuo pagamento è tornato sulla tua carta",
    greeting: "Ciao {{privateName}},",
    returned:
      "La banca della tua carta ha contestato un pagamento a {{appName}}, quindi i soldi sono tornati sulla tua carta.",
    creditsRemoved:
      "Abbiamo rimosso dal tuo account i crediti di questo pagamento.",
    planEnded: "Anche il tuo piano è terminato.",
    notYou: "Se non hai fatto tu questo pagamento, non devi fare nient'altro.",
    wasYou:
      "Se invece eri tu, puoi scegliere di nuovo un piano quando vuoi con lo stesso account.",
    cta: "Vedi i piani",
    help: "Domande? Rispondi a questa email.",
    signoff: "Il team di {{appName}}",
  },
};
