import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    status: {
      allowed: "Uso comercial permitido",
      restricted: "Uso comercial restrito",
      unclear: "Uso comercial incerto",
    },
    reason: {
      openLicense: "A licença aberta permite uso comercial.",
      providerTerms:
        "Os termos do provedor permitem usar os resultados para fins comerciais.",
      nonCommercialLicense:
        "A licença do modelo permite apenas uso não comercial.",
      separateLicense:
        "Para uso comercial, você precisa de uma licença à parte do criador do modelo.",
      useLimits:
        "O provedor proíbe alguns usos comerciais, como cinema, TV, jogos e revenda.",
      communityLicense:
        "A licença comunitária impõe restrições adicionais. O uso comercial ainda não está confirmado.",
      hostPersonalUse:
        "Os termos do provedor de hospedagem cobrem apenas o uso pessoal.",
      vendorApproval:
        "O criador do modelo só autoriza o uso comercial mediante solicitação.",
      termsUnconfirmed:
        "Ainda não conseguimos confirmar os termos do provedor.",
    },
  },
  label: "Uso comercial",
  checkLicense:
    "Confira se a licença do modelo cobre o uso que você pretende fazer.",
  termsLink: "Entenda os direitos sobre conteúdo gerado por IA",
};
