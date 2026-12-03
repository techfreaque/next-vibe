import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vibe Sense",
  enums: {
    resolution: {
      "1m": "1 minuto",
      "3m": "3 minutos",
      "5m": "5 minutos",
      "15m": "15 minutos",
      "30m": "30 minutos",
      "1h": "1 hora",
      "4h": "4 horas",
      "1d": "1 dia",
      "1w": "1 semana",
      "1M": "1 mês",
    },
  },
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Rodar backtest",
    titleShort: "Backtest",
    description: "Teste com dados históricos de um período e simule as ações",
    fields: {
      id: { label: "ID do grafo", description: "UUID do grafo" },
      rangeFrom: { label: "De", description: "Início do período do backtest" },
      rangeTo: { label: "Até", description: "Fim do período do backtest" },
      resolution: {
        label: "Resolução",
        description: "Intervalo de tempo para avaliação",
      },
    },
    response: {
      runId: "ID da execução",
      eligible: "Elegível",
      ineligibleNodes: "Nós inelegíveis",
    },
    widget: {
      eligible: "Elegível",
      notEligible: "Inelegível",
      runLabel: "Execução:",
      ineligibleNodesLabel: "Nós inelegíveis:",
      ineligibleNodesHint:
        "Estes nós não admitem backtest por falta de dados armazenados, resolução incompatível ou lógica disponível só no script.",
    },
    success: {
      title: "Backtest concluído",
      description: "O backtest terminou sem erros",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "É preciso entrar na conta",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso restrito a administradores",
      },
      server: {
        title: "Erro no servidor",
        description: "O backtest falhou",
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
