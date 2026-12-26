import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Marquer un remboursement comme protecteur",
  description:
    "Les remboursements faits depuis le tableau de bord du prestataire de paiement comptent comme protection contre la fraude, pas comme remboursements clients.",
  payments: "ID de paiement",
  reason: "Motif interne",
  save: "Marquer comme protecteur",
  saved: "Remboursements marqués comme protecteurs.",
  marked: "Nouvellement marqués",
  alreadyMarked: "Déjà marqués",
  errors: {
    forbidden: "Accès administrateur requis.",
    missing: "Aucun remboursement abouti pour ces paiements.",
    validation:
      "Saisis de 1 à 50 ID de paiement séparés par des espaces ou des virgules, et un motif.",
    failed: "Les remboursements n'ont pas pu être marqués.",
  },
};
