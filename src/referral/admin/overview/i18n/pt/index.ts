import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/pt";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  category: "Indicações",
  tags: {
    referral: "indicação",
    admin: "admin",
    analytics: "analytics",
  },
  enums: {
    sort: {
      revenue: "Receita",
      commission: "Comissão",
      payers: "Usuários pagantes",
      signups: "Cadastros",
      leads: "Leads",
      clicks: "Cliques",
      conversion: "Clique para cadastro",
      ownerQueue: "Fila de repasse do titular",
      ownerFree: "Livre para pagar ao titular (menor primeiro)",
      newest: "Código mais recente",
    },
  },
  get: {
    title: "Visão geral de indicações",
    titleShort: "Visão geral",
    description:
      "Todos os códigos de indicação e parceiros em uma única visão: cliques, leads, cadastros, usuários pagantes, receita, comissão e fila de repasses, comparados com o período anterior.",
    fields: {
      search: {
        label: "Buscar",
        description: "Código, rótulo ou e-mail do titular",
        placeholder: "Código, rótulo ou e-mail do titular",
      },
      ownerUserId: {
        label: "Titular",
        description: "Somente códigos deste parceiro (ID do usuário)",
      },
      activeOnly: {
        label: "Somente códigos ativos",
        description: "Ocultar códigos desativados",
      },
      sortBy: {
        label: "Ordenar códigos por",
        description: "Ordem da tabela por código",
      },
      limit: {
        label: "Códigos exibidos",
        description: "Máximo de linhas na tabela por código",
      },
    },
    response: {
      window: "Período",
      kpis: "Números principais",
      trend: "Tendência",
      codes: "Códigos",
      codesTotal: "Códigos no escopo",
      overCommittedOwners: "Titulares acima do saldo",
      payouts: "Fila de repasses",
    },
    widget: {
      subtitle:
        "Cliques, cadastros, receita e comissão por código de parceiro, em relação ao período anterior.",
      kpi: {
        clicks: "Cliques",
        funnelNote:
          "Um código também pode trazer leads e cadastros sem um clique registrado.",
        clicksHint: "Acessos no navegador com um código",
        leads: "Leads",
        leadsHint: "Visitantes atribuídos a um código",
        signups: "Cadastros",
        signupsHint: "{{rate}} dos cliques",
        payers: "Usuários pagantes",
        payersHint: "Usuários indicados que pagaram neste período",
        revenue: "Receita",
        revenueHint: "Valor pago por usuários indicados",
        commission: "Comissão ganha",
        commissionHint: "{{pending}} em retenção, {{confirmed}} confirmados",
        payoutsPaid: "Repasses pagos",
        payoutsPaidHint: "Concluídos neste período",
        queue: "Fila de repasses",
        queueHint: "{{count}} solicitações abertas",
        queueEmpty: "Nada aguardando",
      },
      chart: {
        traffic: "Tráfego",
        trafficSub: "Cliques e leads atribuídos",
        conversions: "Conversões",
        conversionsSub: "Novos cadastros e usuários pagantes",
        money: "Receita e comissão",
        moneySub: "USD, por data de pagamento",
      },
      series: {
        clicks: "Cliques",
        leads: "Leads",
        signups: "Cadastros",
        payers: "Usuários pagantes",
        revenue: "Receita",
        commission: "Comissão",
      },
      table: {
        title: "Códigos de indicação e o que renderam",
        subtitle:
          "{{shown}} de {{total}} códigos. Clique em um código para ver o relatório.",
        dimension: "Código",
        clicks: "Cliques",
        leads: "Leads",
        signups: "Cadastros",
        payers: "Pagantes",
        conversion: "Clique para cadastro",
        revenue: "Receita",
        commission: "Comissão",
        signupsChange: "Cadastros vs. ant.",
        ownerQueue: "Fila do titular",
        ownerFree: "Livre p/ pagar ao titular",
        inactive: "inativo",
        overCommitted: "acima do saldo",
        overCommittedOwners: "{{count}} titulares acima do saldo",
        empty: "Nenhum código corresponde a esses filtros.",
        sort: "Ordenar",
      },
      payouts: {
        title: "Repasses por status",
        subtitle:
          "Estado atual de todas as solicitações. Clique em um status para abrir a lista.",
        dimension: "Status",
        count: "Solicitações",
        amount: "Valor",
        open: "Abrir repasses",
        empty: "Nenhuma solicitação de repasse ainda.",
      },
      filters: {
        search: "Buscar",
        owner: "Titular",
        activeOnly: "Somente ativos",
        searchPlaceholder: "Código, rótulo ou e-mail do titular",
      },
      loading: "Carregando visão geral de indicações",
      cli: {
        payouts: "Fila de repasses: {{count}} abertas, {{amount}}",
      },
    },
  },
  errors: {
    validation: {
      title: "Filtros inválidos",
      description: "Verifique o período e os filtros",
    },
    unauthorized: {
      title: "Você não entrou",
      description: "Entre como administrador para ver os dados de indicação",
    },
    forbidden: {
      title: "Somente administradores",
      description: "Somente administradores podem ver os dados de indicação",
    },
    notFound: {
      title: "Não encontrado",
      description: "Nada corresponde a esses filtros",
    },
    conflict: {
      title: "Conflito",
      description: "Os dados mudaram durante o carregamento, tente de novo",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível gerar a visão geral de indicações",
    },
    network: {
      title: "Erro de rede",
      description: "A solicitação não chegou ao servidor",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu uma falha inesperada",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro",
    },
  },
  success: {
    title: "Carregado",
    description: "Visão geral de indicações carregada",
  },
  figures: {
    title: "Programa de indicações",
    description:
      "Quanto os códigos de indicação trazem e custam, em comparação com o período anterior.",
    clicks: "Cliques em links de indicação",
    leads: "Leads de links de indicação",
    signups: "Cadastros por indicação",
    payers: "Clientes pagantes por indicação",
    revenue: "Receita por indicação",
    commission: "Comissão de indicação ganha",
    payoutsPaid: "Comissões pagas",
    openPayouts: "Repasses pendentes a parceiros",
    conversionsOverTime: "Cadastros e pagantes por indicação",
    moneyOverTime: "Receita e comissão por indicação",
    code: "Somente este código (maiúsculas ou minúsculas)",
    balanceFree: "Livre para pagar após a fila",
    balanceOpen: "Na fila de repasse",
    balanceConfirmed: "Ganhos confirmados",
    balancePaidOut: "Já pago",
    balanceCheck: "Pedidos de saque e saldo",
    commissionByLevel: "Comissão por nível",
    referredAccounts: "Usuários indicados",
    partnerPayouts: "Pagamentos a parceiros",
    conversionFunnel: "Do clique ao pagamento",
  },
};
