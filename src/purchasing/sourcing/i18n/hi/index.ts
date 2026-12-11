import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    requisitionStatus: {
      submitted: "मंज़ूरी का इंतज़ार",
      approved: "मंज़ूर",
      rejected: "नामंज़ूर",
      sourcing: "कोटेशन माँगे गए",
      ordered: "ऑर्डर हो गया",
      cancelled: "रद्द",
    },
    requisitionDecision: {
      approve: "मंज़ूर करें",
      reject: "नामंज़ूर करें",
      cancel: "रिक्वेस्ट वापस लें",
    },
    convertTarget: {
      order: "परचेज़ ऑर्डर",
      rfq: "कोटेशन रिक्वेस्ट",
    },
    rfqStatus: {
      open: "खुला",
      awarded: "दिया गया",
      cancelled: "रद्द",
    },
    rfqVendorStatus: {
      invited: "बुलाया गया",
      quoted: "कोटेशन मिला",
      declined: "मना किया",
    },
    vendorRating: {
      good: "अच्छा",
      watch: "नज़र रखें",
      atRisk: "जोखिम में",
      noData: "डेटा कम है",
    },
  },
};
