import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "pagamento", invoice: "fatura" },
  title: "Acertar o crédito do cliente",
  description:
    "Devolva ao cliente o que ele pagou a mais em uma fatura, por exemplo depois de uma nota de crédito, ou guarde para a próxima fatura.",
  invoiceId: {
    label: "Fatura",
    description: "A fatura paga em que o cliente tem crédito",
  },
  use: {
    label: "O que fazer com o dinheiro?",
    description: "Devolver ou guardar para a próxima fatura do cliente",
  },
  enums: {
    use: {
      payBack: "Devolver o dinheiro",
      nextInvoice: "Guardar para a próxima fatura",
    },
  },
  amount: {
    label: "Valor",
    description: "Deixe vazio para acertar todo o crédito",
  },
  date: {
    label: "Devolvido em",
    description: "O dia em que o dinheiro sai da sua conta",
  },
  accountNodeId: {
    label: "Da conta",
    description: "Deixe vazio para usar sua conta bancária principal",
  },
  response: {
    settledAmount: "Valor acertado",
    remainingCredit: "Crédito restante",
    currency: "Moeda",
  },
  success: {
    title: "Crédito acertado",
    description: "O crédito do cliente está acertado nos livros.",
  },
  widget: {
    owed: "O cliente pagou {{amount}} a mais.",
    back: "Voltar para a fatura",
    payBack: "Registrar a devolução",
    keep: "Guardar o crédito",
    paidBack:
      "{{amount}} registrados como devolvidos. Se ainda não fez isso, envie o dinheiro pelo seu banco.",
    kept: "{{amount}} guardados. Você pode descontar da próxima fatura em aberto do cliente.",
  },
  problems: {
    amount: "Digite um valor entre um centavo e o crédito do cliente.",
    date: "A data da devolução não pode estar no futuro.",
    bankAccount: "Escolha uma conta de banco ou caixa ativa desta empresa.",
    advanceAccount:
      "Esta empresa não tem conta de adiantamentos recebidos. Crie uma no plano de contas ou devolva o dinheiro.",
    noCustomer:
      "Esta fatura não tem cliente, então o crédito não pode esperar a próxima. Devolva o dinheiro.",
    missingRate:
      "Falta a taxa de câmbio desse dia. Adicione em taxas de câmbio.",
    posting:
      "Verifique a data, o período contábil aberto e as contas da fatura.",
  },
  errors: {
    validation: {
      title: "Verifique os dados",
      description: "Alguns campos não são válidos",
    },
    network: { title: "Erro de rede", description: "Verifique sua conexão" },
    unauthorized: {
      title: "Você não entrou",
      description: "Entre para gerenciar faturas",
    },
    forbidden: {
      title: "Sem acesso",
      description: "Você precisa de permissão para gerenciar esta fatura",
    },
    notFound: {
      title: "Fatura não encontrada",
      description: "Esta fatura não existe",
    },
    server: {
      title: "Erro do servidor",
      description: "Não foi possível acertar o crédito",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Algo inesperado aconteceu",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você ainda não salvou suas alterações",
    },
    conflict: {
      title: "O cliente não tem crédito nesta fatura",
      description: "Só dá para acertar o que foi pago além da fatura",
    },
  },
};
