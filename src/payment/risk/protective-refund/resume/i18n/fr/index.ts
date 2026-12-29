import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Remboursements de protection automatiques",
    titleShort: "Remboursements auto",
    description:
      "Vérifie les packs de crédits achetés avec un nouvel abonnement 24 h après l’achat : moins de 10 % des crédits de l’abonnement et du pack utilisés déclenche un remboursement de protection. Renvoie aussi les remboursements refusés faute de solde marchand et termine ceux qui ont été interrompus. Les crédits restent jusqu’à la confirmation ; le client reçoit l’avis une fois tout remboursé.",
    tag: "Paiements",
    submit: "Lancer maintenant",
    fields: {
      limit: {
        label: "Dossiers max.",
        description: "Nombre maximal de dossiers par passage",
      },
    },
    response: {
      packsChecked: "Packs vérifiés",
      packsRefunded: "Packs remboursés",
      packsDropped: "Packs écartés",
      waitingCount: "Dossiers en attente",
      completedCount: "Entièrement remboursés",
      stillWaitingCount: "Toujours en attente",
      noticesSent: "Avis envoyés",
    },
    errors: {
      unauthorized: {
        title: "Non connecté",
        description: "Connectez-vous en tant qu’admin",
      },
      forbidden: {
        title: "Non autorisé",
        description: "Seuls les admins peuvent relancer les remboursements",
      },
      server: {
        title: "Erreur serveur",
        description: "Impossible de relancer les remboursements",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur s’est produite",
      },
      validation: {
        title: "Saisie invalide",
        description: "Vérifiez la limite",
      },
    },
    success: {
      title: "Passage terminé",
      description:
        "Les remboursements en attente ont été renvoyés au prestataire",
    },
  },
  task: {
    name: "Remboursements de protection automatiques",
    description:
      "Toutes les 30 minutes : tranche les packs sur abonnement inutilisé 24 h après l’achat et renvoie les remboursements interrompus ou refusés faute de solde",
  },
};
