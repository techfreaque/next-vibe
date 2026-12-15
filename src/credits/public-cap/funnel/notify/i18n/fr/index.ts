import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "E-mails de capacité gratuite",
  action: "Envoyer les e-mails prévus",
  description:
    "Écrit aux visiteurs connectés qui ont demandé à être prévenus de l'ouverture du prochain créneau horaire de crédits gratuits.",
  sent: "E-mails envoyés",
  skipped: "Ignorés",
  mail: {
    subject: "Les crédits gratuits sont de retour sur {{appName}}",
    preview: "La prochaine heure de capacité gratuite vient d'ouvrir.",
    greeting: "Bonjour {{name}},",
    body: "La prochaine heure de capacité gratuite vient d'ouvrir sur {{appName}}. Vos chats vous attendent là où vous les avez laissés.",
    button: "Retour au chat",
    plan: "Marre d'attendre ? Un forfait passe outre toutes les limites gratuites : {{planPrice}} par mois pour {{planCredits}} crédits.",
    footer:
      "Vous recevez cet e-mail une seule fois, parce que vous l'avez demandé dans le chat.",
  },
  success: {
    title: "E-mails envoyés",
    description: "Toutes les notifications prévues sont parties.",
  },
  errors: {
    failed: {
      title: "Échec de l'envoi",
      description: "La cause figure dans les journaux du serveur.",
    },
  },
};
