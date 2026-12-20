import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Risque des paiements passés",
    titleShort: "Risque des paiements",
    description:
      "Évalue les paiements par carte déjà effectués via Whop selon les règles actuelles.",
    tag: "Paiements",
    submit: "Évaluer un lot",
    fields: {
      limit: {
        label: "Taille du lot",
        description: "Nombre maximal de paiements par exécution",
      },
    },
    response: {
      rulesVersion: "Version des règles",
      scored: "Évalués lors de cette exécution",
      remaining: "Restants",
      low: "Faible",
      highUnclear: "Vérification d’identité",
      clear: "Risque manifeste",
    },
    errors: {
      unauthorized: {
        title: "Connexion requise",
        description: "Connectez-vous avec un compte administrateur.",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Cette action requiert des droits d’administration.",
      },
      server: {
        title: "Échec de l’évaluation",
        description: "L’évaluation du risque des paiements n’a pas pu aboutir.",
      },
      unknown: {
        title: "Erreur inattendue",
        description: "Relancez le traitement du lot.",
      },
      validation: {
        title: "Saisie invalide",
        description: "Vérifiez la taille du lot.",
      },
    },
    success: {
      title: "Lot terminé",
      description:
        "Les évaluations des paiements passés sont prêtes à être examinées.",
    },
  },
  task: {
    name: "Risque des paiements passés",
    description:
      "Évalue les paiements par carte déjà effectués via Whop selon les règles actuelles.",
  },
};
