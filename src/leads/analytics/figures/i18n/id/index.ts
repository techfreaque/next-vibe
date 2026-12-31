import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/id";

import { translations as funnelTranslations } from "@/leads/analytics/funnel/i18n/id";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  tags: funnelTranslations.tags,
  get: {
    ...funnelTranslations.get,
    title: "Prospek dan pendaftaran",
    titleShort: "Prospek",
    description:
      "Sejauh mana prospek dan pendaftaran berlanjut, halaman mana yang membawa pembeli, dan jaringan mana yang datang bergelombang.",
  },
  figures: {
    acquisitionFirstChats: "Pengunjung yang memulai chat",
    landingCoverage: "Pendaftaran dengan halaman masuk yang diketahui",
    funnelSignupStarted: "Pendaftaran dimulai",
    funnelSignupBounced: "Email pendaftaran yang terpental",
    funnelSignupExpired: "Pendaftaran yang kedaluwarsa",
    leadFunnel: funnelTranslations.widget.funnelTitle,
    signupFunnel: funnelTranslations.widget.signupTitle,
    landingPages: "Pendaftaran dan pembeli menurut halaman masuk",
    flaggedClusters: "Grup yang ditandai",
    burstLeads: "Prospek dalam lonjakan",
    guestCredits: "Kredit gratis yang dipakai tamu",
    guestSpenders: "Tamu yang memakai kredit",
    burstNetworks: "Lonjakan menurut jaringan",
  },
};
