import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Destinatários do boletim",
  description:
    "Esta é a lista compartilhada da plataforma. Ela contém endereços verificados que aceitaram receber boletins.",
  search: "Buscar por endereço de e-mail",
  loading: "Carregando destinatários…",
  total: "Endereços com consentimento: {{total}}",
  matches: "{{matches}} de {{total}} endereços com consentimento",
  empty: "Ainda não há endereços com consentimento.",
  noMatches: "Nenhum endereço corresponde à busca",
  failed: "Não foi possível carregar os destinatários. Tente de novo.",
};
