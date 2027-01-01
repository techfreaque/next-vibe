import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    total: "Tous les abonnements",
  },
  get: {
    title: "Vue d'ensemble de l'abonnement",
    titleShort: "Tableau de bord",
    description: "Abonnements actifs, en fin de contrat et à l’essai",
    period: "Période",
    errors: {
      unauthorized: {
        title: "Connexion requise",
        description: "Connectez-vous pour voir votre abonnement",
      },
      validation: {
        title: "Erreur de validation",
        description: "Paramètres invalides",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Vous n'avez pas l'autorisation de voir ceci",
      },
      server: {
        title: "Erreur serveur",
        description: "Impossible de charger les données d'abonnement",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Un problème inattendu est survenu",
      },
      conflict: { title: "Conflit", description: "Conflit de données" },
      network: {
        title: "Erreur de connexion",
        description: "Vérifiez votre connexion Internet",
      },
      notFound: {
        title: "Introuvable",
        description: "Aucun abonnement trouvé",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Vous avez des modifications non enregistrées",
      },
    },
    success: {
      title: "Chargé",
      description: "Données d'abonnement chargées",
    },
    response: {
      activeCount: "Abonnements actifs actuellement",
      cancelingCount: "Abonnements qui prennent bientôt fin",
      trialCount: "Abonnements à l'essai",
      totalCount: "Total",
    },
  },
  widget: {
    renewalDiagnostics: "Renouvellements et échecs de paiement",
    mySubscription: "Mon abonnement",
    manage: "Gérer",
  },
  figures: {
    title: "Chiffres des abonnements",
    description:
      "Abonnements actifs, en résiliation et à l'essai, en chiffres pour les tableaux de bord.",
    only: "Seulement ces chiffres",
    byStatus: "Abonnements par statut",
    byInterval: "Abonnements en cours par période de facturation",
    interval: "Période de facturation",
    status: "Statut",
    count: "Abonnements",
    canceledWithReason: "Résiliations avec une raison",
    cancelReasons: "Pourquoi les offres ont été résiliées",
    cancelAnswers: "Réponses après résiliation",
    reason: "Raison",
    plans: "Offres",
    followUps: "Autres réponses",
    words: "Avec leurs mots",
    canceledAt: "Résilié le",
    plan: "Offre",
    cancellations: "Résiliations",
    cancelCostly: "Modèles jugés trop chers",
    paidPerAnswer: "Payé par réponse",
    model: "Modèle",
  },
};
