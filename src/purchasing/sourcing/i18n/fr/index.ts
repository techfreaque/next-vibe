import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    requisitionStatus: {
      submitted: "En attente de validation",
      approved: "Validée",
      rejected: "Refusée",
      sourcing: "Devis demandés",
      ordered: "Commandée",
      cancelled: "Annulée",
    },
    requisitionDecision: {
      approve: "Valider",
      reject: "Refuser",
      cancel: "Retirer la demande",
    },
    convertTarget: {
      order: "Bon de commande",
      rfq: "Demande de devis",
    },
    rfqStatus: {
      open: "Ouverte",
      awarded: "Attribuée",
      cancelled: "Annulée",
    },
    rfqVendorStatus: {
      invited: "Invité",
      quoted: "Devis reçu",
      declined: "A décliné",
    },
    vendorRating: {
      good: "Bon",
      watch: "À surveiller",
      atRisk: "À risque",
      noData: "Pas assez de données",
    },
  },
};
