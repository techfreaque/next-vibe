import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    partnerKind: {
      company: "कंपनी",
      person: "व्यक्ति",
    },
    partnerAddressType: {
      contact: "संपर्क व्यक्ति",
      invoice: "बिलिंग पता",
      delivery: "डिलीवरी पता",
      other: "अन्य पता",
    },
  },
};
