import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Vagues d'inscriptions automatisées",
  titleShort: "Vagues d'inscriptions",
  description:
    "Les comptes d'une vague d'inscriptions automatisées partagent un seul quota gratuit mensuel. Les crédits achetés restent sur chaque compte et personne n'est bloqué.",
  submit: "Lancer",
  fields: {
    dryRun: {
      label: "Aperçu seulement",
      description: "Montre ce qui changerait, sans rien modifier",
    },
    lookbackDays: {
      label: "Jours à remonter",
      description: "Les vagues plus anciennes restent telles quelles",
    },
    undo: {
      label: "Annuler une vague",
      description:
        "ID de la vague. Ses comptes retrouvent leur propre quota gratuit et la règle ne touche plus à cette vague",
    },
  },
  result: {
    wave: "Vague",
    accounts: "Comptes",
    inUse: "Vraiment utilisés",
    alreadyShared: "Partagent déjà",
    toPool: "À regrouper",
    none: "Aucune vague d'inscriptions automatisées sur cette période.",
    preview: "Aperçu, rien n'a changé",
    pooled: "Comptes regroupés",
    released: "Comptes sortis",
    undone: "Comptes rétablis",
  },
  success: {
    title: "Terminé",
    description:
      "Les comptes d'une vague d'inscriptions automatisées partagent un seul quota gratuit mensuel. Les crédits achetés restent sur chaque compte et personne n'est bloqué.",
  },
  errors: {
    validation: {
      title: "Saisie non valide",
      description: "Vérifiez le nombre de jours et l'ID de la vague.",
    },
    access: {
      title: "Réservé aux administrateurs",
      description: "Connectez-vous avec un compte administrateur.",
    },
    notFound: {
      title: "Aucune vague regroupée avec cet ID",
      description: "L'aperçu affiche les ID des vagues.",
    },
    server: {
      title: "Impossible de traiter les vagues d'inscriptions",
      description: "Le journal du serveur en indique la cause.",
    },
  },
};
