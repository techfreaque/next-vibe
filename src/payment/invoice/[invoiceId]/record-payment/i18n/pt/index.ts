import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Faturamento",
  tags: {
    payment: "pagamento",
    invoice: "fatura",
  },
  post: {
    title: "Registrar pagamento",
    titleShort: "Registrar pagamento",
    description:
      "Registre um pagamento manual para uma fatura. Ao quitar o saldo, a fatura fica marcada como paga.",
    form: {
      title: "Registrar pagamento",
      description: "Informe os dados do pagamento desta fatura",
    },
    response: {
      success: "Pagamento registrado",
      message: "Mensagem de status",
    },
    errors: {
      receiptKeyConflict: "Essa chave de recibo já pertence a outro pagamento.",
      paymentPrecision:
        "Informe um valor positivo com até duas casas decimais.",
      paymentStatus:
        "Registre o pagamento de uma fatura em aberto com um valor positivo.",
      overpayment: "O pagamento ultrapassa o saldo da fatura.",
      fullPayment:
        "Para uma fatura sem empresa, informe o valor total em aberto.",
      issuancePosting:
        "Antes de registrar o pagamento, lance uma conta a receber no valor total da fatura.",
      paymentAccount:
        "Escolha uma conta bancária ou de caixa ativa desta empresa.",
      paymentPosting:
        "Confira a data do pagamento, a moeda da empresa e as contas do lançamento.",
      unauthorized: {
        title: "Acesso não autorizado",
        description: "É preciso entrar na conta",
      },
      validation: {
        title: "Erro de validação",
        description: "Dados de pagamento inválidos",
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
        title: "Permissão para registrar pagamentos",
        description:
          "Você precisa de permissão para gerenciar esta fatura e registrar o pagamento.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Fatura não encontrada",
      },
      conflict: {
        title: "Conflito",
        description: "A fatura já foi paga ou cancelada",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações sem salvar",
      },
    },
    success: {
      title: "Sucesso",
      description: "Pagamento manual registrado",
    },
  },
  enums: {
    manualPaymentMethod: {
      cash: "Dinheiro",
      bankTransfer: "Transferência bancária",
      other: "Outro",
    },
  },
  invoiceId: {
    label: "ID da fatura",
    description: "ID da fatura para a qual você quer registrar o pagamento",
    placeholder: "Informe o ID da fatura",
  },
  amount: {
    label: "Valor pago",
    description: "Valor recebido",
    placeholder: "0.00",
  },
  method: {
    label: "Forma de pagamento",
    description: "Como você recebeu o pagamento",
    placeholder: "Selecione a forma de pagamento",
  },
  paidAt: {
    label: "Data do pagamento",
    description: "Data em que você recebeu o pagamento",
    placeholder: "Selecione a data",
  },
  receiptKey: {
    label: "Chave do recibo",
    description:
      "Use a mesma chave para tentar registrar este pagamento de novo. Para outro recibo, use uma chave nova.",
  },
  accountNodeId: {
    label: "Conta de recebimento",
    description:
      "Escolha a conta bancária ou de caixa que recebeu o pagamento.",
    placeholder: "Escolha uma conta",
    automatic: "Usar a conta padrão",
  },
  widget: {
    backToInvoices: "Voltar para faturas",
    retryInvoice: "Tentar de novo",
    loadingInvoice: "Verificando o acesso à fatura…",
    details: "Dados do pagamento",
    back: "Voltar",
    submit: "Registrar pagamento",
    paymentRecorded: "Pagamento registrado.",
    viewInvoice: "Ver fatura",
    amountDue: "{{amount}} em aberto",
    notOpenTitle: "Esta fatura não está em aberto",
    notOpenMessage:
      "Só é possível registrar pagamentos de faturas emitidas e ainda em aberto. Emita a fatura ou abra a fatura correta.",
  },
};
