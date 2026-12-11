import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pagamento",
    bill: "fatura de fornecedor",
  },
  billId: {
    label: "Fatura",
    description: "Fatura a liquidar com o adiantamento ao fornecedor",
  },
  amount: {
    label: "Valor a aplicar",
    description:
      "Deixe em branco para aplicar o máximo que a fatura e o adiantamento permitem.",
    placeholder: "0,00",
  },
  appliedAt: {
    label: "Data",
    description: "Data contábil da liquidação",
  },
  response: {
    currency: "Moeda",
    openAmount: "Em aberto",
    availableAdvance: "Adiantamento restante com o fornecedor",
    hasSupplier: "Fornecedor vinculado",
    appliedAmount: "Aplicado",
  },
  get: {
    title: "Adiantamento a fornecedor",
    titleShort: "Adiantamento",
    description:
      "Valor em aberto desta fatura e o adiantamento que o fornecedor ainda tem a seu favor.",
    success: {
      title: "Adiantamento carregado",
      description: "Adiantamento a fornecedor carregado",
    },
  },
  post: {
    title: "Aplicar adiantamento a fornecedor",
    titleShort: "Aplicar adiantamento",
    description:
      "Liquide esta fatura com dinheiro pago ao fornecedor antecipadamente ou a mais numa fatura anterior.",
    success: {
      title: "Adiantamento aplicado",
      description: "A fatura foi liquidada com o adiantamento ao fornecedor",
    },
  },
  errors: {
    requestKeyConflict: "Esta chave já pertence a outra solicitação.",
    validation: {
      title: "Verifique os dados",
      description: "Alguns campos são inválidos",
    },
    network: {
      title: "Erro de rede",
      description: "Verifique sua conexão",
    },
    unauthorized: {
      title: "Sem sessão",
      description: "Entre para gerenciar faturas",
    },
    forbidden: {
      title: "Acesso negado",
      description: "É preciso o papel de contador para liquidar faturas",
    },
    notFound: {
      title: "Fatura não encontrada",
      description: "Esta fatura não existe",
    },
    server: {
      title: "Erro do servidor",
      description: "Não foi possível aplicar o adiantamento",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Há alterações não salvas",
    },
    conflict: {
      title: "Fatura não pode ser liquidada",
      description:
        "Só faturas aprovadas com valor em aberto aceitam adiantamento",
    },
    amountPrecision:
      "Informe um valor positivo com no máximo duas casas decimais.",
    notOpen: "Só faturas aprovadas com valor em aberto aceitam adiantamento.",
    noSupplier: "Esta fatura não indica fornecedor. Adicione-o primeiro.",
    noAdvance: "Este fornecedor não tem adiantamento seu nesta moeda.",
    moreThanOpen: "O valor excede o que está em aberto na fatura.",
    moreThanAdvance:
      "O valor excede o adiantamento que o fornecedor ainda tem.",
    advanceAccount:
      "A empresa não tem conta ativa de adiantamentos a fornecedores. Adicione uma do tipo Adiantamentos a fornecedores.",
    approvalPosting:
      "A fatura precisa de uma obrigação lançada antes de aplicar um adiantamento.",
    posting: "Verifique a data, o período contábil aberto e as contas.",
  },
  widget: {
    loading: "Carregando fatura…",
    back: "Voltar",
    details: "Aplicar adiantamento",
    submit: "Aplicar adiantamento",
    applied: "{{amount}} aplicado. {{open}} ainda em aberto.",
    settled: "Fatura liquidada com o adiantamento.",
    open: "Em aberto: {{amount}}",
    available: "Adiantamento restante: {{amount}}",
    noAdvanceTitle: "Nenhum adiantamento para aplicar",
    noAdvanceMessage:
      "Se pagar a um fornecedor mais do que a fatura, registre o pagamento com a opção de manter o excedente como adiantamento.",
    apply: "Aplicar adiantamento",
    viewBill: "Ver fatura",
    retry: "Tentar de novo",
  },
  enums: {
    billStatus: {
      DRAFT: "Rascunho",
      RECEIVED: "Recebida",
      APPROVED: "Aprovada",
      PAID: "Paga",
      DISPUTED: "Em disputa",
      VOIDED: "Anulada",
    },
  },
  requestKey: {
    label: "Chave da solicitação",
    description:
      "Envie a mesma chave para repetir sem lançar duas vezes. Use uma chave nova para a próxima.",
  },
};
