import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    pos: "PDV",
    order: "Pedido",
    refund: "Reembolso",
  },
  enums: {
    paymentMethod: {
      cash: "Dinheiro",
      card: "Cartão",
      transfer: "Transferência",
      other: "Outro",
    },
  },
  get: {
    title: "Reembolsos da venda",
    titleShort: "Reembolsos",
    description:
      "O que foi vendido, o que voltou e o que ainda pode ser reembolsado.",
    orderId: {
      label: "Venda",
      description: "A venda concluída",
    },
    response: {
      orderId: "Venda",
      orderNumber: "Número da venda",
      status: "Status",
      currency: "Moeda",
      total: "Total da venda",
      refundedTotal: "Reembolsado",
      refundableTotal: "Ainda reembolsável",
      journalPosted: "Lançado na contabilidade",
      lines: "Itens",
      orderItemId: "Item da venda",
      description: "Item",
      quantity: "Vendido",
      refundedQuantity: "Reembolsado",
      refundableQuantity: "Pode reembolsar",
      unitPrice: "Preço unitário",
      lineTotal: "Total do item",
      taxRate: "Alíquota de IVA",
      refunds: "Reembolsos",
      refundId: "Reembolso",
      refundNumber: "Número do reembolso",
      method: "Reembolsado via",
      reason: "Motivo",
      createdAt: "Data",
      cashSession: "Gaveta do caixa",
      sessionId: "Sessão",
      terminalName: "Caixa",
      available: "Dinheiro na gaveta",
    },
    widget: {
      back: "Voltar",
      startRefund: "Reembolsar itens",
      fullyRefunded: "Tudo desta venda já foi reembolsado.",
      notCompleted: "Somente vendas concluídas podem ser reembolsadas.",
      history: "Histórico de reembolsos",
      noRefunds: "Nenhum reembolso nesta venda ainda.",
      loading: "Carregando venda",
    },
    success: {
      title: "Reembolsos carregados",
      description: "Venda e histórico de reembolsos atualizados.",
    },
  },
  post: {
    title: "Reembolsar venda",
    titleShort: "Reembolsar",
    description:
      "Devolva o valor de uma venda concluída, total ou item por item. O estoque volta para a prateleira e a contabilidade acompanha.",
    orderId: {
      label: "Venda",
      description: "A venda concluída a reembolsar",
    },
    lines: {
      label: "Itens para reembolsar",
      description:
        "Linha e quantidade por item. Deixe em branco para reembolsar tudo o que resta.",
    },
    method: {
      label: "Reembolsar via",
      description:
        "Como o dinheiro volta. Pagamentos em dinheiro saem de uma gaveta de caixa aberta.",
      placeholder: "Escolha como reembolsar",
    },
    sessionId: {
      label: "Gaveta do caixa",
      description:
        "Sessão aberta que faz o pagamento em dinheiro. Por padrão, usa sua sessão aberta em um caixa na moeda da venda.",
    },
    reason: {
      label: "Motivo",
      description:
        "Por que o dinheiro está sendo devolvido. Fica registrado no reembolso.",
      placeholder: "Por exemplo, item com defeito devolvido",
    },
    response: {
      refundId: "Reembolso",
      refundNumber: "Número do reembolso",
      orderId: "Venda",
      sessionId: "Sessão",
      method: "Reembolsado via",
      currency: "Moeda",
      subtotal: "Líquido",
      taxAmount: "IVA",
      total: "Reembolsado agora",
      refundedTotal: "Total reembolsado",
      fullyRefunded: "Totalmente reembolsado",
      journalEntryId: "Lançamento contábil",
      stockReturned: "Produtos de volta ao estoque",
    },
    widget: {
      back: "Voltar à venda",
      items: "O que volta",
      selectAll: "Reembolsar tudo",
      clear: "Limpar",
      decrease: "Menos um {{item}}",
      returnOne: "Receber de volta",
      returnSelected: "Selecionado",
      returnOneName: "Receber {{item}} de volta",
      increase: "Mais um {{item}}",
      all: "Todos",
      sold: "Vendido: {{quantity}}",
      alreadyRefunded: "{{quantity}} já reembolsado(s)",
      nothingLeft: "Totalmente reembolsado",
      summary: "Reembolso",
      net: "Líquido",
      vat: "IVA",
      total: "Total do reembolso",
      cashFrom: "Pago da gaveta em {{terminal}}",
      drawerAvailable: "Na gaveta: {{amount}}",
      noCashSession:
        "Abra uma sessão em um caixa em {{currency}} para reembolsar em dinheiro.",
      drawerShort: "A gaveta tem menos dinheiro do que este reembolso.",
      confirmTitle: "Reembolsar {{amount}}?",
      confirmDescription:
        "O valor volta via {{method}}. Estoque e contabilidade são atualizados. O reembolso não pode ser desfeito.",
      cashPayout: "Devolva {{amount}} em dinheiro. A devolução foi registrada.",
      moreRefundable:
        "Você ainda pode receber outros itens desta venda de volta.",
      checkCash: "Conferir dinheiro no caixa",
      refundAmount: "Devolver {{amount}}",
      confirm: "Reembolsar",
      cancel: "Cancelar",
      pickItems: "Escolha pelo menos um item.",
      reasonMissing: "Informe um motivo.",
      loading: "Carregando venda",
      viewRefunds: "Ver reembolsos",
      newSale: "Voltar à venda",
    },
    success: {
      title: "Reembolso concluído",
      description:
        "A devolução foi registrada. Devolva o dinheiro pelo meio de pagamento escolhido.",
    },
  },
  messages: {
    notCompleted: "Somente vendas concluídas podem ser reembolsadas.",
    invalidLine: "Escolha itens desta venda com quantidade acima de zero.",
    nothingLeft: "Não resta nada para reembolsar nesta venda.",
    overRefund:
      "Esse valor passa do vendido descontados os reembolsos anteriores.",
    rounding:
      "Este reembolso é pequeno demais para pagar. Adicione mais itens.",
    cashSessionRequired:
      "Reembolsos em dinheiro exigem uma sessão aberta em um caixa na moeda da venda.",
    sessionInvalid: "Escolha uma sessão aberta desta empresa.",
    cashCurrencyMismatch: "Este caixa opera em outra moeda que não a da venda.",
    drawerShort: "A gaveta tem menos dinheiro do que este reembolso.",
    postingUnavailable:
      "Não foi possível lançar o reembolso na contabilidade. Confira se há um período contábil aberto.",
    stockUnavailable:
      "Não foi possível devolver o estoque. Confira se o depósito está ativo.",
  },
  errors: {
    validation: {
      title: "Confira o reembolso",
      description: "Escolha os itens, a forma de reembolso e um motivo.",
    },
    unauthorized: {
      title: "É preciso entrar",
      description: "Entre para reembolsar vendas.",
    },
    forbidden: {
      title: "Sem acesso",
      description: "Você não pode reembolsar vendas desta empresa.",
    },
    notFound: {
      title: "Venda não encontrada",
      description: "Esta venda não existe ou pertence a outra empresa.",
    },
    conflict: {
      title: "Reembolso não permitido",
      description: "A venda ou a gaveta do caixa não permite este reembolso.",
    },
    server: {
      title: "Falha no reembolso",
      description: "Nada foi reembolsado. Tente de novo.",
    },
    unknown: {
      title: "Falha no reembolso",
      description: "Nada foi reembolsado. Tente de novo.",
    },
    network: {
      title: "Sem conexão",
      description: "Verifique sua conexão e tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Conclua ou descarte suas alterações primeiro.",
    },
  },
};
