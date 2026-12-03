import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vibe Sense",
  tags: { vibeSense: "vibe-sense" },
  delete: {
    title: "Excluir grafo",
    titleShort: "Excluir grafo",
    description: "Exclui permanentemente um grafo. Não tem volta.",
    fields: {
      id: { label: "ID do grafo", description: "UUID do grafo a excluir" },
    },
    response: {
      deletedId: "ID do grafo excluído",
    },
    widget: {
      confirmDescription:
        "Ação permanente. O grafo e sua configuração são apagados sem possibilidade de desfazer. Só funciona quando o grafo não tem dados; caso contrário, arquive-o.",
      deletedIdLabel: "ID excluído:",
      backToList: "Voltar para grafos",
    },
    success: {
      title: "Grafo excluído",
      description: "O grafo foi removido permanentemente",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não pode excluir este grafo",
      },
      server: {
        title: "Erro no servidor",
        description: "Falha ao excluir o grafo",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      validation: {
        title: "Falha na validação",
        description: "Parâmetros inválidos",
      },
      notFound: {
        title: "Não encontrado",
        description: "Grafo não encontrado",
      },
      conflict: {
        title: "Contém dados",
        description:
          "O grafo contém pontos de dados. Arquive-o em vez de excluir",
      },
      network: {
        title: "Erro de rede",
        description: "Falha na solicitação de rede",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve as alterações primeiro",
      },
    },
  },
};
