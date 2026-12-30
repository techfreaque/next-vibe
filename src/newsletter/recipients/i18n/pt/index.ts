import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  savePreference: "Guardar a escolha do leitor",
  email: "Endereço de e-mail",
  consent: "Esta pessoa aceitou receber os teus boletins",
  preferenceHelp:
    "Marca a caixa apenas com a autorização da pessoa. Deixa-a vazia para parar os envios para este endereço.",
  preferenceSaved: "Escolha guardada para {{email}}.",
  companyRequired: "Escolhe primeiro uma empresa.",
  companyReadersUnavailable:
    "Podes guardar as preferências dos leitores da tua empresa assim que a atualização da newsletter terminar.",
  companyDescription:
    "Estas pessoas aceitaram receber os boletins da tua empresa.",
  title: "Destinatários do boletim",
  description: "Confere quem aceitou receber o boletim.",
  search: "Buscar por endereço de e-mail",
  loading: "Carregando destinatários…",
  total: "Endereços com consentimento: {{total}}",
  matches: "{{matches}} de {{total}} endereços com consentimento",
  empty: "Ainda não há endereços com consentimento.",
  noMatches: "Nenhum endereço corresponde à busca",
  failed: "Não foi possível carregar os destinatários. Tente de novo.",
};
