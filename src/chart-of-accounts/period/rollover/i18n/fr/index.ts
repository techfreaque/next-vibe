import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Ouvrir les prochaines périodes",
    titleShort: "Périodes suivantes",
    description:
      "Ouvre la période comptable suivante avant la fin de l'actuelle, pour qu'aucune écriture ne soit refusée au changement d'année.",
    tag: "Période",
    submit: "Ouvrir maintenant",
    fields: {
      dryRun: {
        label: "Essai à blanc",
        description: "Afficher seulement ce qui serait ouvert",
      },
    },
    response: {
      company: "Société",
      period: "Période",
      startDate: "Du",
      endDate: "Au",
      failedCount: "Sociétés en échec",
      dryRun: "Essai à blanc",
      none: "Chaque société a déjà sa période suivante ou n'est pas encore concernée.",
    },
    errors: {
      unauthorized: {
        title: "Non connecté",
        description: "Connectez-vous en administrateur pour lancer ceci",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Seuls les administrateurs peuvent lancer ceci",
      },
      server: {
        title: "Erreur serveur",
        description: "Les périodes suivantes n'ont pas pu être ouvertes",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Un problème est survenu",
      },
    },
    success: {
      title: "Périodes vérifiées",
      description: "Les prochaines périodes sont ouvertes",
    },
  },
  task: {
    name: "Ouvrir les périodes comptables à venir",
    description:
      "Chaque jour : ouvre la période comptable suivante avant la fin de l'actuelle",
  },
};
