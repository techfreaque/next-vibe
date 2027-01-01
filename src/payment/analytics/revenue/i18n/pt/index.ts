import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/pt";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  get: {
    title: "Recebimentos",
    titleShort: "Recebimentos",
    description:
      "Veja os pagamentos recebidos, os reembolsos e o saldo após os reembolsos por dia ou mês. Consulte a receita recorrente no fim do período.",
    tags: {
      revenue: "receita",
      mrr: "MRR",
    },
    fields: {
      kind: {
        label: "Tipo",
        description:
          "Pacotes de créditos, novas assinaturas, renovações ou todos os tipos",
      },
      provider: {
        label: "Processador",
        description: "Apenas pagamentos feitos por este processador",
      },
      currency: {
        label: "Moeda",
        description: "Apenas pagamentos nesta moeda (USD, EUR, PLN)",
      },
      plan: {
        label: "Plano",
        description: "Apenas pagamentos e assinaturas deste plano",
      },
      includeInternal: {
        label: "Incluir contas de administradores",
        description: "Conte também os pagamentos de contas de administradores",
      },
    },
    response: {
      window: "Período",
      appliedFilters: "Filtros aplicados",
      kpis: "Indicadores",
      revenueByKind: "Receita por tipo",
      revenueByProcessor: "Receita por processador",
      subscriptionFlow: "Assinaturas iniciadas e encerradas",
      byPlan: "Por plano ou produto",
      byCurrency: "Por moeda",
      byProcessor: "Por processador",
      recentPayments: "Pagamentos recentes",
      fxRates: "Taxas de câmbio para USD",
    },
    errors: {
      validation: {
        title: "Filtros inválidos",
        description: "Confira o período e os filtros e tente novamente.",
      },
      unauthorized: {
        title: "Entre na sua conta",
        description: "Entre como administrador para consultar a receita.",
      },
      forbidden: {
        title: "Apenas administradores",
        description: "Apenas administradores podem consultar a receita.",
      },
      notFound: {
        title: "Nenhum resultado",
        description: "Nenhum pagamento corresponde à consulta.",
      },
      server: {
        title: "Falha no relatório",
        description:
          "Não foi possível gerar o relatório de receita. Tente novamente.",
      },
      unknown: {
        title: "Erro inesperado",
        description: "Ocorreu um erro ao carregar o relatório.",
      },
      network: {
        title: "Erro de conexão",
        description: "Não foi possível conectar ao servidor.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Aplique ou descarte as alterações nos filtros primeiro.",
      },
      conflict: {
        title: "Conflito de dados",
        description:
          "Os dados mudaram durante o carregamento. Atualize o relatório.",
      },
    },
    success: {
      title: "Relatório pronto",
      description: "Receita carregada",
    },
  },
  widget: {
    retainedOriginalFees: "Taxas originais retidas",
    originalAmount: "Valor original",
    blendedRate: "Taxa média em USD",
    scheduledChurn: "Cancelamentos incluindo os agendados",
    retainedAfter30Days: "Ainda ativos após 30 dias",
    checkoutConversion: {
      title: "Conversão de pagamentos Whop por dispositivo",
      hint: "Conta o primeiro checkout da Whop por comprador a cada dia UTC. O pagamento conta quando a Whop o confirma em até {{hours}} horas. O período selecionado e o anterior incluem todas as compras pela Whop.",
      device: "Dispositivo",
      noComparison: "Sem período de comparação",
      counts: "{{paid}} pagos / {{opened}} abertos",
      devices: {
        mobile: "Celular",
        desktop: "Computador",
        tablet: "Tablet",
        unknown: "Desconhecido",
      },
    },
    costs: {
      title: "Recebimentos por processador",
      subtitle:
        "Veja o que entrou, o que foi devolvido, os estornos, as tarifas e o que ficou.",
      totalFees: "Taxas de pagamento",
      disputeFeeAmount: "Taxas de disputas e alertas {{amount}}",
      processingFees: "Taxas de processamento",
      processingFeesHint: "Taxas em cada venda: {{rate}} do bruto",
      disputeCosts: "Custos de disputas",
      disputeCostsHint:
        "Taxas de alerta e disputa, reembolsos por alerta e chargebacks perdidos: {{rate}} do bruto",
      disputeFees: "Taxas de disputa e alerta",
      alertRefunds: "Reembolsos por alerta de contestação",
      chargebacks: "Chargebacks perdidos",
      otherRefunds: "Reembolsos a clientes e outros",
      afterFees: "Líquido após taxas",
      afterFeesHint:
        "Bruto menos reembolsos, taxas do processador e chargebacks perdidos",
      footer:
        "As taxas e os débitos de disputas vêm de registos verificados. As taxas retidas estão incluídas nos custos de processamento.",
      givenBack: {
        title: "Taxas sobre dinheiro devolvido",
        month: "Mês",
        cause: "Causa",
        keptFees: "Taxas retidas após o reembolso",
        total: "Total de taxas",
        note: "Pagamentos reembolsados ou perdidos em contestação no período, pelo mês em que o dinheiro saiu. Lançamentos antigos não indicam o tipo de taxa.",
        kinds: {
          payment_processing_fixed_fee: "Valor fixo por pagamento",
          payment_processing_percentage_fee: "Taxa base do cartão",
          whop_processing_fee: "Taxa de processamento da Whop",
          fraud_prevention_fee: "Verificação antifraude",
          fx_percentage_fee: "Conversão de moeda",
          billing_percentage_fee: "Taxa de faturamento",
          orchestration_percentage_fee: "Taxa de roteamento de pagamento",
          cross_border_percentage_fee: "Taxa de cartão internacional",
          sales_tax_fee: "Taxa de imposto sobre vendas",
          three_ds_fixed_fee: "Taxa 3D Secure",
          dispute_alert_fee: "Taxa de alerta bancário",
          payment_dispute_fee: "Taxa de contestação",
          notStored: "Tipo não registrado",
        },
      },
      movement: "Movimentação",
      currentPeriod: "Este período",
      priorPeriod: "Período anterior",
      protectiveRefunds: "Reembolsos preventivos por fraude",
      refundFees: "Tarifas de reembolso",
      eventCount: "Quantidade {{count}}",
      unavailable: "Indisponível",
      retainedFees: "Tarifas originais retidas: {{amount}}",
      deletedCustomer: "Conta de cliente excluída",
    },
    answer: "O valor líquido recebido no período foi de {{amount}}.",
    loadingReport: "Carregando receita operacional…",
    operatingTitle: "Quanto arrecadamos?",
    currencyBasis: "Valores aproximados em USD",
    today: "Receita líquida de hoje",
    todayInProgress: "O dia de hoje ainda está em andamento.",
    collectionsTrend: "Recebimentos e reembolsos ao longo do tempo",
    collectionsTrendHint:
      "Pagamentos, reembolsos e recebimentos líquidos por data de lançamento.",
    showMetrics: "Mais indicadores",
    hideMetrics: "Menos indicadores",
    emptyHint: "Altere as datas ou remova um filtro para ampliar o relatório.",
    filterDisclosure: "Filtros",
    extra: {
      grossHint:
        "Assinaturas {{subs}} · pacotes {{packs}} · valores aproximados em USD",
      newSubsHint:
        "Assinaturas que começaram no período · {{count}} primeiros pagamentos",
      churn30Hint:
        "Encerradas no período · taxa de encerramento em 30 dias de {{rate}}",
      notLoaded:
        "Não foi possível carregar o relatório. Atualize para tentar novamente.",
      firstPayments: "Primeiros pagamentos de assinaturas",
      openAll: "Ver todos os pagamentos",
      churnChart: "Taxa de encerramento em 30 dias",
      churnNote:
        "Entre todas as pessoas com um plano pago nesses 30 dias. Reembolsos preventivos e contestações ficam de fora.",
      kindPack: "Pacote de créditos",
      kindNew: "Primeiro pagamento da assinatura",
      kindRenewal: "Renovação",
      paid: "Pago",
      subscriptionNote:
        "Os números de assinaturas desconsideram os filtros de tipo e moeda.",
      netHint:
        "Valor bruto menos reembolsos, tarifas registradas e estornos perdidos.",
      mrrHint:
        "Assinaturas pagas no fim do período, excluindo pagamentos reembolsados. Os pagamentos anuais são distribuídos em 12 meses.",
      mrrChart: "MRR ao longo do tempo",
      mrrNote: "Receita recorrente das assinaturas ativas em cada ponto.",
      churnRate: "{{rate}} das assinaturas ativas no início do período",
      seriesMrr: "MRR",
      seriesActive: "Assinaturas ativas",
      packUnknown: "Pacote de créditos sem quantidade registrada",
      filterIgnored: "Os filtros de tipo e moeda não se aplicam",
      processorAll: "Todos os processadores",
      currencyAll: "Todas as moedas",
    },
    group: {
      money: "Financeiro",
      customers: "Clientes e assinaturas",
      volume: "Volume de pagamentos",
    },
    kpi: {
      grossRevenueUsd: "Recebimentos brutos",
      netRevenueUsd: "Recebimentos líquidos",
      refundsUsd: "Reembolsos",
      mrrUsd: "MRR",
      payingCustomers: "Clientes pagantes",
      activeSubscriptions: "Assinaturas ativas",
      newSubscriptions: "Novas assinaturas",
      churnedSubscriptions: "Encerradas",
      renewals: "Renovações",
      packPurchases: "Compras de pacotes",
      disputes: "Contestações",
      failedPayments: "Falhas de pagamento",
    },
    hint: {
      grossRevenueUsd: "Valor recebido antes dos reembolsos",
      netRevenueUsd: "Recebimentos brutos menos reembolsos emitidos no período",
      refundsUsd: "Reembolsos concluídos com data no período selecionado",
      mrrUsd:
        "Assinaturas ativas no fim do período. Valor anual dividido por 12.",
      payingCustomers: "Contas com pelo menos um pagamento recebido",
      activeSubscriptions: "Ativas no fim do período",
      newSubscriptions: "Assinaturas iniciadas no período",
      churnedSubscriptions: "Assinaturas encerradas no período",
      renewals: "Pagamentos de renovação recebidos",
      packPurchases: "Pagamentos de pacotes de créditos recebidos",
      disputes: "Contestações abertas no período",
      failedPayments: "Pagamentos que falharam no período",
    },
    chart: {
      kind: "Receita por tipo",
      processor: "Receita por processador",
      flow: "Assinaturas novas e encerradas",
    },
    series: {
      pack: "Pacotes de créditos",
      newSubscription: "Novas assinaturas",
      renewal: "Renovações",
      new: "Novas",
      churned: "Encerradas",
    },
    breakdown: {
      byPlan: "Por plano ou produto",
      byCurrency: "Por moeda",
      byProcessor: "Por processador",
      recent: "Pagamentos recentes",
      recentHint:
        "Clique em um pagamento para abrir a transação no processador.",
      drillHint: "Clique em uma linha para filtrar o relatório.",
      plan: "Plano ou produto",
      currency: "Moeda",
      processor: "Processador",
      payment: "Pagamento",
    },
    column: {
      revenueUsd: "Receita",
      amount: "Valor na moeda original",
      payments: "Pagamentos",
      customers: "Clientes",
      failed: "Com falha",
      refundsUsd: "Reembolsado",
      usd: "USD",
    },
    label: {
      creditPack: "Pacote de créditos ({{credits}})",
      creditPackLarge: "Pacote de créditos (2.500)",
      pack: "Pacote de créditos",
      newSubscription: "Nova assinatura sem plano registrado",
      renewal: "Renovação sem plano registrado",
      rate: "1 {{currency}} = {{rate}} USD",
    },
    fxNote:
      "Os valores da Whop são convertidos com a taxa do BCE disponível na data de cada movimento. Cada moeda apresenta a taxa média ponderada do período selecionado.",
    subscriptionNote:
      "Os números de assinaturas consideram apenas os filtros de processador e plano.",
    filter: {
      kind: "Tipo",
      provider: "Processador",
      currency: "Moeda",
      plan: "Plano",
      internal: "Inclui administradores",
    },
    empty: "Nenhum recebimento ou reembolso neste período",
    includeInternal: "Incluir administradores",
    answerZeroBoth:
      "Nenhum pagamento recebido neste período (o período anterior também foi {{prior}}).",
    answerZeroNoPrior: "Nenhum pagamento recebido neste período.",
    answerZeroFromPrior:
      "Nenhum pagamento recebido neste período, abaixo de {{prior}} no período anterior.",
    answerFromZero:
      "Recebidos {{current}} líquidos neste período (acima de {{prior}} antes).",
    answerUp:
      "Recebidos {{current}} líquidos, {{change}} acima de {{prior}} no período anterior.",
    answerDown:
      "Recebidos {{current}} líquidos, {{change}} abaixo de {{prior}} no período anterior.",
    answerSteady:
      "Recebidos {{current}} líquidos, igual a {{prior}} no período anterior.",
    preset7d: "Últimos 7 dias",
    preset30d: "Últimos 30 dias",
    presetThisMonth: "Este mês",
    preset90d: "90 d",
    exportCsv: "Exportar CSV",
    copyCsv: "Copiar CSV",
    copiedCsv: "CSV copiado",
    copyFailed: "Não foi possível copiar o CSV",
    widenTo90Days: "Ampliar para 90 dias",
    resetFilters: "Redefinir filtros",
    todayPaceLabel: "Hoje até agora ({{day}} até {{time}} UTC)",
    todayPaceHeadline: "{{net}} líquidos em {{count}} pagamentos",
    todayPaceDetail:
      "Bruto {{gross}}, reembolsos {{refunds}} ({{protective}} preventivos)",
    todayPaceOpen: "Ver hoje",
    recurring: {
      refundCohort: "Reembolsos a clientes em {{count}} de {{base}} pagamentos",
      refundCohortRule:
        "Exibido a partir de {{rate}} dos pagamentos do período.",
      refundCohortRate:
        "Houve reembolso ao cliente em {{rate}} dos pagamentos feitos neste período.",
      opening: "Ativas no início",
      new: "Novas assinaturas pagas",
      reactivated: "Voltaram a pagar",
      expansion: "Preço mensal subiu",
      contraction: "Preço mensal caiu",
      left: "Outras assinaturas encerradas",
      paymentFailed: "Falha no pagamento",
      protective: "Reembolsos preventivos e contestações",
      moved: "Mudaram de provedor de pagamentos",
      closing: "Ativas no fim",
      scheduled: "Já com encerramento programado",
      transferIn: "Entraram neste filtro",
      transferOut: "Saíram deste filtro",
      staying: "Sem cancelamento programado",
      endsBy: "A última termina até {{date}}",
      basis:
        "Receita mensal de assinaturas em dólares americanos aproximados. Usamos o preço pago após descontos e antes das taxas de processamento. Pagamentos anuais são divididos em doze meses. Ficam de fora os impostos registrados à parte e os pacotes de créditos.",
      customerNoReason: "O cliente cancelou sem informar o motivo",
      refunded: "Reembolsada",
      expired: "Período pago expirado",
      details: "Assinaturas desta linha · {{count}}",
      churnObserved:
        "Saíram nos últimos 30 dias: {{rate}} ({{count}} de {{base}})",
      churnScheduled:
        "Saíram ou já cancelaram: {{rate}} ({{count}} de {{base}})",
      smallSample: "Poucos clientes",
      cohorts: "Continuam pagando após 30 dias, por semana de início",
      cohortPending: "Ainda não se sabe ({{base}} começaram)",
      cohortRetained: "{{count}} de {{base}} continuaram",
      renewals: "Próximas primeiras renovações",
      renewalCounts:
        "Próximos {{days}} dias: {{count}} previstas, {{scheduled}} já canceladas",
      sampleSizes: "Pessoas em cada ponto",
      sample: "{{rate}} · {{base}} pessoas",
    },
    whyMrrTitle: "Por que a receita mensal de assinaturas mudou",
    whyMrrSubtitle: "Assinaturas pagas iniciadas, encerradas e ainda ativas",
    mrrOpening: "MRR inicial",
    mrrNew: "Novas assinaturas ({{count}})",
    mrrExpansion: "Expansão ({{count}})",
    mrrContraction: "Contração ({{count}})",
    mrrChurned: "Canceladas ({{count}})",
    mrrClosing: "MRR final",
    mrrNoMovement: "Sem movimentação de MRR de assinaturas neste período.",
    cancellationsTitle: "Por que as assinaturas terminaram",
    cancellationsEmpty: "Nenhum cancelamento neste período.",
    cancellationCount: "{{count}} canceladas",
    cancellationUnspecified: "Nenhum motivo informado",
    needsYouTitle: "Precisa da sua atenção",
    needsYouSubtitle: "{{count}} itens para verificar",
    needsYouEmptyTitle: "Nada precisa de atenção neste período",
    needsYouEmptyDetail:
      "Verificamos disputas, renovações com falha e carência, reembolsos acima de 5% e cancelamentos.",
    attentionDisputesTitle: "{{count}} disputas abertas",
    attentionDisputesDetail:
      "Disputas abertas no período precisam de revisão de evidências.",
    attentionDisputesRule: "Regra: Qualquer disputa aberta no período",
    attentionDisputesAction: "Abrir pagamentos",
    attentionFailedTitle: "{{failed}} pagamentos falharam",
    attentionFailedWithGraceTitle:
      "{{failed}} pagamentos falharam, {{grace}} em carência",
    attentionFailedDetail:
      "Cobranças ou renovações com falha em carência podem perder acesso.",
    attentionFailedRule:
      "Regra: Pagamentos falhos ou renovações ativas em carência",
    attentionFailedAction: "Ver falhas",
    attentionRefundsTitle: "Reembolsos chegaram a {{amount}}",
    attentionRefundsDetail:
      "A taxa de reembolso é {{rate}} dos recebimentos brutos no período.",
    attentionRefundsRule: "Regra: Taxa de reembolso igual ou acima de 5%",
    attentionRefundsAction: "Ver reembolsos",
    attentionChurnTitle: "{{count}} assinaturas encerradas",
    attentionChurnDetail:
      "Revise as assinaturas encerradas e os motivos de cancelamento.",
    attentionChurnRule: "Regra: Assinaturas encerradas no período",
    attentionChurnAction: "Ver canceladas",
    planAll: "Todos os planos",
    customDates: "Datas personalizadas",
  },
  enums: {
    kind: {
      all: "Todos",
      pack: "Pacotes",
      newSubscription: "Primeiros pagamentos",
      renewal: "Renovações",
    },
    paymentProvider: {
      stripe: "Stripe",
      nowpayments: "NOWPayments",
      whop: "Whop",
    },
    paymentStatus: {
      pending: "Pendente",
      processing: "Em processamento",
      succeeded: "Concluído",
      failed: "Com falha",
      canceled: "Cancelado",
      refunded: "Reembolsado",
      expired: "Expirado",
    },
    plan: {
      subscription: "Starter",
      plus: "Plus",
      pro: "Pro",
      ultra: "Ultra",
    },
  },
};
