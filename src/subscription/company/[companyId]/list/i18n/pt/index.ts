import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    subscription: "Assinatura",
    company: "Empresa",
    list: "Listar",
  },
  get: {
    title: "Assinaturas do proprietário",
    titleShort: "Assinaturas do proprietário",
    description: "Consulte a assinatura pessoal do proprietário da empresa.",
    companyId: {
      label: "ID da empresa",
      description: "Empresa cujas assinaturas serão listadas",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "ID da empresa inválido",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre para listar as assinaturas da empresa",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem acesso às assinaturas desta empresa",
      },
      conflict: {
        title: "Conflito",
        description: "Conflito de dados",
      },
      server: {
        title: "Erro no servidor",
        description: "Algo deu errado. Tente de novo.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: {
        title: "Erro de rede",
        description: "Confira sua conexão e tente de novo",
      },
      notFound: {
        title: "Empresa não encontrada",
        description: "Esta empresa não existe",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
    },
    success: {
      title: "Assinaturas carregadas",
      description: "Consulta das assinaturas da empresa concluída",
    },
  },
};
