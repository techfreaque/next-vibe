import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Relancer la comptabilisation des paiements",
    titleShort: "Relancer les écritures",
    description:
      "Comptabilise à nouveau les paiements dont le webhook est arrivé avant leur apparition dans le registre du prestataire. Whop, Stripe et NOWPayments, avec des pauses de plus en plus longues entre les essais.",
    tag: "Paiements",
    submit: "Lancer maintenant",
    yes: "Oui",
    no: "Non",
    fields: {
      whopPaymentId: {
        label: "Identifiant du paiement Whop",
        description:
          "Relancer la comptabilisation d’une vente Whop déjà vérifiée",
      },
      limit: {
        label: "Paiements max.",
        description: "Nombre maximal de paiements par passage",
      },
      dryRun: {
        label: "Simulation",
        description: "Compter seulement ce qui est dû, ne rien comptabiliser",
      },
    },
    response: {
      dueCount: "À traiter",
      postedCount: "Comptabilisés",
      pendingCount: "En attente",
      abandonedCount: "Abandonnés, à comptabiliser à la main",
      dryRun: "Simulation",
    },
    errors: {
      saleNotFound: {
        title: "Identifiant du paiement Whop",
        description:
          "Aucune vente Whop vérifiée ne correspond à cet identifiant",
      },
      unauthorized: {
        title: "Non connecté",
        description: "Connecte-toi en admin pour lancer ceci",
      },
      forbidden: {
        title: "Non autorisé",
        description: "Seuls les admins peuvent relancer la comptabilisation",
      },
      server: {
        title: "Erreur serveur",
        description:
          "La comptabilisation des paiements n'a pas pu être relancée",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Un problème est survenu",
      },
      validation: {
        title: "Saisie invalide",
        description: "Vérifie la limite",
      },
    },
    success: {
      title: "Relance terminée",
      description: "Les paiements dus ont été vérifiés auprès du prestataire",
    },
  },
  task: {
    name: "Relancer la comptabilisation des paiements",
    description:
      "Toutes les 10 minutes : comptabilise les paiements dont le webhook précède le registre du prestataire",
  },
};
