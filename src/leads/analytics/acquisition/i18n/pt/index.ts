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
    visitorToSignup: "Visitante para cadastro",
    automatedSignups: "Cadastros automáticos",
    automatedSignupsHint:
      "Incluídos em Cadastros. Muitas contas em uma hora com o mesmo navegador desatualizado, sem nenhuma atividade na página",
    bridgeWithoutAutomated: "A comparação não inclui cadastros automáticos.",
    visitorToSignupHint:
      "Cadastros sem os automáticos, divididos por visitas humanas",
    visitorToSignupNoVisits: "Nenhuma visita registrada neste período",
    botsExcludedChip: "{{count}} visitas de bots excluídas",
    coverageUnknownChip:
      "{{percent}} origem desconhecida ({{unknown}} de {{total}} cadastros)",
    coverageFullChip: "100% atribuído",
    coverageNoSignupsChip: "Sem cadastros ainda neste período",
    completeDaysCaption: "{{days}} dias completos, alinhados por dia da semana",
    todayPaceLabel: "Hoje até agora ({{day}} até {{time}} UTC)",
    todayPaceHeadline: "{{signups}} cadastros, {{payers}} primeiros pagantes",
    todayPaceDetail:
      "Ontem nas mesmas horas: {{signups}} cadastros, {{payers}} primeiros pagantes",
    todayPaceOpen: "Ver hoje",
    answerZero:
      "Sem cadastros ou primeiros pagamentos neste período (o período anterior também foi 0).",
    answerZeroNoPrior: "Sem cadastros ou primeiros pagamentos neste período.",
    answerFromZero:
      "{{signups}} cadastros (subiu de 0) e {{payers}} primeiros pagantes neste período.",
    answerUp:
      "{{signups}} cadastros (+{{change}} sobre {{prior}}) e {{payers}} primeiros pagantes (contra {{priorPayers}}).",
    answerDown:
      "{{signups}} cadastros (-{{change}} sobre {{prior}}) e {{payers}} primeiros pagantes (contra {{priorPayers}}).",
    answerSteady:
      "{{signups}} cadastros (igual a {{prior}}) e {{payers}} primeiros pagantes (contra {{priorPayers}}).",
    answerCurrent:
      "{{signups}} cadastros e {{payers}} primeiros pagantes neste período.",
    whyTitle: "Por que mudou",
    whySubtitle:
      "Divisão exata da variação entre volume de tráfego e taxa de conversão, mais contribuição por origem.",
    bridgeTitle: "Ponte tráfego vs conversão",
    bridgePrior: "Período anterior",
    bridgeTraffic: "Efeito de volume de tráfego",
    bridgeTrafficDetail: "{{visitDelta}} visitas à taxa anterior de {{rate}}",
    bridgeConversion: "Efeito da taxa de conversão",
    bridgeConversionDetail: "Taxa foi para {{rate}} em {{visits}} visitas",
    bridgeCurrent: "Período atual",
    bridgeFormula:
      "{{prior}} {{traffic}} {{conversion}} = {{current}} cadastros",
    bridgeUnavailableCoverage:
      "O rastreamento de visitas começa em {{date}}, então a ponte fica disponível quando ambos os períodos estão cobertos.",
    bridgeUnavailableZero:
      "As visitas humanas são 0 em pelo menos um período, portanto não é possível calcular a ponte.",
    bridgeUnavailableNoPrior:
      "Selecione um período com comparação anterior para calcular a ponte.",
    contributionTitle: "Contribuição por origem",
    contributionSubtitle:
      "Variação de cadastros por origem, ordenada por impacto",
    contributionEmpty: "Sem variações por origem neste período.",
    contributionRate: "{{rate}} conv.",
    signalsTitle: "O que fazer",
    signalsSubtitle: "{{matched}} de {{checked}} regras acionadas",
    signalsEmptyTitle:
      "Nenhum sinal de ação acionado ({{checked}} regras verificadas)",
    signalsEmptyDetail:
      "As regras monitoram origens de criadores ou campanhas com 30+ cadastros e 0 pagantes, altas de 50%+ (30+ cadastros), quedas de 10%+ (20+ cadastros), cobertura abaixo de 70% e novas origens com 10+ cadastros.",
    signalCreatorTitle:
      "{{source}}: {{signups}} cadastros, 0 primeiros pagantes",
    signalCreatorDetail:
      "{{visits}} visitas humanas e {{signups}} cadastros sem primeiro pagamento ainda.",
    signalCreatorRule:
      "Regra: Origem de criador ou campanha com 30+ cadastros e 0 pagantes",
    signalSurgeTitle: "{{source}} subiu {{percent}}",
    signalSurgeDetail:
      "{{signups}} cadastros contra {{prior}} antes ({{payers}} primeiros pagantes).",
    signalSurgeRule: "Regra: Origem subiu 50%+ com 30+ cadastros",
    signalDropTitle: "{{source}} caiu {{percent}}",
    signalDropDetail:
      "{{signups}} cadastros contra {{prior}} antes ({{payers}} primeiros pagantes).",
    signalDropRule: "Regra: Origem caiu 10%+ com 20+ cadastros",
    signalCoverageTitle: "{{percent}} dos cadastros sem origem conhecida",
    signalCoverageDetail:
      "{{unknown}} de {{total}} cadastros chegaram sem origem externa atribuída.",
    signalCoverageRule: "Regra: Cobertura de origens conhecidas abaixo de 70%",
    signalNewTitle: "Nova origem: {{source}} ({{signups}} cadastros)",
    signalNewDetail:
      "{{signups}} cadastros (0 no período anterior) e {{payers}} primeiros pagantes.",
    signalNewRule: "Regra: Nova origem com 10+ cadastros",
    signalOpenSignups: "Ver {{count}} cadastros",
    signalOpenPayers: "Ver {{count}} pagantes",
    moreBreakdowns: "Mais detalhamentos",
    peakDayChip: "Pico: {{date}} ({{count}})",
  },
};
