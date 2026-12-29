import type { translations as enTranslations } from "../en";

/** Labels for a count: one, a few (Slavic plural) and many. */
const itemsOne = {
  overdueInvoices: "Fatura de cliente vencida",
  billsToApprove: "Conta de fornecedor para aprovar",
  billsToPay: "Conta aprovada para pagar",
  bankLinesToBook: "Lançamento bancário para contabilizar",
  documentsToReview: "Documento de fornecedor para revisar",
  mailBillsToReview: "Fatura de fornecedor recebida por e-mail para conferir",
  expenseReportsToApprove: "Relatório de despesas para aprovar",
  draftJournalEntries: "Lançamento contábil em rascunho",
  taxFilingsDue: "Declaração fiscal a entregar",
  unresolvedErrors: "Erro não resolvido",
  openSupportTickets: "Chamado de suporte sem resposta",
  subscriptionsCanceledToday: "Assinatura cancelada hoje",
};

const items = {
  overdueInvoices: "Faturas de clientes vencidas",
  billsToApprove: "Contas de fornecedores para aprovar",
  billsToPay: "Contas aprovadas para pagar",
  bankLinesToBook: "Lançamentos bancários para contabilizar",
  documentsToReview: "Documentos de fornecedores para revisar",
  mailBillsToReview:
    "Faturas de fornecedores recebidas por e-mail para conferir",
  expenseReportsToApprove: "Relatórios de despesas para aprovar",
  draftJournalEntries: "Lançamentos contábeis em rascunho",
  taxFilingsDue: "Declarações fiscais a entregar",
  unresolvedErrors: "Erros não resolvidos",
  openSupportTickets: "Chamados de suporte sem resposta",
  subscriptionsCanceledToday: "Assinaturas canceladas hoje",
};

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
  items,
  itemsFew: items,
  itemsOne,
  widget: {
    empty: "Nada precisa de você agora.",
    nextDue: "Próximo prazo {{date}}",
    overdueSince: "Em atraso desde {{date}}",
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
