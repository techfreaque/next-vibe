import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    experimentPrimary: "Resultado do experimento por variante",
  },
  tags: {
    leads: "leads",
    analytics: "análises",
    experiments: "experimentos",
  },
  enums: {
    experiment: {
      all: "Todos os experimentos",
      modelStarterV1: "Sugestões de prompts para modelos (v1)",
      pricingGuestSignupV1: "Card de preços para visitantes (v1)",
      lowCreditPackNudgeV1: "Aviso de pacote com saldo baixo (v1)",
      guestCreditWallV1: "Ajuda no limite de créditos para visitantes (v1)",
    },
    gateStatus: {
      underpowered: "Poder estatístico insuficiente",
      instrumentationAlert: "Alerta na coleta de dados",
      winner: "Variante vencedora",
      retire: "Encerrar",
      keepRunning: "Manter em andamento",
    },
  },
  get: {
    title: "Experimentos de crescimento",
    titleShort: "Experimentos",
    description:
      "Resultados diários e acumulados dos experimentos em andamento, com visualizações de pessoas, cliques em CTAs, resultados após a janela de observação, checagem da proporção das amostras e intervalos de confiança de 95% para o ganho.",
    fields: {
      experiment: {
        label: "Experimento",
        description: "Consulta todas as experiências ou seleciona uma.",
      },
      startedAt: {
        label: "Início do relatório (UTC)",
        description: "Introduz a data e hora UTC no formato ISO 8601.",
      },
    },
    response: {
      startedAt: "Início (UTC)",
      queriedAt: "Horário da consulta (UTC)",
      experiments: "Resumos dos experimentos",
      daily: "Resumo diário (UTC)",
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description:
          "Entre como administrador para ver as métricas dos experimentos.",
      },
      validation: {
        title: "Parâmetros inválidos",
        description:
          "Introduz uma data e hora válidas no formato ISO 8601, por exemplo 2026-11-28T01:19:00Z.",
      },
      server: {
        title: "Falha no relatório",
        description:
          "Não foi possível gerar o relatório de experimentos de crescimento.",
      },
      unknown: {
        title: "Erro desconhecido",
        description:
          "Erro inesperado ao carregar os resultados dos experimentos.",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível acessar o servidor.",
      },
      forbidden: {
        title: "Acesso negado",
        description: "É preciso ter acesso de administrador.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhum dado de experimento corresponde à consulta.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Aplique ou descarte as alterações nos filtros.",
      },
      conflict: {
        title: "Conflito",
        description: "Os dados dos experimentos mudaram. Atualize o relatório.",
      },
    },
    success: {
      title: "Experimentos carregados",
      description: "Métricas dos experimentos de crescimento calculadas.",
    },
  },
  widget: {
    loading: "Carregando métricas dos experimentos…",
    dailyTitle: "Resultados por dia (UTC)",
    colExperiment: "Experimento",
    colArm: "Grupo",
    colDay: "Dia (UTC)",
    colCrossovers: "Trocas de grupo",
    colModelUse24h: "Uso do modelo em 24 h",
    colChat24h: "Primeira conversa em 24 h",
    colPackRefunds: "Reembolsos de pacotes",
    metric: "Métrica",
    sampleSize: "Amostra elegível",
    gate: "Resultado da avaliação",
    liftLabel: "Tratamento menos controlo",
    intervalLabel: "Intervalo de confiança de 95%",
    noInterval: "Dados insuficientes",
    unavailable: "Indisponível",
    armDetails: "Detalhes dos grupos",
    srmLabel: "Distribuição do tráfego humano (valor p)",
    dailySignups: "Registos observados em 7 dias",
    dailyPackBuyers: "Compradores de pacotes observados",
    colRaw: "Todas as exposições",
    colHuman: "Exposições a pessoas",
    colClicks: "Cliques no botão",
    colMature24h: "24 horas completas de acompanhamento",
    colMature7d: "7 dias completos de acompanhamento",
    colSignups7d: "Registos (7 dias completos / observados)",
    colPackBuyers: "Compradores de pacotes (7 dias completos / observados)",
    colPaidObs: "Utilizadores pagantes observados",
    colPackNetUsd: "Receita líquida dos pacotes (USD)",
    empty: "Não houve exposições diárias neste período.",
    intervalRange: "De {{low}} a {{high}}",
    percentagePoints: "{{value}} p.p.",
    reportWindow: "{{start}} – {{end}} (UTC)",
    arm: {
      control: "Controlo",
      treatment: "Tratamento",
    },
    lifecycle: {
      active: "Ativo",
      ended: "Concluído",
      pending_approval: "A aguardar aprovação",
    },
    primaryMetric: {
      usedModel24h: "Uso do modelo em 24 horas",
      signedUp7d: "Registo em 7 dias",
      netPackRevenue7dUsd:
        "Receita líquida de pacotes por participante em 7 dias (USD)",
    },
  },
};
