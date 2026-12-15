import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Email di disponibilità gratuita",
  action: "Invia le email in coda",
  description:
    "Scrive agli utenti con accesso che hanno chiesto di sapere quando apre la prossima fascia oraria di crediti gratuiti.",
  sent: "Email inviate",
  skipped: "Saltate",
  mail: {
    subject: "I crediti gratuiti su {{appName}} sono tornati",
    preview: "La prossima ora di uso gratuito è appena partita.",
    greeting: "Ciao {{name}},",
    body: "Su {{appName}} è appena partita la prossima ora di uso gratuito. Le tue chat sono dove le avevi lasciate.",
    button: "Torna alla chat",
    plan: "Basta attese? Con un piano salti ogni limite gratuito: {{planPrice}} al mese per {{planCredits}} crediti.",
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
