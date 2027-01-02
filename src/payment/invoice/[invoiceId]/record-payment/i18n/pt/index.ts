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
      missingRate:
        "Sem taxa de câmbio de {{from}} para {{to}} em {{date}}. Adicione-a nas taxas de câmbio ou informe a taxa no pagamento.",
      fxIncomplete:
        "Para um pagamento em outra moeda, informe a moeda e o valor pago. A taxa é opcional.",
      amountMismatch:
        "O valor não corresponde ao pagamento com esta taxa. Ele liquida {{amount}} {{currency}}.",
      bankCurrency:
        "Esta conta bancária é em {{bankCurrency}}, não em {{paymentCurrency}}. Escolha a conta ou a moeda certa.",
      amountRequired: "Informe o valor recebido.",
      writeOffIncomplete: "Escolha uma conta de baixa e informe o motivo.",
      writeOffWithAdvance:
        "Um pagamento pode baixar uma diferença ou manter um excesso, não os dois.",
      writeOffNothingLeft:
        "Não há nada para baixar: o pagamento cobre o valor em aberto.",
      writeOffLimit:
        "A diferença passa de 5% do total do documento. Registre um pagamento parcial.",
      writeOffAccount:
        "Escolha uma conta ativa e lançável desta empresa para a baixa. Contas de banco, caixa, clientes, fornecedores e adiantamentos não são permitidas.",
      advanceAccount:
        "Esta empresa não tem conta ativa de adiantamentos de clientes. Crie uma com o tipo Adiantamentos de clientes.",
      ledgerRequired:
        "Baixas e adiantamentos exigem uma fatura ligada à contabilidade de uma empresa.",
      advanceCustomer:
        "Esta fatura não indica cliente, então o excesso não pode ser mantido. Vincule um contato primeiro.",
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
  },
  widget: {
    paymentDetails: "Forma, data e conta do pagamento",
    remainingAfterPayment:
      "Após este pagamento, ainda faltam pagar {{amount}}.",
    defaultAccount: "O pagamento será registado em {{name}} por predefinição.",
    fxSection: "Outra moeda",
    fxHint: "Só se o dinheiro entrou em uma moeda diferente da fatura.",
    convertedAmount: "Liquida {{amount}} da fatura",
    rateHint: "1 {{from}} = {{rate}} {{to}}",
    rateMissing: "Nenhuma taxa salva para este dia. Informe a taxa.",
    difference: "Diferença",
    backToInvoices: "Voltar para faturas",
    retryInvoice: "Tentar de novo",
    loadingInvoice: "Verificando o acesso à fatura…",
    details: "Dados do pagamento",
    back: "Voltar",
    submit: "Registrar pagamento",
    received: "Recebimento registrado: {{amount}} de {{customer}}.",
    paymentRecorded: "O recebimento está registrado.",
    viewInvoice: "Ver fatura",
    useFullAmount: "Usar o valor integral {{amount}}",
    amountDue: "{{amount}} em aberto",
    notOpenTitle: "Esta fatura não está em aberto",
    notOpenMessage:
      "Só é possível registrar pagamentos de faturas emitidas e ainda em aberto. Emita a fatura ou abra a fatura correta.",
  },
  writeOffAccountId: {
    label: "Conta de baixa da diferença",
    description:
      "Conta que recebe a diferença, por exemplo tarifas bancárias ou um desconto financeiro concedido. Deixe vazio para manter o restante em aberto.",
  },
  writeOffReason: {
    label: "Motivo da baixa",
    description:
      "Aparece no lançamento, por exemplo tarifa bancária ou desconto de 2% por pagamento antecipado.",
    placeholder: "Tarifa bancária",
  },
  overpaymentAsAdvance: {
    label: "Manter o excesso como adiantamento do cliente",
    description:
      "Lança o valor acima do saldo como adiantamento para abater na próxima fatura deste cliente.",
  },
  paymentCurrency: {
    label: "Moeda do pagamento",
    description:
      "Moeda em que o dinheiro entrou, se for diferente da fatura. Deixe vazio para a moeda da fatura.",
    placeholder: "EUR",
  },
  paymentAmount: {
    label: "Valor na moeda do pagamento",
    description: "Valor creditado na sua conta na moeda do pagamento.",
    placeholder: "0.00",
  },
  exchangeRate: {
    label: "Taxa de câmbio",
    description:
      "Valor de 1 unidade da moeda do pagamento na moeda da fatura. Deixe vazio para usar a taxa salva da data do pagamento.",
    placeholder: "1,10",
  },
};
