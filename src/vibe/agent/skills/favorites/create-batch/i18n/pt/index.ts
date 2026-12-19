import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    favorites: "Favoritos",
  },
  post: {
    title: "Adicionar favoritos",
    titleShort: "Adicionar",
    description: "Adicione vários favoritos numa só requisição",
    favorites: {
      label: "Favoritos",
      description:
        "Uma entrada por favorito: ID da skill ou skill__variante e escolha de modelos opcional",
    },
    errors: {
      validation: {
        title: "Requisição inválida",
        description: "Confira os favoritos e tente de novo",
      },
      network: {
        title: "Erro de conexão",
        description: "Seus favoritos não foram adicionados. Tente de novo",
      },
      unauthorized: {
        title: "Faça login",
        description: "Faça login para adicionar favoritos",
      },
      forbidden: {
        title: "Sem permissão",
        description: "Você não pode adicionar esses favoritos",
      },
      notFound: {
        title: "Skill não encontrada",
        description: "Uma dessas skills não existe mais",
      },
      server: {
        title: "Algo deu errado",
        description: "Seus favoritos não foram adicionados. Tente de novo",
      },
      unknown: {
        title: "Erro inesperado",
        description: "Aconteceu algo inesperado. Tente de novo",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Suas alterações ainda não foram salvas",
      },
      conflict: {
        title: "Já adicionados",
        description: "Esses favoritos mudaram. Recarregue e tente de novo",
      },
    },
    widget: {
      submit: "Adicionar favoritos",
      summary: "{{created}} adicionados, {{failed}} não adicionados",
      created: "Adicionados",
      failed: "Não adicionados",
    },
    success: {
      title: "Favoritos adicionados",
      description: "Seus favoritos estão prontos no seletor",
    },
  },
};
