import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Annuler la facture crypto",
  action: "Annuler la facture",
  description:
    "La facture expirera dans l’application. NOWPayments peut encore recevoir des fonds via le lien d’origine. Tout paiement reçu après l’annulation devra faire l’objet d’une vérification pour remboursement.",
  transactionId: "Identifiant de la transaction",
  userId: "Identifiant du compte",
  success: "Facture annulée dans l’application",
  error: "Impossible d’annuler la facture",
  unavailable:
    "Seules les factures NOWPayments en attente et impayées peuvent être annulées.",
  adminRequired: "Seul un administrateur peut annuler cette facture.",
  retry: "Réessaie dans un instant.",
  refundReview:
    "Paiement en crypto reçu après l’annulation. Vérifie auprès de NOWPayments si un remboursement est possible.",
};
