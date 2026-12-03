import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vibe Sense",
  tags: { vibeSense: "vibe-sense" },
  get: {
    title: "Detalhes do grafo",
    titleShort: "Dados do grafo",
    description: "Veja os indicadores e sinais do grafo em um gráfico",
    fields: {
      id: { label: "ID do grafo", description: "UUID do grafo" },
      resolution: {
        label: "Resolução",
        description: "Duração de cada intervalo da série temporal",
      },
      cursor: {
        label: "Cursor",
        description:
          "Data e hora mais antigas já carregadas, usadas na paginação",
      },
    },
    response: {
      graph: {
        id: "ID",
        slug: "Slug",
        name: "Nome",
        description: "Descrição",
        ownerType: "Tipo de proprietário",
        isActive: "Ativo",
        createdAt: "Criado em",
        config: "Configuração",
      },
      series: {
        nodeId: "ID do nó",
        timestamp: "Data e hora",
        value: "Valor",
      },
      signals: {
        nodeId: "ID do nó",
        timestamp: "Data e hora",
        fired: "Disparado",
      },
    },
    widget: {
      loading: "Carregando grafo…",
      back: "Voltar",
      active: "Ativo",
      inactive: "Inativo",
      nodes: "nós",
      trigger: "Gatilho",
      backtest: "Backtest",
      edit: "Editar",
      archive: "Arquivar",
      promote: "Promover",
      signal: "Sinal",
      noData: "Sem dados neste intervalo",
      loadingEarlierData: "Carregando dados anteriores…",
    },
    success: {
      title: "Grafo carregado",
      description: "Os dados do grafo estão disponíveis",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "É preciso entrar na conta",
      },
      forbidden: { title: "Acesso negado", description: "Acesso negado" },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível carregar o grafo",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      validation: { title: "Falha na validação", description: "ID inválido" },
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
