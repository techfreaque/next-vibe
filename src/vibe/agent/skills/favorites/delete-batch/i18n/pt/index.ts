import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    favorites: "Favoritos",
  },
  post: {
    title: "Remover favoritos",
    titleShort: "Remover",
    description: "Remova vários favoritos de uma vez",
    ids: {
      label: "IDs dos favoritos",
    },
    errors: {
      validation: {
        title: "Solicitação inválida",
        description: "Confira os favoritos selecionados e tente de novo",
      },
      network: {
        title: "Erro de conexão",
        description: "Não foi possível remover os favoritos. Tente de novo.",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre para remover seus favoritos",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para remover estes favoritos",
      },
      notFound: {
        title: "Favoritos não encontrados",
        description: "Não encontramos os favoritos que você quer remover",
      },
      server: {
        title: "Ocorreu um erro",
        description: "Não foi possível remover seus favoritos. Tente de novo.",
      },
      unknown: {
        title: "Erro inesperado",
        description: "Ocorreu um erro inesperado. Tente de novo.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você ainda tem alterações não salvas",
      },
      conflict: {
        title: "Conflito ao remover favoritos",
        description:
          "Estes favoritos mudaram. Atualize a lista e tente de novo.",
      },
    },
    widget: {
      submit: "Remover favoritos",
    },
    success: {
      title: "Favoritos removidos",
      description: "Os favoritos selecionados foram removidos",
    },
  },
};
