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
    cancelFailed:
      "Ton abonnement n’a pas pu être résilié, il continue donc. Réessaie dans une minute ou écris-nous et nous le résilions.",
    catalogFailed: "Impossible de synchroniser le catalogue Whop : {{error}}",
  },
};
