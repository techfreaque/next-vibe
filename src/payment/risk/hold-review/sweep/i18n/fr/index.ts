import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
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
