import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Email di disponibilità gratuita",
  action: "Invia le email in coda",
  description:
    "Scrive agli utenti con accesso che hanno chiesto di sapere quando apre la prossima fascia oraria di crediti gratuiti.",
  sent: "Email inviate",
  skipped: "Saltate",
  mail: {
    subject: "Puoi tornare a chattare gratis su {{appName}}",
    preview: "Le tue chat sono dove le avevi lasciate.",
    greeting: "Ciao {{name}},",
    body: "L'uso gratuito di {{appName}} è di nuovo disponibile. Puoi riprendere la chat da dove l'avevi lasciata.",
    button: "Continua a chattare gratis",
    plan: "Vuoi decidere tu quando chattare, invece di aspettare la prossima apertura gratuita? Con un abbonamento da {{planPrice}} al mese ricevi {{planCredits}} crediti e chatti senza dipendere dalle attese dell'uso gratuito. I crediti si consumano comunque; quanti dipende dal modello.",
    planLink: "Vedi gli abbonamenti",
    footer:
      "Ricevi questa email una sola volta, perché l'hai chiesta nella chat.",
  },
  success: {
    title: "Email inviate",
    description: "Tutte le notifiche in coda sono partite.",
  },
  errors: {
    failed: {
      title: "Invio non riuscito",
      description: "Trovi la causa nei log del server.",
    },
  },
};
