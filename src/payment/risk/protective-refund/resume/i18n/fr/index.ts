import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Relancer les remboursements en attente de solde",
    titleShort: "Relancer les remboursements",
    description:
      "Renvoie les remboursements de protection refusés par le prestataire faute de solde marchand suffisant. Les crédits restent jusqu’à la confirmation du remboursement ; le client reçoit l’avis une fois tout remboursé.",
    tag: "Paiements",
    submit: "Lancer maintenant",
    fields: {
      limit: {
        label: "Dossiers max.",
        description: "Nombre maximal de dossiers par passage",
      },
    },
    response: {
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
    name: "Relancer les remboursements en attente de solde",
    description:
      "Toutes les 30 minutes : renvoie les remboursements refusés faute de solde",
  },
};
