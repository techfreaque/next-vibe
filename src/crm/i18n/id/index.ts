import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "CRM",
  enums: {
    opportunityStatus: {
      open: "Terbuka",
      won: "Menang",
      lost: "Kalah",
    },
    activityKind: {
      call: "Telepon",
      email: "Email",
      meeting: "Rapat",
      todo: "Tugas",
    },
  },
  stages: {
    new: "Baru",
    qualified: "Terkualifikasi",
    proposal: "Penawaran dikirim",
    negotiation: "Negosiasi",
    won: "Menang",
  },
};
