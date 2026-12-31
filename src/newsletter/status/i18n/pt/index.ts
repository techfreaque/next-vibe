import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Status da newsletter",
  titleShort: "Status da newsletter",
  description:
    "Mostra se você recebe a newsletter e se o seu endereço está confirmado",
  category: "Newsletter",
  tags: {
    status: "Status",
  },
  response: {
    subscribed: "Status da assinatura",
    status: "Status atual",
    confirmed: "Confirmado",
    confirmsAtOnce: "Confirma sem link por e-mail",
    email: "Endereço de e-mail",
  },
  errors: {
    validation: {
      title: "E-mail inválido",
      description: "Informe um e-mail válido",
    },
    internal: {
      title: "Erro interno",
      description: "Ocorreu um erro ao consultar o status da assinatura",
      detail: "Falha ao consultar o status da assinatura: {{error}}",
    },
    unauthorized: {
      title: "Não autorizado",
      description:
        "Você não tem permissão para consultar o status desta assinatura",
    },
    notFound: {
      title: "Não encontrado",
      description:
        "Nenhuma informação de assinatura encontrada para este e-mail",
    },
  },
  success: {
    title: "Status consultado",
    description: "Status da assinatura da newsletter consultado",
  },
};
