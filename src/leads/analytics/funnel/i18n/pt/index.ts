import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/pt";

import { translations as leadAnalyticsTranslations } from "@/leads/analytics/i18n/pt";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  ...leadAnalyticsTranslations,
  tags: {
    leads: "Leads",
    analytics: "Análise",
  },
  get: {
    title: "Funil",
    titleShort: "Funil",
    description:
      "Acompanhe até onde os leads do período chegaram: visita humana, primeiro chat, cadastro, confirmação por e-mail e pagamento. Separe por canal, origem ou código de indicação. Abra qualquer etapa para ver seus leads.",
    response: {
      window: "Período",
      dimensionUsed: "Critério de segmentação",
      steps: "Etapas do funil",
      previousSteps: "Etapas do período anterior",
      rates: "Taxas de conversão",
      segments: "Funil por segmento",
      trend: "Evolução da coorte",
      signupSteps: "Etapas de cadastro no período",
      previousSignupSteps: "Etapas de cadastro no período anterior",
      signupSegments: "Etapas de cadastro por segmento",
      signupTrackedSince: "Registro de etapas de cadastro desde",
      wallSteps: "Barreiras à conversão no período",
      previousWallSteps: "Barreiras à conversão no período anterior",
      wallSegments: "Barreiras à conversão por segmento",
      wallTrackedSince: "Registro de barreiras à conversão desde",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Entre como administrador.",
      },
      validation: {
        title: "Filtros inválidos",
        description: "Confira o período e os valores dos filtros.",
      },
      server: {
        title: "Falha no relatório",
        description: "Não foi possível calcular o relatório do funil.",
      },
      unknown: { title: "Erro desconhecido", description: "Algo deu errado." },
      network: {
        title: "Erro de rede",
        description: "Não foi possível acessar o servidor.",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Apenas administradores têm acesso.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Sem dados para o relatório.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Aplique ou descarte as alterações nos filtros.",
      },
      conflict: {
        title: "Conflito",
        description: "Os dados mudaram. Recarregue a página.",
      },
    },
    success: {
      title: "Relatório pronto",
      description: "Relatório do funil carregado.",
    },
  },
  widget: {
    wallTitle: "Barreiras à conversão",
    wallSubtitle:
      "Veja quando cada pessoa encontrou uma barreira. Cada pessoa conta uma vez por barreira.",
    wallTrackedHint:
      "Registro desde {{date}}. Barreiras anteriores a essa data ficaram de fora.",
    creditWallGuests: "Visitantes sem créditos",
    creditWallAccounts: "Contas sem créditos",
    consentDeclined: "Consentimento 18+ recusado",
    creditWallHint: "Envio bloqueado com aviso de créditos esgotados",
    consentDeclinedHint: "Fechou a janela de consentimento sem aceitar",
    wallSegmentsTitle: "Barreiras por segmento",
    wallSegmentsSubtitle:
      "Veja as mesmas barreiras por grupo, de acordo com o critério selecionado.",
    wallEmpty: "Ninguém encontrou uma barreira neste período.",
    signupTitle: "Confirmação de cadastro",
    signupSubtitle:
      "Veja quantos leads chegaram a cada etapa e em que data. Compare os totais para descobrir onde os cadastros param.",
    signupTrackedHint:
      "Registro desde {{date}}. Para cadastros anteriores, só as falhas ficaram registradas.",
    started: "Iniciados",
    emailSent: "E-mail enviado",
    sendFailed: "Falha no envio",
    bounced: "Devolvidos",
    expired: "Expirados",
    expiredHint:
      "Falhas no envio: {{failed}} · Lembretes enviados: {{reminded}}",
    reminded: "Lembrete enviado",
    confirmed: "Confirmados",
    confirmRate: "Taxa de confirmação",
    ofStarted: "{{count}} de {{total}} cadastros iniciados",
    signupSegmentsTitle: "Etapas de cadastro por segmento",
    signupSegmentsSubtitle:
      "Veja as mesmas etapas por grupo, de acordo com o critério selecionado.",
    signupEmpty: "Nenhuma atividade de cadastro neste período.",
    signupLost: "Cadastros perdidos na etapa do e-mail",
    signupLostHint:
      "E-mail devolvido, falha no envio ou prazo de confirmação expirado",
    loading: "Carregando funil...",
    cohortHint: "de {{count}} leads criados",
    signupRate: "Taxa de cadastro",
    payRate: "Taxa de pagamento",
    overallRate: "De lead a cliente pagante",
    overallShort: "Viraram pagantes",
    ofHumans: "{{count}} de {{total}} leads sem bots",
    ofSignups: "{{count}} de {{total}} cadastros",
    funnelTitle: "Funil da coorte",
    funnelSubtitle:
      "O funil considera leads de navegadores ou sem identificação de agente de usuário. Veja os bots e o total bruto de leads no primeiro cartão.",
    trendTitle: "Coorte por dia de criação",
    trendSubtitle:
      "Veja quantos leads passaram pelo filtro de bots e quantos deles converteram.",
    segmentsTitle: "Funil por segmento",
    segmentsSubtitle:
      "As taxas consideram apenas leads sem bots. Clique numa linha para ver seus leads.",
    filtersTitle: "Segmento",
    filtersSubtitle: "Use os filtros para refinar todos os números da página.",
    apply: "Aplicar",
    empty: "Nenhum lead neste período.",
  },
};
