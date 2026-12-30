import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/pt";

import { translations as leadAnalyticsTranslations } from "@/leads/analytics/i18n/pt";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  ...leadAnalyticsTranslations,
  tags: {
    leads: "leads",
    analytics: "análises",
  },
  get: {
    title: "Sinais de abuso",
    titleShort: "Abuso",
    description:
      "Picos de leads e cadastros vindos de uma mesma rede ou user agent, além de créditos grátis consumidos por visitantes que nunca criaram conta. Cada linha abre os leads correspondentes.",
    fields: {
      minLeads: {
        label: "Limite de pico",
        description:
          "Quantidade de leads de um mesmo grupo no período para contar como pico",
      },
    },
    response: {
      window: "Período",
      groupByUsed: "Agrupado por",
      minLeadsUsed: "Limite de pico",
      kpis: "Números principais",
      trend: "Leads de grupos sinalizados",
      clusters: "Grupos",
      burners: "Maiores consumidores de créditos grátis",
    },
    errors: {
      unauthorized: {
        title: "Login necessário",
        description: "Entre como administrador.",
      },
      validation: {
        title: "Filtros inválidos",
        description: "Confira o período e os valores dos filtros.",
      },
      server: {
        title: "Falha no relatório",
        description: "Não foi possível calcular o relatório de abuso.",
      },
      unknown: { title: "Erro desconhecido", description: "Algo deu errado." },
      network: {
        title: "Erro de conexão",
        description: "Servidor inacessível.",
      },
      forbidden: { title: "Acesso negado", description: "Apenas para admins." },
      notFound: {
        title: "Não encontrado",
        description: "Sem dados para o relatório.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Aplique ou descarte as alterações de filtro.",
      },
      conflict: {
        title: "Conflito",
        description: "Os dados mudaram. Recarregue a página.",
      },
    },
    success: {
      title: "Relatório pronto",
      description: "Relatório de abuso carregado.",
    },
  },
  widget: {
    details: "Detalhes",
    fast: "Rápido",
    noIp: "Sem IP",
    perHour: "Leads/hora",
    thresholdOption: "{{count}}+ leads",
    loading: "Carregando sinais de abuso...",
    flaggedPrefixes: "Redes sinalizadas",
    flaggedAgents: "Agentes sinalizados",
    thresholdHint: "{{count}}+ leads no período",
    flaggedLeads: "Leads em picos",
    flaggedShare: "{{percent}}% dos novos leads",
    freeCredits: "Créditos grátis consumidos",
    freeCreditsHint: "Por visitantes sem conta",
    burners: "Visitantes com alto consumo",
    burnersHint: "Visitantes sem conta gastando créditos grátis",
    trendTitle: "Leads de picos",
    trendSubtitle: "Picos = grupos com {{count}}+ leads no período.",
    seriesFlagged: "De picos",
    seriesOther: "Outros leads",
    clustersIpTitle: "Picos por rede",
    clustersUaTitle: "Picos por user agent",
    clustersSubtitle:
      "Ordenado por leads por hora. Rápido = {{rate}}+ leads/hora. Clique em uma linha para abrir os leads.",
    prefix: "Rede",
    userAgent: "User agent",
    prefixes: "Redes distintas",
    agents: "Agentes distintos",
    noClusters: "Nenhum grupo atingiu {{count}} leads neste período.",
    burnersTitle: "Maiores consumidores de créditos grátis",
    burnersSubtitle: "Visitantes sem conta. Clique para abrir o lead.",
    lead: "Lead",
    requests: "Requisições",
    noBurners:
      "Nenhum crédito grátis foi consumido por visitantes sem conta neste período.",
    filtersTitle: "Segmento",
    filtersSubtitle: "Filtre todos os números desta página.",
    apply: "Aplicar",
  },
};
