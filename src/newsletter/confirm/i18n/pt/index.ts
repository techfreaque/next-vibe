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
    alreadyConfirmed: "Link já utilizado",
    creditBonus: "Status do bônus da newsletter",
    balance: "Saldo de créditos disponível",
    confirmed: "Confirmado",
    email: "E-mail",
    bonusCredits: "Créditos extras por mês",
  },
  post: {
    title: "Confirmar e-mail da newsletter",
    titleShort: "Confirmar e-mail",
    description: "Confirme seu e-mail para concluir a inscrição na newsletter.",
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
      description: "Assinatura da newsletter confirmada",
    },
  },
  widget: {
    bonusActive:
      "Sua cota mensal inclui {{bonusCredits}} créditos de bônus da newsletter.",
    bonusUnavailable:
      "Sua conta não pode receber o bônus da newsletter neste mês.",
    bonusGuest:
      "O bônus da newsletter está disponível para contas elegíveis. Entre com este e-mail para conferir seus créditos.",
    bonusOtherAccount:
      "Você pode conferir o bônus da newsletter na conta vinculada a esta assinatura.",
    bonusCheckBalance:
      "Confira seus créditos para ver se o bônus foi aplicado.",
    availableBalance: "Saldo disponível: {{balance}} créditos.",
    heroTitle: "Confirme sua assinatura da newsletter",
    heroDescription:
      "Confirme seu e-mail para concluir a inscrição na newsletter.",
    confirmButton: "Confirmar meu e-mail",
    confirming: "Confirmando...",
    confirmedTitle: "Assinatura da newsletter confirmada",
    confirmedDescription:
      "Este link já foi usado para confirmar sua assinatura da newsletter.",
    startChatting: "Começar a conversar",
  },
};
