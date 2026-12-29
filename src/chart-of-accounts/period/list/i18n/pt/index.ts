import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Períodos contábeis",
    titleShort: "Períodos",
    description:
      "Confira os períodos contábeis abertos e encerrados antes de fechar o mês.",
    companyId: {
      label: "Empresa",
      description: "Empresa cujos períodos serão listados",
      placeholder: "Selecione uma empresa",
    },
    response: {
      periods: "Períodos",
      id: "ID",
      name: "Nome",
      startDate: "Início",
      endDate: "Fim",
      status: "Status",
      closedAt: "Data de encerramento",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Você precisa entrar",
      },
      validation: {
        title: "Erro de validação",
        description: "ID da empresa inválido",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Permissões insuficientes",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível carregar os períodos",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      conflict: { title: "Conflito", description: "Conflito de dados" },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhum período encontrado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
    },
    success: {
      title: "Períodos carregados",
      description: "Períodos contábeis consultados",
    },
    widget: {
      empty: "Ainda não há períodos contábeis",
      emptyHint:
        "Abra um período antes de contabilizar lançamentos ou fechar o mês.",
      createButton: "Criar período",
    },
  },
  enums: {
    periodStatus: {
      OPEN: "Aberto",
      CLOSED: "Encerrado",
      LOCKED: "Bloqueado",
    },
  },
  title: "Lista de períodos",
  description: "Liste os períodos contábeis",
  category: "Plano de contas",
  tag: "Período",
};
