import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Remboursement de protection",
  description:
    "Remboursez les paiements d’un compte ou une sélection. Résiliez les abonnements concernés et retirez les crédits restants issus de ces achats.",
  account: "Identifiant du compte",
  payments: "Identifiants des paiements",
  resume: "Identifiant du dossier à reprendre",
  validation:
    "Indiquez un compte, une liste de paiements ou un dossier à reprendre.",
  confirm: "Confirmer le remboursement",
  case: "Dossier de remboursement",
  complete: "Remboursement terminé",
  pending: "Certaines actions restent à traiter",
  mailSent: "E-mail au client envoyé",
  mailPending: "E-mail au client en attente",
  mailUnconfirmed: "Remise de l’e-mail au client non confirmée",
  email: {
    subject: "Nous avons remboursé votre paiement par carte",
    refunded:
      "Nous vérifions chaque paiement par carte pour protéger les titulaires contre la fraude. Nous n’avons pas pu confirmer que le paiement venait du titulaire de la carte. Nous avons donc remboursé la totalité, soit {{amount}}.",
    refundedAndEnded:
      "Nous vérifions chaque paiement par carte pour protéger les titulaires contre la fraude. Nous n’avons pas pu confirmer que le paiement venait du titulaire de la carte. Nous avons donc remboursé la totalité, soit {{amount}}, et mis fin à l’abonnement payé avec cette carte.",
    options:
      "Il ne s’agit pas d’une accusation. Si la carte vous appartient, vous pouvez demander un réexamen depuis votre compte en fournissant une pièce d’identité. Vous pouvez dès maintenant payer en cryptomonnaie et continuer à utiliser l’offre gratuite.",
    crypto: "Payer en cryptomonnaie",
    appeal: "Demander un réexamen avec une pièce d’identité",
  },
};
