import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Revisão de lançamentos",
  description:
    "Revise lançamentos contabilizados ativos e verifique os vínculos de faturas emitidas e contas a pagar aprovadas ou pagas.",
  tag: "Revisão contábil",
  company: {
    label: "Empresa",
    description: "Escolha a empresa cujos lançamentos você quer revisar.",
    choose: "Escolha uma empresa",
    empty:
      "Selecione uma empresa para revisar os lançamentos contábeis e os vínculos de documentos.",
  },
  filters: {
    issue: "Pendência",
    all: "Todas as pendências",
    matches: "Pendências encontradas",
  },
  issues: {
    missingLines: "Linhas de lançamento ausentes",
    invalidLegs: "Linhas de lançamento inválidas",
    invoiceLink: "Vínculos de faturas",
    billLink: "Vínculos de contas a pagar",
  },
  reasons: {
    fewLines:
      "Menos de duas linhas no lançamento. Abra o lançamento e verifique o documento de origem.",
    invalidLegs:
      "Pelo menos uma moeda não fecha, ou uma linha tem valor, conta ou natureza inválidos. Abra o lançamento para revisar as linhas.",
    noBacklink:
      "O documento não está vinculado a nenhum lançamento contábil. Confira a origem antes de contabilizar ou registrar o pagamento.",
    wrongPosting:
      "O lançamento vinculado está ausente, pertence a outra origem ou não está mais ativo. Revise o histórico de contabilização do documento.",
    controlLeg:
      "O lançamento vinculado tem saldo, moeda ou conta de controle inválidos. Revise a origem antes de registrar o pagamento.",
  },
  columns: {
    record: "Registro",
    date: "Data do registro",
    reason: "Achado da revisão",
    counterparty: "Contraparte",
    open: "Abrir registro",
  },
  records: {
    journal: "Lançamento contábil",
    invoice: "Fatura do cliente",
    bill: "Fatura de fornecedor",
    journalDate: "Data do lançamento",
    invoiceDate: "Fatura emitida em",
    billDate: "Data da conta",
    dateInfo: "{{label}} {{date}}",
    openJournal: "Abrir lançamento",
    openInvoice: "Abrir fatura",
    openBill: "Abrir conta",
  },
  pagination: {
    pageLabel: "Página",
    pageSize: "Itens por página",
    totalPages: "Total de páginas",
    previous: "Anterior",
    next: "Próxima",
    pageInfo: "Página {{page}} de {{total}}",
    firstPage: "Primeira página",
    emptyPage: "Esta página não tem registros",
  },
  widget: {
    loading: "Carregando revisão de lançamentos",
    empty: "Nenhuma pendência de lançamento encontrada",
    coverage:
      "A revisão abrange lançamentos originais ativos, faturas emitidas com valor positivo e contas a pagar aprovadas ou pagas.",
    back: "Voltar",
  },
  success: {
    title: "Revisão pronta",
    description:
      "As verificações de lançamentos e documentos foram concluídas.",
  },
  errors: {
    validation: {
      title: "Verifique os filtros do relatório",
      description:
        "Use um filtro de pendência, página e quantidade por página válidos.",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Entre na sua conta para revisar os lançamentos contábeis.",
    },
    forbidden: {
      title: "Empresa indisponível",
      description: "Você não tem acesso aos registros contábeis desta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Não foi possível encontrar o recurso solicitado.",
    },
    server: {
      title: "Não foi possível carregar a revisão",
      description: "Tente carregar o relatório novamente.",
    },
    network: {
      title: "Conexão indisponível",
      description: "Verifique sua conexão e tente novamente.",
    },
    conflict: {
      title: "Conflito no relatório",
      description: "Atualize a página e gere o relatório novamente.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Tente novamente ou fale com o suporte.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações antes de sair.",
    },
  },
};
