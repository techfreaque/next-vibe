import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Consultar indicação do lead atual",
  titleShort: "Indicação do lead",
  description:
    "Retorna o código de indicação vinculado ao lead atual, se houver",
  tag: "Indicação",
  noReferral: "Este lead não tem indicação vinculada",
  response: {
    referralCode: "Código de indicação",
    referralLabel: "Nome da indicação",
    subscriptionBonusCredits: "Créditos extras na sua primeira assinatura",
  },
  errors: {
    validation: {
      title: "Erro de validação",
      description: "Solicitação inválida",
    },
    unauthorized: {
      title: "Acesso não autorizado",
      description: "É preciso se autenticar",
    },
    forbidden: { title: "Acesso negado", description: "Acesso negado" },
    notFound: {
      title: "Não encontrado",
      description: "Recurso não encontrado",
    },
    conflict: { title: "Conflito", description: "Conflito de dados" },
    serverError: {
      title: "Erro no servidor",
      description: "Erro interno do servidor",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado",
    },
    network: { title: "Erro de rede", description: "Ocorreu um erro de rede" },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações não salvas",
    },
  },
  success: {
    title: "Código de indicação consultado",
    description: "Consulta do código de indicação do lead atual concluída",
  },
};
