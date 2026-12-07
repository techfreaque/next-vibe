import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Orçamentos",
  tags: {
    payment: "pagamento",
    estimate: "orçamento",
  },
  post: {
    title: "Aceitar orçamento",
    titleShort: "Aceitar orçamento",
    description:
      "Aceite o orçamento com seu nome completo. Isso confirma o pedido.",
    response: {
      status: "Status",
      acceptedName: "Aceito por",
      acceptedAt: "Aceito em",
      orderNumber: "Nº do pedido",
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
      declined: "Este orçamento foi recusado e não pode mais ser aceito.",
      expired: "Este orçamento expirou e não pode mais ser aceito.",
    },
    success: {
      title: "Orçamento aceito",
      description: "Obrigado. Seu pedido está confirmado.",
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
  name: {
    label: "Seu nome completo",
    description: "Vale como sua assinatura neste orçamento",
    placeholder: "Maria Silva",
  },
  confirmTerms: {
    label: "Aceito o orçamento e suas condições",
    description: "Ao aceitar, você faz um pedido firme pelos preços indicados",
  },
  widget: {
    intro:
      "Digite seu nome completo como assinatura. Ao aceitar, você faz um pedido firme pelos preços indicados.",
    submit: "Aceitar e fazer pedido",
    cancel: "Voltar",
    doneTitle: "Orçamento aceito",
    doneBy: "Aceito por {{name}} em {{date}}. Obrigado.",
    doneDescription: "Obrigado. Seu pedido está confirmado.",
    orderNumber: "Nº do pedido: {{number}}",
  },
};
