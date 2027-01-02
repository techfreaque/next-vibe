import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "pagamento", bill: "Conta a pagar", ap: "Contas a pagar" },
  post: {
    title: "Registrar pagamento",
    titleShort: "Registrar pagamento",
    description:
      "Pague uma fatura de fornecedor aprovada no todo ou em parte. Dê baixa numa pequena diferença ou mantenha o excesso como adiantamento.",
    billId: {
      label: "Conta a pagar",
      description: "Conta que você quer marcar como paga",
    },
    errors: {
      requestKeyConflict: "Esta chave já pertence a outra solicitação.",
      missingRate:
        "Sem taxa de câmbio de {{from}} para {{to}} em {{date}}. Adicione-a nas taxas de câmbio ou informe a taxa no pagamento.",
      fxIncomplete:
        "Para um pagamento em outra moeda, informe a moeda e o valor pago. A taxa é opcional.",
      amountMismatch:
        "O valor não corresponde ao pagamento com esta taxa. Ele liquida {{amount}} {{currency}}.",
      bankCurrency:
        "Esta conta bancária é em {{bankCurrency}}, não em {{paymentCurrency}}. Escolha a conta ou a moeda certa.",
      amountPrecision:
        "Informe um valor positivo com no máximo quatro casas decimais.",
      changedMeanwhile:
        "O valor em aberto desta fatura acabou de mudar. Recarregue o lote e confira.",
      alreadySettled: "Esta fatura não tem mais valor em aberto.",
      overpayment: "O pagamento excede o valor em aberto da fatura.",
      writeOffIncomplete: "Escolha uma conta de baixa e informe o motivo.",
      writeOffWithAdvance:
        "Um pagamento pode baixar uma diferença ou manter um excesso, não os dois.",
      writeOffNothingLeft:
        "Não há nada para baixar: o pagamento cobre o valor em aberto.",
      writeOffLimit:
        "A diferença passa de 5% do total do documento. Registre um pagamento parcial.",
      discountAccount:
        "A conta {{code}} para descontos obtidos está desativada. Ative-a no plano de contas e registe o pagamento de novo.",
      writeOffAccount:
        "Escolha uma conta ativa e lançável desta empresa para a baixa. Contas de banco, caixa, clientes, fornecedores e adiantamentos não são permitidas.",
      advanceAccount:
        "Esta empresa não tem conta ativa de adiantamentos a fornecedores. Crie uma com o tipo Adiantamentos a fornecedores.",
      approvalPosting:
        "Registre o lançamento de aprovação desta conta antes de pagar.",
      paymentAccount:
        "Escolha uma conta bancária ou de caixa ativa desta empresa, ou a conta de aportes do dono.",
      paymentPosting:
        "Confira a data do pagamento, a moeda da empresa e as contas do lançamento.",
      validation: {
        title: "Erro de validação",
        description: "Dados inválidos",
      },
      unauthorized: {
        title: "Entre na sua conta",
        description: "Entre na sua conta para registrar pagamentos",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso restrito a contadores e administradores",
      },
      conflict: {
        title: "Não é possível registrar o pagamento",
        description:
          "Só faturas aprovadas com valor em aberto podem ser pagas.",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível registrar o pagamento",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: { title: "Erro de rede", description: "Confira sua conexão" },
      notFound: {
        title: "Conta a pagar não encontrada",
        description: "Esta conta a pagar não existe",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações que ainda não salvou",
      },
    },
    success: {
      title: "Conta paga",
      description: "Não há mais nada a pagar nesta fatura.",
    },
    response: {
      amountPaid: "Pago até agora",
      openAmount: "Em aberto",
      discount: "Desconto obtido",
      discountMissed: "Desconto não obtido",
      discountUntil: "Desconto até",
      writtenOff: "Baixado",
      advance: "Adiantamento ao fornecedor",
      status: "Status",
      paidAt: "Pago em",
    },
    widget: {
      openBill: "Abrir esta fatura",
      pickAccount: "Escolha uma conta",
      special: "Pagou outro valor ou em outra moeda?",
      reviewPayment: "Registrar pagamento",
      bookingSummary:
        "Será registrado um pagamento de {{amount}} para {{bill}}.",
      fxSection: "Outra moeda",
      fxHint: "Só se você pagou em uma moeda diferente da fatura.",
      convertedAmount: "Liquida {{amount}} da fatura",
      rateHint: "1 {{from}} = {{rate}} {{to}}",
      rateMissing: "Nenhuma taxa salva para este dia. Informe a taxa.",
      discountTaken: "Desconto de {{amount}} deduzido.",
      discountOffer: "Pagar {{amount}} até {{date}}",
      partialRecorded: "Pagamento parcial registrado. Ainda faltam {{amount}}.",
      openAmount: "{{amount}} em aberto",
      difference: "Diferença",
      back: "Voltar",
      details: "Detalhes do pagamento",
      loadingBill: "Carregando conta…",
      retry: "Tentar de novo",
      submit: "Registrar pagamento",
      paid: "Pagamento registrado: {{amount}} para {{supplier}}.",
      paymentRecorded: "Pagamento registrado",
    },
  },
  enums: {
    billStatus: {
      DRAFT: "Rascunho",
      RECEIVED: "Recebida",
      APPROVED: "Aprovada",
      PAID: "Paga",
      DISPUTED: "Em contestação",
      VOIDED: "Anulada",
    },
  },
  accountNodeId: {
    label: "Pago de",
    description:
      "Uma conta bancária ou de caixa da empresa, ou o dinheiro particular do dono se ele pagou do próprio bolso. Deixe em branco para usar a conta padrão de pagamento.",
  },
  paidAt: {
    label: "Data do pagamento",
    description: "Data em que o pagamento foi feito",
    placeholder: "2024-01-31",
  },
  amount: {
    label: "Valor pago",
    description: "Deixe vazio para pagar todo o valor em aberto.",
    placeholder: "0,00",
  },
  writeOffAccountId: {
    label: "Conta de baixa da diferença",
    description:
      "Conta que recebe a diferença, por exemplo tarifas bancárias ou um desconto financeiro concedido. Deixe vazio para manter o restante em aberto.",
  },
  reference: {
    label: "Descrição da transferência",
    description:
      "O texto da transferência. Ele fica no lançamento para você achar o pagamento depois.",
    placeholder: "Opcional",
  },
  writeOffReason: {
    label: "Motivo da baixa",
    description:
      "Aparece no lançamento, por exemplo tarifa bancária ou desconto de 2% por pagamento antecipado.",
    placeholder: "Tarifa bancária",
  },
  overpaymentAsAdvance: {
    label: "Manter o excesso como adiantamento ao fornecedor",
    description:
      "Lança o valor acima do saldo como adiantamento para abater na próxima fatura deste fornecedor.",
  },
  paymentCurrency: {
    label: "Moeda do pagamento",
    description:
      "Moeda em que você pagou, se for diferente da fatura. Deixe vazio para a moeda da fatura.",
    placeholder: "EUR",
  },
  paymentAmount: {
    label: "Valor na moeda do pagamento",
    description: "Valor debitado da sua conta na moeda do pagamento.",
    placeholder: "0.00",
  },
  exchangeRate: {
    label: "Taxa de câmbio",
    description:
      "Valor de 1 unidade da moeda do pagamento na moeda da fatura. Deixe vazio para usar a taxa salva da data do pagamento.",
    placeholder: "1,10",
  },
  requestKey: {
    label: "Chave da solicitação",
    description:
      "Envie a mesma chave para repetir sem lançar duas vezes. Use uma chave nova para a próxima.",
  },
};
