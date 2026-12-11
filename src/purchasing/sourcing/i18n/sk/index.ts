import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    requisitionStatus: {
      submitted: "Čaká na schválenie",
      approved: "Schválená",
      rejected: "Zamietnutá",
      sourcing: "Zbierame ponuky",
      ordered: "Objednaná",
      cancelled: "Zrušená",
    },
    requisitionDecision: {
      approve: "Schváliť",
      reject: "Zamietnuť",
      cancel: "Stiahnuť požiadavku",
    },
    convertTarget: {
      order: "Nákupná objednávka",
      rfq: "Dopyt na cenovú ponuku",
    },
    rfqStatus: {
      open: "Otvorený",
      awarded: "Pridelený",
      cancelled: "Zrušený",
    },
    rfqVendorStatus: {
      invited: "Oslovený",
      quoted: "Ponuka prijatá",
      declined: "Odmietol",
    },
    vendorRating: {
      good: "Dobrý",
      watch: "Sledovať",
      atRisk: "Rizikový",
      noData: "Málo údajov",
    },
  },
};
