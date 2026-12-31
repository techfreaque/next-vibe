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
      owner: "Titular",
      ownerEmail: "E-mail do titular",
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
      balance: {
        pending: "Em retenção (janela de reembolso)",
        available: "Disponível antes da fila",
        overCommitted:
          "As solicitações abertas excedem o saldo confirmado. Não aprove todas.",
        low: "Sobra pouco depois dos pedidos em aberto. Confira antes de aprovar.",
        covered: "O saldo cobre os pedidos em aberto.",
      },
      levels: {
        subtitle: "Gerada pelos usuários deste código, neste período",
        dimension: "Nível",
        direct: "Direto (titular do código)",
        upline: "Nível acima {{level}}",
        count: "Pagamentos",
        total: "Ganho",
        pending: "Em retenção",
        confirmed: "Confirmado",
        canceled: "Cancelado",
      },
      users: {
        subtitle:
          "Histórico total, maiores pagantes primeiro. {{shown}} de {{total}}.",
        dimension: "Usuário",
        payments: "Pagamentos",
        revenue: "Receita",
        commission: "Comissão",
        signedUpAt: "Cadastro",
      },
      payouts: {
        subtitle: "Todas as solicitações deste parceiro",
        amount: "Valor",
        openAll: "Abrir em repasses",
        requestedAt: "Solicitado",
        processedAt: "Processado",
        paidIn: "Pago em",
      },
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
