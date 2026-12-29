import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  localCheckout: {
    waiting: "En attente de votre paiement",
    description:
      "Terminez le paiement dans l’onglet Whop. Le résultat s’affichera ici automatiquement.",
    open: "Ouvrir le paiement Whop",
    failed: "Paiement refusé",
    closed: "Cette commande est clôturée",
  },
  errors: {
    notConfigured: "Le paiement par carte via Whop n'est pas encore configuré.",
    productNotFound:
      "Ce produit ne peut pas être acheté par carte pour le moment.",
    userNotFound: "Compte introuvable.",
    checkoutFailed: "Impossible d'ouvrir le paiement par carte : {{error}}",
    webhookInvalidSignature: "La signature du webhook Whop est invalide.",
    webhookInvalidPayload: "Impossible de lire le webhook Whop : {{error}}",
    membershipFailed: "Impossible de charger l'abonnement Whop : {{error}}",
    cancelFailed: "Impossible d'annuler l'abonnement Whop : {{error}}",
    catalogFailed: "Impossible de synchroniser le catalogue Whop : {{error}}",
  },
};
