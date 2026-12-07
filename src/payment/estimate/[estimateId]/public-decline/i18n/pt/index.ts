import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Orçamentos",
  tags: {
    payment: "pagamento",
    estimate: "orçamento",
  },
  post: {
    title: "Recusar orçamento",
    titleShort: "Recusar orçamento",
    description: "Recuse o orçamento e conte o motivo ao fornecedor",
    response: {
      status: "Status",
      declineReason: "Motivo",
      declinedAt: "Recusado em",
    },
    errors: {
      unauthorized: {
        title: "Login necessário",
        description: "Esta ação exige que você esteja conectado",
      },
      validation: {
        title: "Confira os dados",
        description: "Alguns campos estão faltando ou são inválidos",
      },
      server: {
        title: "Erro no servidor",
        description:
          "Algo deu errado do nosso lado. Tente de novo em um minuto",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Aconteceu algo inesperado",
      },
      network: {
        title: "Problema de conexão",
        description: "Verifique sua conexão com a internet e tente de novo",
      },
      forbidden: {
        title: "Link inválido",
        description:
          "Este link do orçamento está errado ou incompleto. Use o link do e-mail",
      },
      notFound: {
        title: "Orçamento não encontrado",
        description: "Este orçamento não existe ou ainda não foi enviado",
      },
      conflict: {
        title: "Orçamento já respondido",
        description: "Este orçamento não pode mais ser alterado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações que ainda não foram salvas",
      },
      accepted:
        "Este orçamento já foi aceito. Para mudar o pedido, fale com o fornecedor.",
      expired: "Este orçamento expirou. Não é preciso recusá-lo.",
    },
    success: {
      title: "Orçamento recusado",
      description: "Obrigado por avisar.",
    },
  },
  estimateId: {
    label: "Orçamento",
    description: "O orçamento que este link abre",
  },
  token: {
    label: "Código de acesso",
    description: "O código do link no e-mail do orçamento",
  },
  reason: {
    label: "Por que você está recusando?",
    description: "Um motivo curto ajuda o fornecedor a fazer uma oferta melhor",
    placeholder: "O preço está acima do nosso orçamento",
  },
  widget: {
    intro: "Conte rapidamente o motivo. O fornecedor vê sua resposta na hora.",
    submit: "Recusar orçamento",
    cancel: "Voltar",
    doneTitle: "Orçamento recusado",
    doneDescription: "Obrigado por avisar. O fornecedor vê o seu motivo.",
  },
};
