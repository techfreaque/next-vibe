import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "कर्मचारी",
  enums: {
    employmentType: {
      fullTime: "फ़ुल-टाइम",
      partTime: "पार्ट-टाइम",
      contractor: "कॉन्ट्रैक्टर",
      intern: "इंटर्न",
    },
    timeOffUnit: {
      days: "दिन",
      hours: "घंटे",
    },
    timeOffStatus: {
      draft: "ड्राफ़्ट",
      submitted: "मंज़ूरी बाकी",
      approved: "मंज़ूर",
      refused: "नामंज़ूर",
      cancelled: "रद्द",
    },
  },
};
