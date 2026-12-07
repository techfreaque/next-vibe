import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "CRM",
  enums: {
    opportunityStatus: {
      open: "खुला",
      won: "जीता",
      lost: "हारा",
    },
    activityKind: {
      call: "कॉल",
      email: "ईमेल",
      meeting: "मीटिंग",
      todo: "काम",
    },
  },
  stages: {
    new: "नया",
    qualified: "जांचा गया",
    proposal: "कोटेशन भेजा",
    negotiation: "बातचीत",
    won: "जीता",
  },
};
