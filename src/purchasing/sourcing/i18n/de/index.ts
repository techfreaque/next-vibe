import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    requisitionStatus: {
      submitted: "Wartet auf Freigabe",
      approved: "Freigegeben",
      rejected: "Abgelehnt",
      sourcing: "Angebote angefragt",
      ordered: "Bestellt",
      cancelled: "Storniert",
    },
    requisitionDecision: {
      approve: "Freigeben",
      reject: "Ablehnen",
      cancel: "Anfrage zurückziehen",
    },
    convertTarget: {
      order: "Bestellung",
      rfq: "Angebotsanfrage",
    },
    rfqStatus: {
      open: "Offen",
      awarded: "Vergeben",
      cancelled: "Storniert",
    },
    rfqVendorStatus: {
      invited: "Angefragt",
      quoted: "Angebot liegt vor",
      declined: "Abgesagt",
    },
    vendorRating: {
      good: "Gut",
      watch: "Beobachten",
      atRisk: "Kritisch",
      noData: "Zu wenig Daten",
    },
  },
};
