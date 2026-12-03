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
    title: "De onde vêm os clientes",
    titleShort: "Origens de clientes",
    description:
      "Veja onde os visitantes encontraram você pela primeira vez e quais canais trouxeram novos clientes pagantes.",
    response: {
      window: "Período",
      kpis: "Números principais",
      trend: "Tendência",
      breakdown: "Detalhamento",
      agents: "Agentes",
      browserLanguagesLast30Days: "Idiomas do navegador (últimos 30 dias)",
      coverage: "Cobertura do rastreamento",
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
        title: "Não foi possível carregar o relatório",
        description: "Tente carregar as origens de clientes novamente.",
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
      description: "Relatório de aquisição carregado.",
    },
  },
  widget: {
    firstPayments: "Primeiros pagamentos",
    retry: "Tentar novamente",
    noActivity: "Sem atividade nessas datas",
    clearFilters: "Limpar filtros",
    showLast90Days: "Mostrar últimos 90 dias",

    revenue: "Receita",
    humanVisits: "Visitas humanas",
    botVisits: "Visitas de bots",
    botVisitsHint: "{{count}} visitas de bots",
    unknownLeadsHint: "Mais {{count}} sem user agent (desconhecido)",
    botsTitle: "Leads de bots",
    botsSubtitle:
      "Crawlers, pré-visualizações e scripts. Clique em uma barra para ver os leads.",
    loading: "Carregando relatório de aquisição...",
    pageSubtitle:
      "Comece pela tabela de origens para ver quantos clientes fizeram o primeiro pagamento nas datas escolhidas.",
    coverage:
      "As visitas são rastreadas desde {{date}}. Leads anteriores entram na conta, mas sem dados de visita.",
    botShareHint: "{{percent}} dos novos leads",
    leadsTitle: "Leads humanos",
    leadsSubtitle:
      "Novos leads humanos. Clique em uma barra para ver os leads.",
    visitsTitle: "Visitas rastreadas",
    visitsSubtitle:
      "Chegadas rastreadas. Humanos versus leads classificados como bots.",
    conversionsTitle: "Cadastros e pagantes",
    conversionsSubtitle: "Pelo dia em que cada etapa aconteceu.",
    breakdownTitle: "Origens de clientes e primeiros pagamentos",
    breakdownSubtitle:
      "As origens são ordenadas por leads. Primeiros pagamentos contam clientes que pagaram pela primeira vez neste intervalo de datas.",
    agentsTitle: "Quem acessa",
    agentsSubtitle: "Família do agente obtida do user agent.",
    browserLanguagesTitle: "Idiomas do navegador (últimos 30 dias)",
    browserLanguagesSubtitle:
      "Idioma principal do navegador de leads humanos, independente do idioma na URL.",
    filtersTitle: "Segmento",
    filtersSubtitle: "Filtre todos os números desta página.",
    apply: "Aplicar",
    empty: "Nenhum lead neste período.",
    emptyHint: "Tente outro intervalo de datas ou remova um filtro.",
  },
};
