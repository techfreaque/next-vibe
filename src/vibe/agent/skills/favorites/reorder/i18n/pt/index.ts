import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    favorites: "Favoritos",
  },
  post: {
    title: "Reordenar favoritos",
    titleShort: "Reordenar",
    description: "Mude a ordem das suas configurações favoritas",
    positions: {
      label: "Posições",
    },
    errors: {
      validation: {
        title: "Ordem inválida",
        description: "Confira a ordem escolhida e tente de novo",
      },
      network: {
        title: "Erro de conexão",
        description: "Não foi possível salvar a nova ordem. Tente de novo.",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre para reordenar seus favoritos",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para reordenar os favoritos",
      },
      notFound: {
        title: "Favoritos não encontrados",
        description: "Não encontramos os favoritos que você quer reordenar",
      },
      server: {
        title: "Ocorreu um erro",
        description:
          "Não foi possível salvar a ordem que você escolheu. Tente de novo.",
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
        title: "Conflito na ordem dos favoritos",
        description:
          "A ordem dos favoritos mudou. Atualize a lista e tente de novo.",
      },
    },
    success: {
      title: "Ordem salva",
      description: "Seus favoritos já estão na nova ordem",
    },
  },
};
