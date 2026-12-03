import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vibe Sense",
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Executar grafo",
    titleShort: "Executar grafo",
    description: "Inicie uma execução manual do grafo",
    fields: {
      id: { label: "ID do grafo", description: "UUID do grafo" },
      rangeFrom: {
        label: "De",
        description: "Data inicial do período no formato ISO",
      },
      rangeTo: {
        label: "Até",
        description: "Data final do período no formato ISO",
      },
    },
    response: {
      nodeCount: "Nós executados",
      errorCount: "Erros",
    },
    widget: {
      nodesExecuted: "Nós executados",
      errors: "Erros",
      errorDetails: "Detalhes do erro",
      nodeLabel: "Nó",
    },
    success: {
      title: "Grafo executado",
      description: "A execução do grafo foi concluída",
    },
    errors: {
      unauthorized: {
        title: "Login necessário",
        description: "Entre para continuar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você precisa de acesso de administrador",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível executar o grafo",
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
