import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    collectionSummary: "Faturas nesta lista",
  },
  unpaid: "A receber",
  category: "Faturamento",
  tags: {
    payment: "pagamento",
    invoice: "Fatura",
  },
  get: {
    title: "Faturas de clientes",
    titleShort: "Faturas de clientes",
    description:
      "Busque faturas pelo número do documento, pelo ID da fatura ou pelo ID do cliente. Filtre por empresa ou status.",
    form: {
      title: "Filtros de faturas",
      description: "Filtre a lista de faturas.",
    },
    response: {
      customerName: "Cliente",
      total: "Total",
      invoices: "Faturas",
      id: "ID da fatura",
      invoiceSequenceNumber: "Número da fatura",
      customerId: "ID do cliente",
      currency: "Moeda",
      status: "Status",
      amount: "Valor",
      invoiceDate: "Data da fatura",
      dueDate: "Vencimento",
      notes: "Observações",
      lineCount: "Quantidade de itens",
      amountPaid: "Valor pago",
      amountDue: "Saldo a pagar",
      isOverdue: "Em atraso",
      createdAt: "Criação",
      updatedAt: "Atualização",
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre para continuar.",
      },
      validation: {
        title: "Erro de validação",
        description: "Os parâmetros do filtro são inválidos.",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você precisa fazer parte desta empresa.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Empresa não encontrada",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas.",
      },
    },
    success: {
      title: "Sucesso",
      description: "A lista de faturas foi carregada.",
    },
  },
  enums: {
    invoiceStatus: {
      draft: "Rascunho",
      open: "Em aberto",
      paid: "Paga",
      void: "Cancelada",
      uncollectible: "Incobrável",
    },
  },
  companyId: {
    label: "ID da empresa",
    description: "Mostre só as faturas desta empresa.",
    placeholder: "Informe o ID da empresa",
  },
  search: {
    label: "Buscar documentos",
    description: "Número da fatura, cliente ou valor",
    placeholder: "Nº, cliente, valor",
  },
  status: {
    label: "Status",
    description:
      "Filtre pelo status da fatura ou veja as faturas vencidas com saldo em aberto.",
    placeholder: "Todos os status",
  },
  partnerId: {
    label: "Contato do cliente",
    description: "Mostrar apenas os documentos deste cliente.",
  },
  customerId: {
    label: "ID do cliente",
    description: "Filtre por cliente.",
    placeholder: "Informe o ID do cliente",
  },
  page: {
    label: "Página",
    description: "Número da página",
  },
  pageSize: {
    label: "Tamanho da página",
    description: "Resultados por página",
  },
  widget: {
    creditNote: "Nota de crédito",
    creditable: "Selecione uma fatura para creditar",
    noCreditable: "Nenhuma fatura tem saldo disponível para crédito.",
    filters: "Filtros",
    partlyPaid: "Parcialmente paga",
    pageCount: "Total de páginas",
    title: "Faturas de clientes",
    newInvoice: "Nova fatura",
    loading: "Carregando faturas...",
    noInvoices: "Ainda não há faturas.",
    noInvoicesHint: "Crie sua primeira fatura.",
    overdue: "Em atraso",
    due: "Vencimento",
    lines: "itens",
    line: "item",
    view: "Ver",
    back: "Voltar",
    empty: {
      title: "Ainda não há faturas.",
      hint: "Crie sua primeira fatura.",
      cta: "Nova fatura",
    },
    status: {
      draft: "Rascunho",
      open: "Em aberto",
      paid: "Paga",
      void: "Cancelada",
      uncollectible: "Incobrável",
    },
  },
};
