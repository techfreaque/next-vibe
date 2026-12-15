import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "pagamento", invoice: "fatura" },
  invoiceId: {
    label: "Fatura",
    description: "Fatura a quitar com o adiantamento do cliente",
  },
  amount: {
    label: "Valor a abater",
    description:
      "Deixe vazio para abater o máximo que a fatura e o adiantamento permitem.",
    placeholder: "0,00",
  },
  appliedAt: {
    label: "Data",
    description: "Data de lançamento da compensação",
  },
  response: {
    currency: "Moeda",
    openAmount: "Em aberto",
    availableAdvance: "Adiantamento restante do cliente",
    hasCustomer: "Cliente vinculado",
    appliedAmount: "Abatido",
  },
  get: {
    title: "Adiantamento do cliente",
    titleShort: "Adiantamento",
    description:
      "Valor em aberto desta fatura e o adiantamento que o cliente ainda tem para abater.",
    success: {
      title: "Adiantamento carregado",
      description: "Adiantamento do cliente carregado",
    },
  },
  post: {
    title: "Abater adiantamento do cliente",
    titleShort: "Abater adiantamento",
    description:
      "Quite esta fatura com dinheiro que o cliente pagou antecipadamente ou a mais numa fatura anterior.",
    success: {
      title: "Adiantamento abatido",
      description: "A fatura foi quitada com o adiantamento do cliente",
    },
  },
  errors: {
    requestKeyConflict: "Esta chave já pertence a outra solicitação.",
    validation: {
      title: "Verifique os dados",
      description: "Alguns campos são inválidos",
    },
    network: { title: "Erro de rede", description: "Verifique sua conexão" },
    unauthorized: {
      title: "Sessão não iniciada",
      description: "Entre para gerenciar faturas",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Você precisa de permissão para gerenciar esta fatura",
    },
    notFound: {
      title: "Fatura não encontrada",
      description: "Esta fatura não existe",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível abater o adiantamento",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações não salvas",
    },
    conflict: {
      title: "Fatura não pode ser quitada",
      description:
        "Só faturas abertas com valor em aberto aceitam adiantamento",
    },
    amountPrecision:
      "Informe um valor positivo com no máximo duas casas decimais.",
    ledgerRequired:
      "Adiantamentos exigem uma fatura ligada à contabilidade de uma empresa.",
    notOpen: "Só faturas abertas com valor em aberto aceitam adiantamento.",
    noCustomer: "Esta fatura não indica cliente. Vincule um contato primeiro.",
    noAdvance: "Este cliente não tem mais adiantamento nesta moeda.",
    moreThanOpen: "O valor excede o valor em aberto da fatura.",
    moreThanAdvance: "O valor excede o adiantamento restante do cliente.",
    advanceAccount:
      "Esta empresa não tem conta ativa de adiantamentos de clientes. Crie uma com o tipo Adiantamentos de clientes.",
    issuancePosting:
      "A fatura precisa de um valor a receber lançado antes de abater um adiantamento.",
    posting: "Verifique a data, o período contábil aberto e as contas.",
  },
  widget: {
    loading: "Carregando fatura…",
    back: "Voltar",
    details: "Abater adiantamento",
    submit: "Abater adiantamento",
    applied: "{{amount}} abatido. Ainda faltam {{open}}.",
    settled: "Fatura quitada com o adiantamento.",
    open: "Em aberto: {{amount}}",
    available: "Adiantamento restante: {{amount}}",
    noAdvanceTitle: "Nenhum adiantamento para abater",
    noAdvanceMessage:
      "Quando um cliente pagar mais que a fatura, registre o pagamento com a opção de manter o excesso como adiantamento do cliente.",
    apply: "Abater adiantamento",
    viewInvoice: "Ver fatura",
    retry: "Tentar novamente",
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
  requestKey: {
    label: "Chave da solicitação",
    description:
      "Envie a mesma chave para repetir sem lançar duas vezes. Use uma chave nova para a próxima.",
  },
};
