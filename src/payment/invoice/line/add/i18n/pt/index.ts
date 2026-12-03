import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Faturamento",
  tags: {
    payment: "pagamento",
    invoice: "fatura",
    lines: "itens",
  },
  post: {
    title: "Adicionar item à fatura",
    titleShort: "Adicionar item",
    description: "Adicione um item a um rascunho de fatura",
    form: {
      title: "Item",
      description: "Informe o item que você quer cobrar",
    },
    response: {
      success: "Item adicionado",
      message: "Mensagem de status",
      line: {
        currency: "Moeda",
        title: "Detalhes do item",
        subtitle: "Item adicionado à fatura",
        id: "ID do item",
        invoiceId: "ID da fatura",
        lineDescription: "Descrição",
        productId: "ID do produto",
        quantity: "Quantidade",
        unitPrice: "Preço unitário",
        taxRate: "Alíquota",
        taxAmount: "Valor do imposto",
        lineTotal: "Total do item",
        sortOrder: "Ordem de exibição",
        createdAt: "Data de criação",
        updatedAt: "Última atualização",
      },
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "É preciso entrar na conta",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros do item inválidos",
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
        title: "Acesso negado",
        description: "Acesso negado",
      },
      notFound: {
        title: "Não encontrado",
        description: "Fatura não encontrada",
      },
      conflict: {
        title: "Conflito",
        description: "A fatura não está em rascunho",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações pendentes",
      },
    },
    success: {
      title: "Sucesso",
      description: "Item adicionado à fatura",
    },
  },
  invoiceId: {
    label: "ID da fatura",
    description: "Rascunho de fatura ao qual você quer adicionar o item",
    placeholder: "Informe o ID da fatura",
  },
  description: {
    label: "Descrição",
    description: "O que você está cobrando neste item",
    placeholder: "Ex.: Desenvolvimento web (10 horas)",
  },
  productId: {
    label: "ID do produto",
    description: "Referência opcional ao produto",
    placeholder: "Informe o ID do produto",
  },
  quantity: {
    label: "Quantidade",
    description: "Número de unidades",
    placeholder: "1",
  },
  unitPrice: {
    label: "Preço unitário",
    description: "Preço por unidade",
    placeholder: "0.00",
  },
  taxRate: {
    label: "Alíquota",
    description: "Alíquota em formato decimal (por exemplo, 0.23 para 23%)",
    placeholder: "0.00",
  },
  widget: {
    searchProduct: "Buscar no catálogo de produtos",
    searchPlaceholder: "Nome ou SKU…",
    searchButton: "Buscar",
    clearProduct: "Limpar",
    noProductResults: "Nenhum resultado. Preencha os dados do item abaixo.",
    orManual: "Ou preencha manualmente",
    multiplier: "×",
    taxLabel: "imposto",
    linePreview: "Total do item",
    lineAdded: "Item adicionado",
    addAnotherLine: "Adicionar outro item",
    viewInvoice: "Ver fatura",
    submit: "Adicionar item",
  },
};
