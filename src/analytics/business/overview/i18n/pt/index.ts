import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/pt";

import { translations as leadAnalyticsTranslations } from "@/leads/analytics/i18n/pt";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  ...leadAnalyticsTranslations,
  platformSummary: {
    reviewPayouts: "Analisar solicitações de saque",
    creditsPurchased: "Créditos comprados em 30 dias",
    creditsUsed: "Créditos usados em 30 dias",
    creditsUnused: "Créditos pagos ainda disponíveis",
    activeSubscriptions: "Assinaturas ativas",
    renewalsSoon: "Renovam em até 7 dias",
    pastDueSubscriptions: "Assinaturas em atraso",
    pendingPayouts: "Solicitações de saque pendentes",
    pendingPayoutValue: "Valor dos saques pendentes",
    messagesSent: "E-mails enviados",
    messagesBounced: "E-mails devolvidos",
    messagesFailed: "Falhas no envio de e-mails",
    activeCompanies: "Empresas ativas",
    inactiveCompanies: "Empresas inativas",
    totalConnections: "Conexões",
    grossReceipts: "Recebimentos brutos",
    refunds: "Reembolsos",
    netReceipts: "Recebimentos após reembolsos",

    valuationBasis:
      "A margem usa o preço de tabela dos créditos menos o custo do provedor. O cálculo considera apenas o consumo com custo registrado.",
    valuationCost: "Custo estimado de IA",
    valuationMargin: "Margem estimada do uso de IA",
    newAccount: "Conta criada",
    receivedPayment: "Pagamento recebido",
    completedTask: "Tarefa agendada concluída",
    operations: "Operações",
    emptyActivity: "Nenhuma atividade no período.",
    period: "Últimos 30 dias em relação aos 30 dias anteriores",
    retry: "Tentar novamente",
    title: "Visão geral da plataforma",
    description:
      "Confira a aquisição de clientes, a receita e o estado dos serviços nos últimos 30 dias.",
    unavailable: "Indisponível",
    recent: "Atividade recente",
    recentPayments: "Pagamentos recentes",
    emptyPayments: "Nenhum pagamento nos últimos 30 dias.",
  },
  category: "Análises",
  tags: {
    analytics: "Análises",
    overview: "Visão geral",
  },
  get: {
    title: "Visão geral do negócio",
    titleShort: "Visão geral",
    description:
      "Veja tráfego, leads, cadastros, pagantes, receita, custo de IA e alertas de um período em comparação com o anterior. Cada número abre seu relatório de origem.",
    response: {
      window: "Período",
      generatedAt: "Dados atualizados até",
      acquisition: "Aquisição",
      referral: "Indicações",
      money: "Financeiro",
      ops: "Operações",
    },
    widget: {
      today: "Hoje (UTC)",
      topCustomers: "Principais clientes",
      kpi: {
        toolOutOfCreditsRefusals:
          "Chamadas de ferramentas recusadas por falta de créditos",
        visits: "Visitas de pessoas",
        humanLeads: "Novos leads",
        botLeadsHint: "{{count}} leads de bots excluídos",
        botVisitsHint: "{{count}} visitas de bots excluídas",
        excludedLeadsHint:
          "{{bots}} leads de bots e {{unknown}} sem classificação excluídos",
        excludedVisitsHint:
          "{{bots}} visitas de bots e {{unknown}} sem classificação excluídas",
        creditSpendHintNoPrevCost:
          "Custo do provedor de {{cost}} (sem registro no período anterior). Visitantes usaram {{guests}}.",
        creditSpendHintNoCompare:
          "Custo do provedor de {{cost}}. Visitantes usaram {{guests}}.",
        payersHint: "Pagantes únicos no período",
        signups: "Cadastros",
        signupRateHint: "{{rate}} dos novos leads",
        payers: "Clientes que pagaram",
        revenue: "Recebimentos brutos",
        revenueHint:
          "Pagamentos recebidos antes dos reembolsos, em USD aproximados",
        revenueNetHint:
          "Valor recebido, em USD aproximados. Restam {{net}} após descontar o custo do provedor de IA.",
        creditSpend: "Uso de IA (créditos consumidos)",
        guestSpendHint: "{{amount}} usados por visitantes",
        creditSpendHint:
          "Custo do provedor de {{cost}} (ante {{previous}}). Visitantes usaram {{guests}}.",
        margin: "Margem do uso de IA",
        marginPartial: "Margem de IA (parcial)",
        marginHint:
          "Custo do provedor de {{cost}}. A margem é o valor cobrado menos o custo nas operações com custo conhecido.",
        marginBaseHint:
          "Há dados de custo para {{rate}} do consumo faturado de {{base}}. Custo do provedor de {{cost}}.",
        marginRateHint:
          "Margem de {{margin}} sobre {{base}} com custo registrado ({{coverage}} do consumo).",
        errors: "Erros pendentes",
        errorsHint: "{{count}} ocorrências no período",
        botShare: "Proporção de leads de bots",
        botShareHint:
          "{{count}} leads de bots. Veja a principal origem em Pontos de atenção.",
        botShareTopHint: "{{count}} leads de bots. Maior pico em {{prefix}}.",
      },
      trafficChart: "Leads de pessoas e cadastros",
      trafficChartHint: "Bots excluídos",
      moneyChart: "Recebimentos brutos ao longo do tempo",
      moneyChartHint: "Pagamentos recebidos por período, antes dos reembolsos.",
      series: {
        visits: "Visitas",
        leads: "Novos leads",
        signups: "Cadastros",
        revenueUsd: "Receita",
        spendUsd: "Uso de IA faturado",
        upstreamCostUsd: "Custo do provedor",
      },
      sources: "Origem dos leads (primeiro contato)",
      sourcesDimension: "Canal",
      sourcesHint:
        "Atividade no período, pelo canal do primeiro contato de cada pessoa",
      referralsHint:
        "Cliques, cadastros e pagamentos atribuídos ao código no período",
      leadShare: "Participação nos leads",
      revenueShare: "Participação na receita",
      footerSources:
        "Receita nestas linhas: {{rows}} dos {{total}} recebidos no período",
      footerReferrals:
        "Valor atribuído aos códigos para cálculo de comissão: {{rows}} dos {{total}} recebidos no período",
      referrals: "Principais códigos de indicação",
      referralsDimension: "Código",
      columns: {
        leads: "Leads",
        signups: "Cadastros",
        payers: "Pagantes",
        clicks: "Cliques",
        revenueUsd: "Receita",
        conversion: "Conversão de lead em cadastro",
        clickToSignup: "Conversão de clique em cadastro",
      },
      alerts: {
        severity: { high: "Alta", medium: "Média", low: "Baixa" },
        title: "Pontos de atenção",
        none: "Nenhum ponto de atenção no período.",
        abuse:
          "{{count}} faixas de IP com picos de leads. O maior foi em {{prefix}} ({{leads}} leads).",
        payouts: "{{count}} solicitações de saque pendentes ({{amount}})",
        tasks: "{{count}} tarefas agendadas com falha",
        connections: "{{count}} conexões remotas com problemas",
        failedPayments: "Falhas de pagamento nos últimos 30 dias: {{count}}",
        disputes: "Contestações de pagamento em aberto: {{count}}",
        costCoverage:
          "Há custo do provedor para apenas {{coverage}} do uso de IA. A margem é parcial.",
        unattributed:
          "{{share}} da receita tem origem desconhecida ({{amount}})",
        errors:
          "{{count}} erros pendentes, com {{occurrences}} ocorrências no período",
        errorsSince:
          "{{count}} erros pendentes, com {{occurrences}} ocorrências desde {{date}}, quando começou a contagem diária",
      },
      open: {
        acquisition: "Relatório de aquisição",
        funnel: "Funil",
        referrals: "Visão geral das indicações",
        revenue: "Relatório de receita",
        usage: "Relatório de uso de IA",
        errors: "Registros de erro",
      },
      unavailable: "Não foi possível carregar esta seção.",
      asOf: "Dados atualizados até {{time}} e mantidos em cache por um minuto.",
      loading: "Carregando visão geral",
    },
    errors: {
      unauthorized: {
        title: "Sessão não iniciada",
        description:
          "Entre como administrador para ver a visão geral do negócio.",
      },
      validation: {
        title: "Período inválido",
        description: "Confira o período e as datas.",
      },
      server: {
        title: "Falha na visão geral",
        description:
          "Não foi possível calcular os dados da visão geral. Tente novamente.",
      },
      unknown: {
        title: "Erro inesperado",
        description: "Ocorreu um erro ao carregar a visão geral.",
      },
      network: {
        title: "Erro de conexão",
        description: "Não foi possível conectar ao servidor.",
      },
      forbidden: {
        title: "Apenas administradores",
        description:
          "A visão geral do negócio está disponível apenas para administradores.",
      },
      notFound: {
        title: "Não encontrado",
        description: "A visão geral está indisponível.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve ou descarte suas alterações primeiro.",
      },
      conflict: {
        title: "Conflito",
        description:
          "Os dados mudaram durante o carregamento. Tente novamente.",
      },
    },
    success: {
      title: "Visão geral carregada",
      description: "Visão geral do negócio no período selecionado.",
    },
  },
};
