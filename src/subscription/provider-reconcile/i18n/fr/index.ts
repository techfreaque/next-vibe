import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Rapprocher les abonnements",
    titleShort: "Rapprocher les plans",
    description:
      "Relire chez le fournisseur les abonnements Stripe et Whop restés actifs après leur date de fin et appliquer la réponse par le chemin du webhook. Arrête aussi les plans que nous avons terminés et que le fournisseur renouvelle encore.",
    tag: "Paiements",
    container: {
      title: "Rapprocher les abonnements",
      description:
        "Les plans dépassant leur date d'annulation ou de fin de période sont vérifiés chez le fournisseur",
    },
    fields: {
      graceHours: {
        label: "Délai (heures)",
        description: "Seulement les plans en retard d'au moins cette durée",
      },
      limit: {
        label: "Plans max.",
        description: "Limite de plans par exécution",
      },
      dryRun: {
        label: "Simulation",
        description: "Consulter et compter seulement, ne rien modifier",
      },
    },
    response: {
      checkedCount: "Plans vérifiés",
      endedCount: "Plans terminés",
      updatedCount: "Plans mis à jour",
      failedCount: "Consultations échouées",
      dryRun: "Simulation",
    },
    errors: {
      unauthorized: {
        title: "Non autorisé",
        description: "Connectez-vous en administrateur pour lancer ceci",
      },
      forbidden: {
        title: "Interdit",
        description:
          "Seuls les administrateurs peuvent rapprocher les abonnements",
      },
      server: {
        title: "Erreur serveur",
        description: "Les abonnements n'ont pas pu être rapprochés",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur est survenue",
      },
      validation: {
        title: "Saisie invalide",
        description: "Vérifiez les valeurs d'heures et de limite",
      },
    },
    success: {
      title: "Abonnements rapprochés",
      description: "Les plans en retard ont été vérifiés chez Stripe et Whop",
    },
  },
  task: {
    name: "Rapprocher les abonnements",
    description:
      "Toutes les heures : relit les plans Stripe et Whop encore actifs après leur date de fin et arrête ceux que nous avons terminés mais qui se renouvellent encore",
  },
};
