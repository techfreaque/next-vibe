import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Expirer les paiements en attente",
    titleShort: "Expirer en attente",
    description:
      "Marque comme expirés les paiements restés impayés trop longtemps, pour que les listes de paiements et les entonnoirs affichent de vrais chiffres.",
    tag: "Paiements",
    container: {
      title: "Expirer les paiements en attente",
      description:
        "Les paiements encore en attente après le délai n'ont jamais été réglés",
    },
    fields: {
      olderThanHours: {
        label: "Plus anciens que (heures)",
        description:
          "Les paiements en attente ouverts il y a plus de ce nombre d'heures expirent",
      },
      dryRun: {
        label: "Simulation",
        description: "Compter seulement, ne rien modifier",
      },
    },
    response: {
      expiredCount: "Paiements expirés",
      dryRun: "Simulation",
    },
    errors: {
      unauthorized: {
        title: "Non autorisé",
        description: "Connecte-toi en admin pour lancer cette action",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Seuls les admins peuvent expirer des paiements",
      },
      server: {
        title: "Erreur serveur",
        description: "Impossible d'expirer les paiements en attente",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur est survenue",
      },
      validation: {
        title: "Saisie invalide",
        description: "Vérifie le nombre d'heures",
      },
    },
    success: {
      title: "Paiements en attente expirés",
      description: "Les paiements périmés sont marqués expirés",
    },
  },
  task: {
    name: "Expirer les paiements en attente",
    description:
      "Chaque heure : les paiements encore en attente après 24 heures expirent",
  },
};
