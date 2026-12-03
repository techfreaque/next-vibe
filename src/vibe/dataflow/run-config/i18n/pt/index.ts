import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vibe Sense",
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Executar configuração de grafo",
    titleShort: "Executar config",
    description:
      "Executa um grafo a partir de uma configuração inline sem precisar de um grafo salvo",
    fields: {
      config: {
        label: "Configuração do grafo",
        description: "Configuração inline do grafo (nós, arestas, gatilho)",
      },
      rangeFrom: {
        label: "De",
        description: "Início do intervalo (data/hora ISO)",
      },
      rangeTo: {
        label: "Até",
        description: "Fim do intervalo (data/hora ISO)",
      },
    },
    response: {
      nodeCount: "Nós executados",
      errorCount: "Erros",
      errors: "Detalhes dos erros",
    },
    success: {
      title: "Configuração executada",
      description: "Configuração do grafo executada com sucesso",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Requer acesso de administrador",
      },
      server: {
        title: "Erro no servidor",
        description: "Falha na execução do grafo",
        detail: "Falha na execução do grafo: {{error}}",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      validation: {
        title: "Falha na validação",
        description: "Configuração de grafo ou parâmetros inválidos",
        detail: "Configuração de grafo inválida: {{error}}",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Conflito de recursos",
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
