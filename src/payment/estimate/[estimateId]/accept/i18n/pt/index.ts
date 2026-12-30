import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Orçamentos",
  tags: { payment: "pagamento", estimate: "orçamento" },
  post: {
    title: "Aceitar orçamento",
    titleShort: "Aceitar orçamento",
    description: "Marca o orçamento como aceito pelo cliente",
    form: {
      title: "Aceitar orçamento",
      description: "Marca o orçamento como aceito pelo cliente",
    },
    response: {
      success: "Sucesso",
      message: "Mensagem de status",
      orderId: "ID do pedido",
      orderNumber: "Pedido de venda",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros inválidos",
      },
      server: {
        title: "Erro no servidor",
        description: "Erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      forbidden: { title: "Acesso negado", description: "Acesso negado" },
      notFound: {
        title: "Não encontrado",
        description: "Orçamento não encontrado",
      },
      partner:
        "O contato do cliente está arquivado ou pertence a outra empresa, ou um produto não está no catálogo desta empresa. Corrija o orçamento primeiro.",
      conflict: {
        title: "Conflito",
        description: "Não é possível executar esta ação no status atual",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas",
      },
    },
    success: {
      title: "Sucesso",
      description: "Orçamento marcado como aceito pelo cliente",
    },
  },
  estimateId: {
    label: "ID do orçamento",
    description: "O orçamento no qual agir",
  },
  widget: {
    cancel: "Cancelar",
    loading: "Carregando orçamento",
    unavailable:
      "Neste momento não podes criar uma encomenda a partir desta proposta.",
    total: "Total",
    back: "Voltar",
    submit: "Aceitar orçamento",
    accepted: "Orçamento marcado como aceito.",
    orderCreated: "Pedido {{orderNumber}} criado e confirmado.",
    openOrder: "Abrir pedido",
    confirmOrder:
      "Regista a aceitação do cliente e cria a encomenda confirmada.",
    createOrder: "Criar encomenda",
    confirmMessage: "Isso marcará o orçamento como aceito pelo cliente.",
  },
};
