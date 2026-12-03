import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    products: "Produtos",
    category: "Categoria",
    list: "Lista",
  },
  get: {
    title: "Categorias",
    titleShort: "Categorias",
    description:
      "Consulte as categorias de produtos de uma empresa ou de um proprietário.",
    companyId: {
      label: "ID da empresa",
      description: "Mostre só as categorias desta empresa",
    },
    page: {
      label: "Página",
      description: "Número da página (começa em 1)",
    },
    pageSize: {
      label: "Por página",
      description: "Resultados por página (máx. 100)",
    },
    errors: {
      validation: {
        title: "Confira o formulário",
        description: "Confira os filtros e tente de novo",
      },
      unauthorized: {
        title: "Entre na sua conta",
        description: "Entre na sua conta para ver as categorias",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para ver estas categorias",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro no servidor. Tente de novo.",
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
        title: "Não encontrado",
        description: "Nenhuma categoria encontrada",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações que ainda não salvou",
      },
    },
    success: {
      title: "Categorias carregadas",
      description: "Confira as categorias de produtos abaixo.",
    },
    response: {
      id: "ID da categoria",
      name: "Nome da categoria",
      parentId: "Categoria principal",
      sortOrder: "Ordem de exibição",
      isActive: "Ativo",
      createdAt: "Criada em",
      total: "Total",
    },
    widget: {
      addCategory: "Adicionar categoria",
      active: "Ativa",
      inactive: "Inativa",
      emptyTitle: "Você ainda não tem categorias",
      empty:
        "Use categorias para agrupar produtos e encontrar mais rápido o que procura no catálogo.",
      back: "Voltar",
      count: "{{count}} categorias",
      columnName: "Categoria",
      columnOrder: "Ordem de exibição",
      columnStatus: "Status",
      inParent: "Em {{parent}}",
    },
  },
};
