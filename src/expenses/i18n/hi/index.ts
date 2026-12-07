import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "खर्च",
  enums: {
    reportStatus: {
      draft: "ड्राफ़्ट",
      submitted: "जमा किया गया",
      approved: "मंज़ूर",
      refused: "नामंज़ूर",
      posted: "पोस्ट किया गया",
      paid: "भुगतान लौटाया गया",
      cancelled: "रद्द",
    },
    paidBy: {
      employee: "कर्मचारी (वापसी होगी)",
      company: "कंपनी",
    },
  },
};
