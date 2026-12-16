import { lazyRegionalCountryNames } from "next-vibe/core/i18n/core/regions";

import type { translations as enTranslations } from "../en";

const getCountries = lazyRegionalCountryNames("id", {
  global: "Global",
  de: "Jerman",
  pl: "Polandia",
  fr: "Prancis",
  us: "Amerika Serikat",
  it: "Italia",
  es: "Spanyol",
});

export const translations: typeof enTranslations = {
  appName: "unbottled.ai",
  appDescription:
    "Bebas bicara dengan {{modelCount}} model AI. Atur sendiri tingkat sensor dan kendalikan privasi Anda.",
  framework: "NextVibe.dev",
  websiteUrl: "https://unbottled.ai",
  group: {
    name: "Unbottled.ai",
    foundedYear: 2024,
    address: {
      title: "Alamat",
      street: "Bachstrasse 1",
      city: "84359 Simbach am Inn",
      country: "Jerman",
      addressIn1Line: "Bachstrasse 1, 84359 Simbach am Inn, Jerman",
    },
    responsiblePerson: {
      name: "Marcus Brandstätter",
    },
    contact: {
      title: "Kontak",
      description:
        "Jika ada pertanyaan tentang Kebijakan Privasi ini, hubungi kami melalui email",
      content:
        "Jika ada pertanyaan tentang Ketentuan Layanan ini, hubungi kami melalui email",
    },
  },
  emails: {
    support: "hi@unbottled.ai",
  },
  services: {
    supportLevel: "Dukungan 24 jam setiap hari",
  },
  social: {
    discordInvite: "https://discord.gg/hBuA22SzkR",
  },
  timezone: {
    PL: "Europe/Warsaw",
    DE: "Europe/Berlin",
    FR: "Europe/Paris",
    IT: "Europe/Rome",
    ES: "Europe/Madrid",
    SK: "Europe/Bratislava",
    US: "America/New_York",
    GLOBAL: "UTC",
  },
  error: {
    title: "Terjadi kesalahan",
    message: "Ada kendala tak terduga. Muat ulang halaman ini.",
    tryAgain: "Coba lagi",
    description: "Coba lagi. Jika masalah berlanjut, hubungi tim dukungan.",
  },
  get countries(): typeof enTranslations.countries {
    return getCountries();
  },
  languages: {
    en: "Inggris",
    de: "Jerman",
    pl: "Polandia",
    fr: "Prancis",
    it: "Italia",
    es: "Spanyol",
    sk: "Slovakia",
    hi: "Hindi",
    pt: "Portugis",
    id: "Bahasa Indonesia",
  },
};
