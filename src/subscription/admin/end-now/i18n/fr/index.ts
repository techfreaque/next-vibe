import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Mettre fin à l’abonnement immédiatement",
  action: "Mettre fin maintenant",
  description:
    "Mettez fin à un abonnement après un remboursement intégral ou une contestation du paiement.",
  confirm:
    "Le client perdra son accès immédiatement. Les prélèvements liés à cet abonnement s’arrêteront.",
  subscriptionId: "Identifiant de l’abonnement",
  paymentId: "Identifiant du paiement",
  endedAt: "Date de fin",
  ended: "Abonnement terminé",
  errors: {
    unauthorized: "Connectez-vous pour continuer.",
    forbidden: "Seul un administrateur peut mettre fin à cet abonnement.",
    validation:
      "Saisissez des identifiants d’abonnement et de paiement valides.",
    notFound: "Abonnement introuvable.",
    conflict:
      "Ce paiement ne permet plus de mettre fin à l’abonnement. Actualisez la liste et vérifiez le dernier paiement.",
    server: "Impossible de mettre fin à l’abonnement.",
    provider: "Le prestataire de paiement n’a pas pu confirmer la résiliation.",
    unsaved: "Vos modifications n’ont pas été enregistrées.",
  },
};
