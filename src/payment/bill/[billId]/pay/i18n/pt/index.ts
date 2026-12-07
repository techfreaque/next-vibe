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
      amountPrecision:
        "Informe um valor positivo com no máximo quatro casas decimais.",
      alreadySettled: "Esta fatura não tem mais valor em aberto.",
      overpayment: "O pagamento excede o valor em aberto da fatura.",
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
        "Esta empresa não tem conta ativa de adiantamentos a fornecedores. Crie uma com o tipo Adiantamentos a fornecedores.",
      approvalPosting:
        "Registre o lançamento de aprovação desta conta antes de pagar.",
      paymentAccount:
        "Escolha uma conta bancária ou de caixa ativa desta empresa.",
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
      description: "Pagamento lançado na contabilidade",
    },
    response: {
      amountPaid: "Pago até agora",
      openAmount: "Em aberto",
      writtenOff: "Baixado",
      advance: "Adiantamento ao fornecedor",
      status: "Status",
      paidAt: "Pago em",
    },
    widget: {
      partialRecorded: "Pagamento parcial registrado. Ainda faltam {{amount}}.",
      openAmount: "{{amount}} em aberto",
      difference: "Diferença",
      back: "Voltar",
      details: "Detalhes do pagamento",
      loadingBill: "Carregando conta…",
      retry: "Tentar de novo",
      submit: "Registrar pagamento",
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
    },
  },
  accountNodeId: {
    label: "Conta bancária ou de caixa",
    description: "Deixe em branco para usar a conta padrão de pagamento.",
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
};
