import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  emailTemplate: {
    name: "Avis de paiement contesté",
    description:
      "Envoyé une fois quand la banque de la carte conteste ou signale un paiement et que l'argent est rendu : crédits retirés, abonnement terminé",
    category: "Paiements",
    preview: {
      privateName: {
        label: "Prénom",
        description: "Prénom du client",
      },
      planEnded: {
        label: "Abonnement terminé",
        description: "Si l'e-mail indique que l'abonnement est terminé",
      },
    },
  },

  email: {
    subject: "Votre paiement à {{appName}} a été rendu sur votre carte",
    previewText:
      "La banque de votre carte a contesté un paiement. L'argent vous a été rendu, les crédits de ce paiement sont retirés.",
    headline: "Votre paiement a été rendu sur votre carte",
    greeting: "Bonjour {{privateName}},",
    returned:
      "La banque de votre carte a contesté un paiement à {{appName}}. L'argent a donc été rendu sur votre carte.",
    creditsRemoved:
      "Nous avons retiré de votre compte les crédits liés à ce paiement.",
    planEnded: "Votre abonnement est lui aussi terminé.",
    notYou:
      "Si vous n'êtes pas à l'origine de ce paiement, vous n'avez rien d'autre à faire.",
    wasYou:
      "Si c'était bien vous, vous pouvez reprendre un abonnement à tout moment avec le même compte.",
    cta: "Voir les offres",
    help: "Une question ? Répondez simplement à cet e-mail.",
    signoff: "L'équipe {{appName}}",
  },
};
