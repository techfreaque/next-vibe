import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    products: "Produtos",
    catalog: "Catálogo",
    deactivate: "Desativar",
  },
  post: {
    title: "Desativar produto",
    titleShort: "Desativar",
    description:
      "Desativa um produto do catálogo marcando-o como inativo. Os dados do produto são mantidos.",
    productId: {
      label: "Produto",
      description: "ID do produto a desativar",
    },
    errors: {
      validation: {
        title: "Confira a solicitação",
        description: "Confira o ID do produto e tente novamente",
      },
      unauthorized: {
        title: "Não conectado",
        description: "Entre na sua conta para desativar um produto",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para desativar este produto",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito",
      },
      server: {
        title: "Erro no servidor",
        description: "Algo deu errado do nosso lado. Tente novamente.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: {
        title: "Erro de rede",
        description: "Verifique sua conexão e tente novamente",
      },
      notFound: {
        title: "Produto não encontrado",
        description: "Produto não encontrado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
    },
    success: {
      title: "Produto desativado",
      description: "O produto foi removido do catálogo ativo.",
    },
    response: {
      id: "Produto",
      isActive: "Ativo",
    },
    widget: {
      backToList: "Voltar para produtos",
      cancel: "Cancelar",
      back: "Voltar",
      warning:
        "Isso desativará o produto e o removerá do catálogo ativo. Os dados serão mantidos.",
    },
  },
};
