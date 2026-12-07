import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  grantRange: "Saisissez un nombre entier de 1 à 10 000.",
  invalidSelection: "La sélection a changé. Vérifiez-la de nouveau.",
  unavailable: "Impossible de vérifier cette action. Réessayez.",
  reviewAmountLabel: "Montant",
  reviewAmountValue: "+{{amount}} crédits",
  reviewBalanceLabel: "Solde",
  reviewBalanceTransition:
    "{{before}} → {{after}} crédits · Les crédits bonus n'expirent pas",
  reviewBalanceNoExpiry: "Les crédits bonus n'expirent pas",
};
