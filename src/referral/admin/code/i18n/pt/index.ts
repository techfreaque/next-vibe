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
  get: {
    title: "Relatório do código de indicação",
    titleShort: "Relatório do código",
    description:
      "Um código de indicação de ponta a ponta: quem é o titular, como cliques viram leads, cadastros e usuários pagantes, a receita gerada, a comissão devida e os repasses ao titular.",
    fields: {
      code: {
        label: "Código de indicação",
        description:
          "O código a analisar (não diferencia maiúsculas de minúsculas)",
        placeholder: "Digite um código de indicação",
      },
    },
    response: {
      window: "Período",
      header: "Código",
      kpis: "Números principais",
      funnel: "Funil",
      trend: "Tendência",
      balance: "Saldo do titular",
      earningsByLevel: "Comissão por nível",
      referredUsers: "Usuários indicados",
      referredTotal: "Total de usuários indicados",
      payouts: "Repasses do titular",
    },
    widget: {
      periodTitle: "Neste período",
      owner: "Titular",
      ownerEmail: "E-mail do titular",
      openOwner: "Abrir titular",
      label: "Rótulo",
      noLabel: "Sem rótulo",
      bonus: "Bônus de cadastro",
      bonusValue: "+{{credits}} créditos no primeiro plano",
      noBonus: "Nenhum",
      status: "Status",
      active: "Ativo",
      inactive: "Inativo",
      created: "Criado em",
      uses: "Cadastros creditados",
      editBonus: "Alterar bônus",
      reassign: "Reatribuir código",
      kpi: {
        clicks: "Cliques",
        leads: "Leads",
        signups: "Cadastros",
        signupsHint: "{{rate}} dos cliques",
        payers: "Usuários pagantes",
        payersHint: "Usuários indicados que pagaram neste período",
        revenue: "Receita",
        commission: "Comissão gerada",
        commissionHint:
          "{{pending}} em retenção até o fim da janela de reembolso, {{confirmed}} confirmados",
      },
      funnel: {
        title: "Funil",
        subtitle: "Neste período",
        clicks: "Cliques",
        leads: "Leads",
        signups: "Cadastros",
        payers: "Usuários pagantes",
      },
      chart: {
        conversions: "Conversões",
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
      balance: {
        title: "Saldo do titular (histórico total)",
        confirmed: "Ganhos confirmados",
        pending: "Em retenção (janela de reembolso)",
        paidOut: "Já pago",
        open: "Na fila de repasse",
        available: "Disponível antes da fila",
        free: "Livre para pagar após a fila",
        overCommitted:
          "As solicitações abertas excedem o saldo confirmado. Não aprove todas.",
      },
      levels: {
        title: "Comissão por nível",
        subtitle: "Gerada pelos usuários deste código, neste período",
        dimension: "Nível",
        direct: "Direto (titular do código)",
        upline: "Nível acima {{level}}",
        count: "Pagamentos",
        total: "Ganho",
        pending: "Em retenção",
        confirmed: "Confirmado",
        canceled: "Cancelado",
        empty: "Nenhuma comissão neste período.",
      },
      users: {
        title: "Usuários indicados",
        subtitle:
          "Histórico total, maiores pagantes primeiro. {{shown}} de {{total}}.",
        dimension: "Usuário",
        signedUp: "criou conta em {{date}}",
        payments: "Pagamentos",
        revenue: "Receita",
        commission: "Comissão",
        unpaid: "sem pagamento",
        empty: "Ninguém criou conta com este código ainda.",
      },
      payouts: {
        title: "Repasses do titular",
        subtitle: "Todas as solicitações deste parceiro",
        dimension: "Solicitação",
        amount: "Valor",
        requested: "solicitado em {{date}}",
        processed: "processado em {{date}}",
        openAll: "Abrir em repasses",
        empty: "Este parceiro nunca solicitou um repasse.",
      },
      notFound: "O código {{code}} não existe.",
      pickCode: "Escolha um código na tabela geral ou digite um acima.",
      pickTitle: "Nenhum código selecionado",
      browseCodes: "Explorar códigos",
      subtitle:
        "Cliques, cadastros, receita, comissão e saldo do parceiro para um código.",
      loading: "Carregando relatório do código",
    },
  },
  errors: {
    validation: {
      title: "Entrada inválida",
      description: "Verifique o código e o período",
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
      title: "Código não encontrado",
      description: "Nenhum código de indicação corresponde",
    },
    conflict: {
      title: "Conflito",
      description: "Os dados mudaram durante o carregamento, tente de novo",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível gerar o relatório do código",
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
    codeNotFound: "O código de indicação {{code}} não existe",
  },
  success: {
    title: "Carregado",
    description: "Relatório do código carregado",
  },
};
