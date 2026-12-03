import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    pos: "PDV",
    order: "Pedido",
    removePayment: "Remover pagamento",
  },
  enums: {
    paymentMethod: {
      cash: "Dinheiro",
      card: "Cartão",
      transfer: "Transferência",
      other: "Outro",
    },
  },
  post: {
    title: "Remover pagamento",
    titleShort: "Remover pagamento",
    description:
      "Remova um pagamento registrado por engano em uma venda em aberto.",
    orderId: {
      label: "Venda",
      description: "Venda em aberto à qual o pagamento está vinculado",
    },
    paymentId: {
      label: "Pagamento",
      description: "Pagamento que você quer remover da venda",
    },
    response: {
      orderId: "Venda",
      paymentId: "Pagamento removido",
      sessionId: "Sessão",
      currency: "Moeda",
      totalPaid: "Já pago",
      outstanding: "Saldo a pagar",
      remainingPayments: "Pagamentos restantes",
    },
    widget: {
      back: "Voltar à venda",
      pickPayment: "Escolha o pagamento que quer remover",
      noPayments: "Esta venda não tem pagamentos para remover.",
      notOpen: "Só é possível remover pagamentos de vendas em aberto.",
      loading: "Carregando venda",
      change: "Troco de {{amount}}",
      selected: "Selecionado",
      amount: "Valor",
      confirmTitle: "Remover este pagamento?",
      confirmDescription:
        "A venda fica em aberto. Depois, registre o pagamento correto.",
      confirm: "Remover pagamento",
      cancel: "Cancelar",
      stillDue: "Saldo a pagar",
      paidSoFar: "Já pago",
      nothingPaid: "Não há mais pagamentos registrados nesta venda.",
    },
    success: {
      title: "Pagamento removido",
      description: "A venda está em aberto para receber um novo pagamento.",
    },
  },
  errors: {
    validation: {
      title: "Confira o pagamento",
      description: "Escolha um pagamento vinculado a esta venda.",
    },
    unauthorized: {
      title: "Entre na sua conta",
      description: "Entre para alterar vendas.",
    },
    forbidden: {
      title: "Sem acesso",
      description: "Você não tem permissão para alterar vendas desta empresa.",
    },
    notFound: {
      title: "Pagamento não encontrado",
      description: "Este pagamento já saiu da venda.",
    },
    conflict: {
      title: "A venda não está em aberto",
      description:
        "Só é possível remover pagamentos enquanto a venda e a sessão estiverem abertas.",
    },
    server: {
      title: "Pagamento não removido",
      description: "Algo deu errado. Tente de novo.",
    },
    unknown: {
      title: "Pagamento não removido",
      description: "Algo deu errado. Tente de novo.",
    },
    network: {
      title: "Sem conexão",
      description: "Verifique a conexão e tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Conclua ou descarte suas alterações primeiro.",
    },
  },
};
