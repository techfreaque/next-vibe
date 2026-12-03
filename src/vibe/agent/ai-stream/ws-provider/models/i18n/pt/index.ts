import type { translations as enTranslations } from "../en";

/**
 * Traduções do endpoint de modelos do provedor WS
 */

export const translations: typeof enTranslations = {
  category: "Modelos de IA",
  tags: {
    models: "modelos",
    aiModels: "modelos de IA",
  },
  get: {
    title: "Listar modelos de IA",
    titleShort: "Modelos de IA",
    description:
      "Lista todos os modelos de IA disponíveis, com preços e recursos",
    response: {
      models: {
        title: "Modelos",
      },
      id: {
        content: "ID do modelo",
      },
      name: {
        content: "Nome",
      },
      provider: {
        content: "Provedor",
      },
      category: {
        content: "Categoria",
      },
      description: {
        content: "Descrição",
      },
      contextWindow: {
        content: "Janela de contexto",
      },
      supportsTools: {
        content: "Aceita ferramentas",
      },
      creditCost: {
        content: "Custo em créditos",
      },
    },
    success: {
      title: "Modelos consultados",
      description: "Lista de modelos de IA consultada",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso negado",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhum modelo encontrado",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível consultar os modelos",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito",
      },
    },
  },
};
