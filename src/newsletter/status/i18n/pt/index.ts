import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Status da newsletter",
  titleShort: "Status da newsletter",
  description: "Consulte o status da assinatura da newsletter de um e-mail",
  category: "Newsletter",
  tags: {
    status: "Status",
  },
  form: {
    title: "Consultar status da newsletter",
    description:
      "Digite um e-mail para consultar o status da assinatura da newsletter",
  },
  email: {
    label: "Endereço de e-mail",
    description: "E-mail cuja assinatura você quer consultar",
    placeholder: "user@example.com",
    helpText: "Deixe em branco para consultar sua própria assinatura",
  },
  response: {
    subscribed: "Status da assinatura",
    status: "Status atual",
    confirmed: "Confirmado",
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
