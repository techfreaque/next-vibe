import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  toolsUnavailable: {
    title: "Ferramentas de administração temporariamente indisponíveis",
    description: "Aguarde um instante e recarregue a página.",
    reload: "Recarregar página",
  },
  formNotSent: {
    title: "Seu formulário não foi enviado",
    description:
      "A página ainda não tinha terminado de carregar. Volte para recuperar o que você digitou ou recarregue a página e preencha o formulário de novo.",
    reload: "Recarregar página",
  },
};
