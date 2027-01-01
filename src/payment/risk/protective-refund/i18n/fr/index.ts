import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Remboursement de protection",
  description:
    "Remboursez les paiements d’un compte ou une sélection. Résiliez les abonnements concernés et retirez les crédits restants issus de ces achats.",
  account: "Identifiant du compte",
  payments: "Identifiants des paiements",
  reason: "Motif",
  reasonHint:
    "Pourquoi l’argent est rendu. Le motif reste enregistré dans le dossier.",
  reasonMissing: "Indiquez pourquoi l’argent est rendu.",
  reasons: {
    threeCountries:
      "Carte, adresse de facturation et IP venaient de trois pays, sans 3D Secure.",
    newBuyerAccounts:
      "Après cet achat, quelqu’un a essayé une autre carte avec un autre profil Whop.",
    cardTesting:
      "Après cet achat, le compte a essayé plusieurs autres cartes sous des noms différents.",
    unusedPlanPack:
      "Un pack de crédits a été acheté sur un abonnement récent, à peine utilisé.",
    blockedCard:
      "La carte appartient à un compte bloqué pour les paiements par carte.",
    issuerFlag:
      "La banque ou le titulaire de la carte a signalé un paiement de ce compte.",
  },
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
  byHand: {
    title: "Remboursé à la main",
    description:
      "Enregistrez un remboursement en crypto déjà envoyé depuis le portefeuille. Il est comptabilisé, les crédits sont retirés et le dossier est clos. Aucun argent n’est envoyé ici.",
    payment: "Identifiant du paiement",
    amount: "Montant renvoyé",
    amountHint: "Dans la devise du paiement.",
    reference: "Identifiant de la transaction",
    referenceHint: "L’identifiant de votre envoi sur la blockchain.",
    submit: "Enregistrer le remboursement",
    saved: "Remboursement enregistré",
    recordedBy: "Enregistré par",
    errorTitle: "Remboursement non enregistré",
    notOpen:
      "Aucun paiement en crypto en attente de remboursement préventif ne correspond à cet identifiant.",
    tooMuch: "Le montant dépasse celui du paiement.",
    referenceUsed:
      "Cet identifiant de transaction appartient déjà à un autre remboursement.",
    notSaved:
      "Le remboursement n’a pas pu être enregistré. Réessayez avec le même identifiant de transaction.",
  },
  email: {
    paymentSubject: "Nous avons remboursé votre paiement",
    paymentRefunded: "Nous vous avons renvoyé {{amount}}.",
    paymentRefundedAndEnded:
      "Nous vous avons renvoyé {{amount}} et mis fin à l’abonnement réglé avec ce paiement.",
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
