import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  mail: {
    amountState: "Paiement par carte réservé de {{amount}} : {{state}}.",
    state: "Paiement par carte réservé : {{state}}.",
    failed: "Décision impossible à confirmer",
    age: "Durée de l’autorisation",
    risk: "Score de risque",
    account: "Compte",
    plan: "Offre",
    why: "Motif",
    needs: "Intervention requise",
    review:
      "Vérifiez le risque du paiement et confirmez si Whop a débité la carte ou maintient la réservation.",
    done: "Aucune autre action",
    voidNext: "L’autorisation a été annulée. Aucun débit à rembourser.",
    handled: "L’autorisation a été traitée.",
  },
  title: "Autorisations Whop en attente",
  description:
    "Rechercher les paiements par carte en attente et les encaisser ou les annuler.",
  dryRun: "Aperçu uniquement",
  submit: "Vérifier les autorisations",
  matched: "Autorisations ouvertes",
  handled: "Décisions envoyées",
  overdue: "Autorisations en retard",
  overdueAlert:
    "Une autorisation de paiement par carte Whop est ouverte depuis plus de {{minutes}} minutes.",
  error: "Impossible de vérifier les autorisations Whop.",
};
