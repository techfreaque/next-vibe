import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vibe Sense",
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Arquivar grafo",
    titleShort: "Arquivar grafo",
    description: "Desative o grafo e marque-o como arquivado",
    fields: {
      id: {
        label: "ID do grafo",
        description: "UUID do grafo que você quer arquivar",
      },
    },
    response: {
      archivedId: "ID do grafo arquivado",
    },
    widget: {
      confirmDescription:
        "Ao arquivar o grafo, você o desativa e interrompe as execuções agendadas. Você pode desfazer essa ação.",
      archivedIdLabel: "ID do grafo arquivado:",
      backToList: "Voltar para os grafos",
    },
    success: {
      title: "Grafo arquivado",
      description: "O grafo está arquivado",
    },
    errors: {
      unauthorized: {
        title: "Login necessário",
        description: "Entre para continuar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Não é possível arquivar grafos do sistema",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível arquivar o grafo",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      validation: {
        title: "Dados inválidos",
        description: "Parâmetros inválidos",
      },
      notFound: {
        title: "Não encontrado",
        description: "Grafo não encontrado",
      },
      conflict: { title: "Conflito", description: "Conflito no recurso" },
      network: {
        title: "Erro de rede",
        description: "A solicitação falhou por um erro de rede",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve as alterações primeiro",
      },
    },
  },
};
