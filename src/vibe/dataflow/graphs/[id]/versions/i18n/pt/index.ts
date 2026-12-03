import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vibe Sense",
  tags: { vibeSense: "vibe-sense" },
  get: {
    title: "Histórico de versões do grafo",
    titleShort: "Versões do grafo",
    description:
      "Consulte a sequência de versões de um grafo seguindo os vínculos parentVersionId",
    fields: {
      id: { label: "ID do grafo", description: "UUID do grafo" },
      versions: {
        label: "Versões",
        description:
          "Lista de versões anteriores, da mais antiga à mais recente",
        id: { label: "ID da versão", description: "UUID da versão" },
        name: { label: "Nome", description: "Nome do grafo nesta versão" },
        createdAt: {
          label: "Data de criação",
          description: "Quando esta versão foi criada",
        },
        isActive: {
          label: "Ativa",
          description: "Indica se esta versão está ativa",
        },
      },
    },
    success: {
      title: "Histórico de versões carregado",
      description: "Sequência de versões consultada",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem acesso a este grafo",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível carregar o histórico de versões",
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
      conflict: { title: "Conflito", description: "Conflito de recurso" },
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
