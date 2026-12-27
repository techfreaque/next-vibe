import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Pendências",
  titleShort: "Pendências",
  description:
    "O que está em aberto na sua empresa: faturas vencidas, contas de fornecedores para aprovar, lançamentos bancários para contabilizar e declarações a vencer.",
  tag: "pendências",
  companyId: {
    label: "Empresa",
    description: "Empresa cujas pendências serão mostradas",
  },
  response: {
    items: "Pendências",
  },
  items: {
    failedPayments: "Pagamentos com falha hoje",
    overdueInvoices: "Faturas de clientes vencidas",
    billsToApprove: "Contas de fornecedores para aprovar",
    billsToPay: "Contas aprovadas para pagar",
    bankLinesToBook: "Lançamentos bancários para contabilizar",
    documentsToReview: "Documentos de fornecedores para revisar",
    mailBillsToReview: "Contas da caixa de e-mail para conferir",
    expenseReportsToApprove: "Relatórios de despesas para aprovar",
    draftJournalEntries: "Lançamentos contábeis em rascunho",
    taxFilingsDue: "Declarações fiscais a entregar",
    unresolvedErrors: "Erros não resolvidos",
    openSupportTickets: "Chamados de suporte sem resposta",
    subscriptionsCanceledToday: "Assinaturas canceladas hoje",
  },
  widget: {
    review: "Revisar",
    setup: "Primeiros passos",
    start: "Começar",
    setupSteps: {
      customer: "Adicionar cliente",
      invoice: "Criar a primeira fatura",
      bank: "Importar extrato bancário",
    },
    performance: "Visão geral do negócio",
    performanceRows: {
      revenue: "Receitas",
      expenses: "Despesas",
      profit: "Lucro líquido",
    },
    forecast: "Vencimentos nas próximas semanas",
    through: "Até {{date}}",
    forecastRows: {
      incoming: "Faturas a receber",
      outgoing: "Contas a pagar aprovadas",
      tax: "Próxima declaração fiscal",
    },
    noneDue: "Sem vencimentos",
    actions: {
      overdueInvoices: "Revisar faturas",
      billsToApprove: "Revisar contas",
      billsToPay: "Revisar pagamentos",
      bankLinesToBook: "Iniciar conciliação",
      documentsToReview: "Revisar documentos",
      mailBillsToReview: "Revisar contas",
      expenseReportsToApprove: "Revisar relatórios",
      draftJournalEntries: "Revisar lançamentos",
      taxFilingsDue: "Abrir calendário",
      unresolvedErrors: "Revisar erros",
      openSupportTickets: "Responder",
      subscriptionsCanceledToday: "Revisar cancelamentos",
      failedPayments: "Revisar pagamentos",
    },
    empty: "Nada precisa de você agora.",
    nextDue: "Próximo prazo {{date}}",
    open: "Abrir",
    loading: "Verificando pendências…",
    selectCompany: "Escolha uma empresa para ver as pendências dela.",
  },
  success: {
    title: "Pendências carregadas",
    description: "Tudo o que precisa de atenção",
  },
  errors: {
    unauthorized: {
      title: "Sem login",
      description: "Entre na sua conta primeiro",
    },
    validation: { title: "Dados inválidos", description: "Confira a empresa" },
    forbidden: {
      title: "Sem acesso",
      description: "Você não faz parte desta empresa",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível carregar as pendências",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Algo deu errado",
    },
    conflict: { title: "Conflito", description: "Conflito de dados" },
    network: {
      title: "Erro de rede",
      description: "Servidor inacessível",
    },
    notFound: {
      title: "Não encontrado",
      description: "Empresa não encontrada",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações não salvas",
    },
  },
};
