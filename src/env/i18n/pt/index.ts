import { lazyRegionalCountryNames } from "next-vibe/core/i18n/core/regions";

import type { translations as enTranslations } from "../en";

const getCountries = lazyRegionalCountryNames("pt", {
  global: "Global",
  de: "Alemanha",
  pl: "Polônia",
  fr: "França",
  us: "Estados Unidos",
  it: "Itália",
  es: "Espanha",
});

export const translations: typeof enTranslations = {
  appName: "unbottled.ai",
  appDescription:
    "IA para conversar com liberdade em {{modelCount}} modelos. Você escolhe o nível de censura e mantém o controle sobre sua privacidade.",
  framework: "NextVibe.dev",
  websiteUrl: "https://unbottled.ai",
  group: {
    name: "Unbottled.ai",
    foundedYear: 2024,
    address: {
      title: "Endereço",
      street: "Bachstrasse 1",
      city: "84359 Simbach am Inn",
      country: "Alemanha",
      addressIn1Line: "Bachstrasse 1, 84359 Simbach am Inn, Alemanha",
    },
    responsiblePerson: {
      name: "Marcus Brandstätter",
    },
    contact: {
      title: "Contato",
      description:
        "Se você tiver dúvidas sobre esta Política de Privacidade, fale com a gente pelo e-mail",
      content:
        "Se você tiver dúvidas sobre estes Termos de Serviço, fale com a gente pelo e-mail",
    },
  },
  emails: {
    support: "hi@unbottled.ai",
  },
  services: {
    supportLevel: "Suporte 24 horas por dia",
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
    title: "Algo deu errado",
    message: "Ocorreu um erro inesperado. Atualize a página.",
    tryAgain: "Tentar de novo",
    description: "Tente de novo. Se o problema continuar, fale com o suporte.",
  },
  get countries(): typeof enTranslations.countries {
    return getCountries();
  },
  languages: {
    en: "Inglês",
    de: "Alemão",
    pl: "Polonês",
    fr: "Francês",
    it: "Italiano",
    es: "Espanhol",
    sk: "Eslovaco",
    hi: "Hindi",
    pt: "Português",
    id: "Indonésio",
  },
};
