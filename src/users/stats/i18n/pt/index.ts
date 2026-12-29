import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/pt";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  title: "Cadastros",
  titleShort: "Cadastros",
  description:
    "Quem criou conta, por qual canal ou código de indicação, quantos confirmaram o e-mail, permaneceram ativos e pagaram, e quem consome créditos gratuitos. Todos os números comparados com o período anterior; cada cartão e linha abre as contas correspondentes.",
  category: "Usuários",
  tag: "Estatísticas",
  response: {
    window: "Período",
    kpis: "KPIs",
    totals: "Totais",
    signupTrend: "Cadastros ao longo do tempo",
    activityTrend: "Atividade ao longo do tempo",
    funnel: "Funil de cadastro",
    byChannel: "Por canal",
    byRefCode: "Por código de indicação",
    byPlan: "Assinantes por plano",
    byLocale: "Por idioma",
    freeBurners: "Maiores consumidores gratuitos",
  },
  widget: {
    cohortNote:
      "Resultados acumulados até hoje. Cadastros mais antigos tiveram mais tempo para confirmar o e-mail, usar créditos ou pagar.",
    activityToggle: "Atividade das contas",
    reviewUnverified: "Revisar {{count}} cadastros não verificados",
    planLapsed: "Assinatura vencida",
    planPacks: "Somente pacotes de créditos",
    groups: {
      abuse: "Abuso",
      signups: "Cadastros deste período",
      accounts: "Todas as contas correspondentes, neste período",
    },
    cliHint:
      "Contas por trás destes cadastros: vibe users-list --audience=enums.audience.humans --signupFrom={{from}} --signupTo={{to}}",
    loading: "Calculando números...",
    filters: "Filtros",
    openUsers: "Abrir contas",
    empty: "Nenhum cadastro neste período.",
    noJourney: "(não rastreado)",
    noRefCodes: "Nenhum cadastro por código de indicação neste período.",
    noSubscribers: "Nenhum assinante ativo nesta coorte.",
    noBurners: "Ninguém gastou créditos gratuitos neste período.",
    signedUpOn: "criou conta em {{date}}",
    banned: "Banido",
    unverified: "Não verificado",
    kpi: {
      revenuePerPayerHint: "Receita no período / contas pagantes",
      revenuePerPayer: "Receita por pagante",
      revenuePeriod: "Receita no período",
      activatedRate: "Gastaram créditos",
      signups: "Cadastros",
      signupsHint:
        "Criaram conta no período. {{total}} contas correspondentes no histórico total",
      verifiedRate: "Verificados",
      paidConversion: "Conversão paga",
      ofSignups: "{{count}} de {{total}} cadastros",
      activeUsers: "Contas ativas",
      activeHint:
        "Todas as contas correspondentes que gastaram créditos no período",
      payingUsers: "Contas pagantes",
      payingHint: "Todas as contas correspondentes que pagaram no período",
      revenue: "Receita",
      revenueHint:
        "Todas as contas correspondentes, pagamentos confirmados no período, em USD",
      freeBurn: "Consumo de créditos gratuitos",
      freeBurnHint:
        "Créditos gastos por contas que nunca pagaram. Contas: {{count}}",
      banned: "Cadastros banidos",
      bannedHint: "Criaram conta no período, banidos hoje",
    },
    series: {
      paid: "Pagantes",
      verified: "Verificados, sem pagamento",
      unverified: "Não verificados, sem pagamento",
      active: "Contas ativas",
      paying: "Contas pagantes",
    },
    funnel: {
      paid: "Pagaram",
      active: "Gastaram créditos",
      verified: "Confirmaram e-mail",
      signups: "Criaram conta",
    },
    charts: {
      signups: "Cadastros",
      signupsHint:
        "Novas contas por faixa, divididas pelo que fizeram depois. Clique em uma barra para abrir as contas.",
      activity: "Atividade",
      activityHint:
        "Todas as contas correspondentes por faixa. A legenda mostra contas distintas no período",
      funnel: "Marcos de cadastro",
      funnelHint:
        "Cadastros no período que atingiram cada marco. Os números batem com os cartões acima.",
      byChannel: "Cadastros por canal de primeiro toque",
      byChannelHint:
        "Primeiro toque destes cadastros. Receita = pagamentos deles no período",
      byRefCode: "Cadastros por código de indicação",
      byRefCodeHint:
        "Cadastros atribuídos a um código, ou ao código da primeira visita. Pode superar as linhas do canal ref:",
      byPlan: "Contas pagantes por plano",
      byPlanHint:
        "Contas que pagaram no período e a receita delas; soma igual aos cartões Pagantes e Receita",
      byLocale: "Cadastros por idioma",
      freeBurners: "Maiores consumidores gratuitos",
      freeBurnersHint: "Nunca pagaram, maior gasto de créditos no período",
    },
    columns: {
      ofSignups: "% dos cadastros",
      accounts: "Contas",
      milestone: "Marco",
      active: "Gastaram créditos",
      creditsGranted: "Concedidos",
      creditsSpentTotal: "Total histórico",
      creditBalance: "Saldo",
      signups: "Cadastros",
      verified: "Verificados",
      paid: "Pagantes",
      conversion: "Conv.",
      revenue: "Receita no período",
      channel: "Canal",
      refCode: "Cód. indicação",
      plan: "Plano",
      subscribers: "Contas",
      revenueWindow: "Receita",
      locale: "Idioma",
      account: "Conta",
      creditsSpent: "No período",
    },
    definitions:
      "Somente humanos por padrão: administradores e domínios de teste ficam de fora. Ativo = gastou créditos na própria carteira ou em uma carteira de visitante vinculada. Receita em USD com taxas de câmbio fixas. Conversão conta pagamentos feitos a qualquer momento após o cadastro.",
  },
  errors: {
    validation: {
      title: "Solicitação de estatísticas inválida",
      description: "Verifique a janela e as datas",
    },
    unauthorized: {
      title: "É preciso entrar",
      description: "Entre para ver as estatísticas",
    },
    forbidden: {
      title: "Somente administradores",
      description:
        "Você precisa do papel de administrador para ver as estatísticas",
    },
    notFound: {
      title: "Sem dados",
      description: "Nada para mostrar nesta janela",
    },
    server: {
      title: "Não foi possível calcular as estatísticas",
      description: "O servidor falhou ao calcular as estatísticas de usuários",
    },
    network: {
      title: "Erro de rede",
      description: "Não foi possível alcançar o servidor",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Algo deu errado ao calcular as estatísticas",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações não salvas",
    },
    conflict: {
      title: "Conflito",
      description: "A solicitação entra em conflito com os dados atuais",
    },
  },
  success: {
    title: "Estatísticas prontas",
    description: "Estatísticas de usuários calculadas",
  },
  figures: {
    title: "Contas de pessoas reais",
    verifiedRate: "Pessoas que confirmaram o e-mail",
    activatedRate: "Pessoas novas que usaram créditos",
    paidConversion: "Pessoas novas que pagaram",
    activeAccounts: "Contas que usaram créditos",
    freeBurn: "Créditos usados por quem nunca pagou",
    bannedSignups: "Contas novas já banidas",
    signupOutcomes: "Pessoas novas pelo status de hoje",
    activity: "Contas usando créditos ao longo do tempo",
    byLocale: "Pessoas novas por idioma",
    freeBurners: "Mais créditos usados sem pagar",
    ofSignups:
      "{{count}} de {{total}} pessoas novas, sem administradores e contas de teste",
  },
};
