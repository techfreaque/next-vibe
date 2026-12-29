import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    pos: "PDV",
    register: "Caixa",
  },
  enums: {
    sessionStatus: {
      open: "Aberto",
      closed: "Fechado",
    },
  },
  get: {
    title: "Caixa",
    titleShort: "Caixa",
    description:
      "Registre vendas no caixa aberto. Leia o código de barras ou toque nos produtos, receba o pagamento e entregue o comprovante.",
    sessionId: {
      label: "Sessão de caixa",
      description: "Sessão de caixa aberta para registrar vendas",
    },
    response: {
      status: "Status do caixa",
      terminalName: "Caixa",
      companyName: "Empresa",
      currency: "Moeda",
      openedAt: "Abertura",
      openingFloat: "Fundo de caixa inicial",
      salesCount: "Vendas",
      salesTotal: "Total recebido",
      openOrders: "Vendas em espera",
      orderNumber: "Venda",
      itemCount: "Itens",
      total: "Total",
      createdAt: "Início",
    },
    errors: {
      validation: {
        title: "Sessão de caixa inválida",
        description: "Abra um caixa pelo painel do PDV.",
      },
      unauthorized: {
        title: "Entre na sua conta",
        description: "Entre para usar o caixa.",
      },
      forbidden: {
        title: "Sem acesso a este caixa",
        description:
          "Você não faz parte da empresa responsável por este caixa.",
      },
      conflict: {
        title: "Caixa alterado",
        description:
          "Alguém alterou este caixa em outro lugar. Recarregue e tente novamente.",
      },
      server: {
        title: "Não foi possível carregar o caixa",
        description:
          "Algo deu errado do nosso lado. Tente de novo em instantes.",
      },
      unknown: {
        title: "Não foi possível carregar o caixa",
        description: "Ocorreu um erro inesperado. Tente novamente.",
      },
      network: {
        title: "Sem conexão",
        description: "Confira sua conexão e tente novamente.",
      },
      notFound: {
        title: "Sessão de caixa não encontrada",
        description: "Esta sessão não existe mais.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Conclua ou descarte a venda atual primeiro.",
      },
    },
    success: {
      title: "Caixa pronto",
      description: "O caixa está pronto para registrar vendas.",
    },
  },
  widget: {
    back: "Voltar",
    subtitle: "{{company}} · aberto desde {{time}}",
    takings: "Total do turno: {{total}} · Vendas: {{count}}",
    sales: "Vendas",
    closeTill: "Contar dinheiro",
    search: {
      label: "Buscar produtos",
      placeholder: "Leia um código de barras ou busque um produto",
      hint: "para buscar. Enter adiciona o item",
      clear: "Limpar busca",
    },
    products: {
      title: "Produtos",
      none: "Nenhum resultado para “{{query}}”.",
      emptyCatalog: "Nenhum produto ativo tem preço em {{currency}}.",
      addProducts: "Adicionar produtos",
      inCart: "Na venda: {{count}}",
      loading: "Carregando produtos",
    },
    custom: {
      tile: "Item avulso",
      tileHint: "Qualquer valor",
      title: "Item avulso",
      description: "Descrição",
      descriptionPlaceholder: "Embalagem para presente",
      price: "Preço",
      vat: "IVA (%)",
      add: "Adicionar à venda",
      cancel: "Cancelar",
    },
    cart: {
      title: "Venda {{number}}",
      newTitle: "Nova venda",
      empty:
        "Leia o código de barras ou toque em um produto para iniciar a venda.",
      items: "Itens: {{count}}",
      increase: "Adicionar uma unidade de {{name}}",
      decrease: "Tirar uma unidade de {{name}}",
      remove: "Remover {{name}}",
      each: "{{price}} por unidade",
      locked: "Pagamento recebido. Os itens estão bloqueados para edição.",
      subtotal: "Valor líquido",
      vat: "IVA",
      total: "Total",
      paid: "Pago",
      due: "A pagar",
      change: "Troco",
      removePayment: "Remover pagamento via {{method}}",
      parked: "Vendas em espera",
      park: "Colocar venda em espera",
      resume: "Retomar {{number}}",
    },
    tender: {
      title: "Pagamento",
      cash: "Dinheiro",
      card: "Cartão",
      transfer: "Transferência",
      other: "Outro",
      amount: "Valor recebido",
      reference: "Referência (opcional)",
      referencePlaceholder: "Comprovante do cartão ou ID da transferência",
      take: "Receber {{amount}}",
      takeShort: "Receber pagamento",
      changeHint: "Troco a entregar: {{amount}}",
      complete: "Concluir venda",
      retryComplete: "Concluir venda",
      pay: "Receber {{amount}} em dinheiro",
      cashNotes: "Receber um destes valores em dinheiro",
      invalidAmount:
        "Digite um valor maior que zero com até duas casas decimais.",
      shortcut: "Ctrl+Enter",
    },
    void: {
      action: "Cancelar venda",
      title: "Cancelar esta venda?",
      message:
        "O carrinho fica vazio. A venda continua no histórico como cancelada.",
      confirm: "Cancelar venda",
      cancel: "Manter venda",
      blocked:
        "Pagamento recebido. Remova o pagamento antes de cancelar a venda.",
    },
    receipt: {
      title: "Venda concluída",
      number: "Comprovante {{number}}",
      giveChange: "Entregar troco",
      newSale: "Nova venda",
      refund: "Reembolsar",
      open: "Abrir comprovante",
      paidWith: "Pagamento via {{method}}",
    },
    closed: {
      title: "Este caixa está fechado",
      message: "Abra uma nova sessão no painel do PDV para voltar a vender.",
      backToPos: "Voltar ao PDV",
      sales: "Ver vendas desta sessão",
    },
    error: {
      title: "A operação falhou",
      dismiss: "Dispensar",
    },
  },
};
