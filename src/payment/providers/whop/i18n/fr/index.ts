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
    checkoutFailed:
      "Le paiement par carte n’a pas pu s’ouvrir et rien n’a été débité. Réessaie dans une minute ou écris-nous.",
    webhookInvalidSignature: "La signature du webhook Whop est invalide.",
    webhookInvalidPayload: "Impossible de lire le webhook Whop : {{error}}",
    membershipFailed:
      "Ton abonnement n’a pas pu être chargé. Réessaie dans une minute.",
    cancelFailed:
      "Ton abonnement n’a pas pu être résilié, il continue donc. Réessaie dans une minute ou écris-nous et nous le résilions.",
  },
};
