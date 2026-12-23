import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "E-mails de capacité gratuite",
  action: "Envoyer les e-mails prévus",
  description:
    "Écrit aux visiteurs connectés qui ont demandé à être prévenus de l'ouverture du prochain créneau horaire de crédits gratuits.",
  sent: "E-mails envoyés",
  skipped: "Ignorés",
  mail: {
    subject: "Vous pouvez de nouveau discuter gratuitement sur {{appName}}",
    preview: "Vos chats vous attendent là où vous les avez laissés.",
    greeting: "Bonjour {{name}},",
    body: "L'usage gratuit de {{appName}} est de nouveau disponible. Vous pouvez reprendre votre chat là où vous l'avez laissé.",
    button: "Continuer à discuter gratuitement",
    plan: "Vous préférez choisir vous-même quand discuter, sans attendre la prochaine ouverture gratuite ? Avec un abonnement à {{planPrice}} par mois, vous recevez {{planCredits}} crédits et discutez sans dépendre des attentes de l'usage gratuit. Vous continuez à consommer des crédits, selon le modèle choisi.",
    planLink: "Voir les abonnements",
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
