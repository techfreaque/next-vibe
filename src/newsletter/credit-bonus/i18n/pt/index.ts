import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Newsletter",
  tags: {
    newsletter: "Newsletter",
    credits: "Créditos",
  },
  enum: {
    offer: {
      available: "Disponível",
      pendingConfirmation: "Aguardando confirmação por e-mail",
      active: "Bônus ativo",
      notEligible: "Indisponível",
      networkLimit:
        "Sua conta não pode receber o bônus da newsletter neste mês.",
    },
  },
  response: {
    balance: "Saldo de créditos disponível",
    offer: "Bônus da newsletter",
    email: "E-mail da conta",
    bonusCredits: "Créditos de bônus por mês",
    freeRefillAt: "Data da próxima recarga grátis",
  },
  get: {
    title: "Bônus de créditos da newsletter",
    titleShort: "Bônus da newsletter",
    description:
      "Confira se sua conta ainda pode receber o bônus mensal de créditos da newsletter. É preciso ter conta.",
  },
  post: {
    title: "Resgatar bônus de créditos da newsletter",
    titleShort: "Resgatar bônus da newsletter",
    description:
      "Inscreva o e-mail da sua conta na newsletter para ganhar créditos extras grátis todo mês. Um resgate por conta.",
  },
  errors: {
    validation: {
      title: "Solicitação inválida",
      description: "Não foi possível processar a solicitação",
    },
    unauthorized: {
      title: "É preciso ter conta",
      description:
        "Você precisa ter conta para resgatar o bônus da newsletter. Crie uma conta grátis ou entre na sua.",
    },
    forbidden: {
      title: "Ação não permitida",
      description: "Você não pode resgatar este bônus",
    },
    notFound: {
      title: "Conta não encontrada",
      description: "Não encontramos sua conta",
    },
    internal: {
      title: "Algo deu errado",
      description:
        "Não foi possível consultar o bônus da newsletter. Tente de novo.",
    },
  },
  success: {
    title: "Pronto",
    description: "Situação do bônus da newsletter carregada",
  },
  widget: {
    available:
      "Contas elegíveis podem receber {{bonusCredits}} créditos gratuitos extras por mês",
    availableHint:
      "Inscreva {{email}} na newsletter. Primeiro, enviaremos um link para confirmar a inscrição.",
    claim: "Confirme sua assinatura da newsletter",
    pending:
      "Procure o link de confirmação em {{email}}. Depois de confirmar, você poderá verificar se o bônus foi aplicado.",
    notEligible: "O bônus da newsletter não está disponível para esta conta.",
    refill: "Seus créditos grátis serão renovados em {{date}}.",
  },
};
