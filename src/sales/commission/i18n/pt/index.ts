import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    sales: "Vendas",
    commission: "Comissão",
  },
  enums: {
    basis: {
      invoiced: "No faturamento",
      paid: "No recebimento",
    },
    source: {
      opportunity: "Responsável pela oportunidade no CRM",
      salesOrder: "Quem criou o pedido de venda",
      none: "Sem vendedor",
    },
    action: {
      save: "Salvar plano",
      remove: "Remover plano",
    },
  },
  report: {
    title: "Comissões de vendas",
    titleShort: "Comissões",
    description:
      "Quanto cada vendedor ganhou no período: vendas líquidas faturadas, menos notas de crédito de devoluções, vezes o percentual de comissão dele.",
    submit: "Calcular comissões",
    success: "Comissões calculadas",
    howItWorks:
      "O vendedor é o responsável pela oportunidade no CRM; se não houver, quem criou o pedido de venda. Notas de crédito reduzem a comissão do vendedor original no mês em que são emitidas. Valores líquidos, sem impostos sobre a venda.",
    ownOnly: "Você vê somente a sua comissão.",
    unattributedNote:
      "{{count}} faturas estão sem vendedor. Crie-as a partir de uma oportunidade no CRM ou de um pedido de venda para atribuir um.",
    withoutPlanNote:
      "{{count}} vendedores não têm plano de comissão nem o padrão da empresa. A comissão deles aparece como 0.",
    noSales: "Nenhuma fatura ou nota de crédito neste período.",
    unattributed: "Sem vendedor",
    noPlan: "Sem plano",
    creditNote: "nota de crédito",
  },
  plan: {
    title: "Plano de comissão",
    titleShort: "Plano",
    description:
      "Defina o percentual de comissão de um vendedor, ou o padrão da empresa para quem não tem plano próprio.",
    submit: "Salvar",
    success: "Planos de comissão atualizados",
    companyDefault: "Padrão da empresa",
    noPlans: "Ainda não há planos de comissão.",
    everyone: "Todos que não têm taxa própria",
  },
  fields: {
    currency: "Moeda",
    invoiceCount: "Número de faturas",
    creditNoteCount: "Número de notas de crédito",
    plan: "Plano de comissões",
    companyId: "Empresa",
    from: "De",
    fromHelp: "Vazio: primeiro dia deste mês.",
    to: "Até",
    reportCompanyName: "Empresa",
    ownOnly: "Somente a própria comissão",
    salespeople: "Comissão por vendedor",
    totals: "Total",
    unattributedCount: "Faturas sem vendedor",
    withoutPlanCount: "Vendedores sem plano",
    documents: "Faturas e notas de crédito",
    salesperson: "Vendedor",
    salespersonUserId: "Vendedor (ID do usuário)",
    salespersonHelp:
      "Um membro desta empresa. Vazio: o padrão da empresa para quem não tem plano próprio.",
    action: "Ação",
    ratePercent: "Percentual",
    ratePercentHelp:
      "Percentual das vendas líquidas (sem impostos), de 0 a 100.",
    basis: "Gerada",
    basisHelp:
      "No faturamento: conta no mês da data da fatura. No recebimento: conta no mês em que a fatura é paga integralmente.",
    plans: "Planos de comissão",
    updatedAt: "Última alteração",
    invoicedNet: "Faturado (líquido)",
    creditedNet: "Notas de crédito (líquido)",
    commissionBase: "Base de comissão",
    commission: "Comissão",
    invoiceNumber: "Número",
    invoiceDate: "Data",
    paidDate: "Paga em",
    source: "Atribuído por",
    net: "Líquido",
  },
  errors: {
    validation: {
      title: "Confira os dados",
      description: "Alguns valores estão faltando ou são inválidos.",
    },
    network: {
      title: "Problema de conexão",
      description: "A solicitação não chegou ao servidor. Tente de novo.",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Entre para ver as comissões.",
    },
    forbidden: {
      title: "Sem acesso",
      description: "Seu papel nesta empresa não permite isso.",
    },
    notFound: {
      title: "Não encontrado",
      description: "A empresa não existe aqui.",
    },
    server: {
      title: "Erro no servidor",
      description: "O cálculo falhou. Tente mais tarde.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Algo deu errado. Tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro.",
    },
    conflict: {
      title: "Conflito",
      description:
        "Outra pessoa alterou isso ao mesmo tempo. Recarregue e tente de novo.",
    },
    invalidRange: "A data final é anterior à data inicial.",
    rateRequired: "Informe um percentual para salvar o plano.",
    notMember: "Esta pessoa não é membro ativo da empresa.",
  },
};
