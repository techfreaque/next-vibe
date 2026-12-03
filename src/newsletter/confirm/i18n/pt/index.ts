import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Newsletter",
  tags: {
    newsletter: "Newsletter",
  },
  token: {
    label: "Código de confirmação",
    description: "Código do link no e-mail de boas-vindas",
    placeholder: "Cole o código do seu e-mail",
  },
  response: {
    confirmed: "Confirmado",
    email: "E-mail",
    bonusCredits: "Créditos extras por mês",
  },
  post: {
    title: "Confirmar e-mail da newsletter",
    titleShort: "Confirmar e-mail",
    description:
      "Confirme o e-mail da newsletter com o código que chegou na mensagem de boas-vindas e receba créditos grátis todo mês.",
    errors: {
      validation: {
        title: "Código inválido",
        description:
          "O código de confirmação está ausente ou em formato inválido",
      },
      notFound: {
        title: "Link expirado ou inválido",
        description:
          "Este link de confirmação é inválido. Assine novamente para receber um novo.",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso negado",
      },
      internal: {
        title: "Falha na confirmação",
        description: "Algo deu errado por aqui. Tente abrir o link de novo.",
      },
    },
    success: {
      title: "E-mail confirmado",
      description: "O bônus vale para sua conta grátis",
    },
  },
  widget: {
    heroTitle: "Um clique rende +{{bonusCredits}} créditos todo mês.",
    heroDescription:
      "Confirme seu e-mail. Se você já tem uma conta grátis, o bônus entra no saldo na hora.",
    confirmButton: "Confirmar meu e-mail",
    confirming: "Confirmando...",
    confirmedTitle:
      "E-mail confirmado. Sua conta grátis ganha +{{bonusCredits}} créditos por mês.",
    confirmedDescription:
      "Se você já entrou na conta, os créditos estão no saldo e se renovam todo mês enquanto sua assinatura da newsletter estiver ativa. Para receber o bônus, crie uma conta grátis neste navegador.",
    startChatting: "Começar a conversar",
  },
};
