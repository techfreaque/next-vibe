import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "pagamento", bill: "conta", ap: "contas-a-pagar" },
  post: {
    title: "Adicionar linha à conta",
    titleShort: "Adicionar linha",
    description:
      "Adicione uma linha de despesa a uma conta de fornecedor em rascunho",
    form: {
      title: "Nova linha da conta",
      description: "Informe os detalhes da despesa",
    },
    errors: {
      evidenceReview:
        "Revise o documento original do fornecedor antes de alterar a alocação.",
      validation: {
        title: "Erro de validação",
        description: "Confira todos os campos",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre na sua conta para adicionar linhas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "É necessário ter perfil de contador ou administrador",
      },
      conflict: {
        title: "Conta não editável",
        description: "Somente contas em rascunho podem receber novas linhas",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível adicionar a linha",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: {
        title: "Erro de conexão",
        description: "Verifique sua conexão",
      },
      notFound: {
        title: "Conta não encontrada",
        description: "Esta conta não existe",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações que ainda não foram salvas",
      },
    },
    success: {
      title: "Linha adicionada",
      description: "Linha de despesa adicionada à conta",
    },
    response: {
      success: "Sucesso",
      message: "Mensagem",
      line: {
        currency: "Moeda",
        title: "Detalhes da linha",
        subtitle: "Item adicionado",
        id: "ID da linha",
        billId: "ID da conta",
        lineDescription: "Descrição",
        productId: "ID do produto",
        quantity: "Quantidade",
        unitPrice: "Preço unitário",
        taxRate: "Alíquota de imposto",
        taxAmount: "Valor do imposto",
        lineTotal: "Total da linha",
        expenseAccountId: "Conta de despesa",
        sortOrder: "Ordem",
        createdAt: "Criado em",
        updatedAt: "Atualizado em",
      },
    },
  },
  billId: {
    label: "ID da conta",
    description: "Conta que receberá esta linha",
    placeholder: "UUID da conta",
  },
  description: {
    label: "Descrição",
    description: "O que foi comprado",
    placeholder: "Material de escritório",
  },
  productId: {
    label: "ID do produto",
    description: "Referência opcional de produto",
    placeholder: "UUID do produto",
  },
  quantity: {
    label: "Quantidade",
    description: "Número de unidades",
    placeholder: "1",
  },
  unitPrice: {
    label: "Preço unitário",
    description: "Preço por unidade",
    placeholder: "100.00",
  },
  taxRate: {
    label: "Alíquota de imposto",
    description: "Alíquota de IVA/imposto (de 0 a 1, ex.: 0.19 para 19%)",
    placeholder: "0.19",
  },
  expenseAccountId: {
    label: "Para que foi essa despesa?",
    description: "Conta de despesa em que o valor será contabilizado",
    placeholder: "Selecione a conta de despesa",
  },
  dimensionId: {
    label: "Centro de custo / projeto",
    description:
      "Centro de custo, projeto ou departamento que arca com este custo na DRE por dimensão.",
    placeholder: "Sem atribuição",
  },
  widget: {
    accounting: "Contabilização",
    accountingHint:
      "Opcional. Preencha só se a linha for para outra conta ou pertencer a um centro de custo ou projeto.",
    submit: "Adicionar linha",
    searchProduct: "Buscar produto",
    searchPlaceholder: "Nome do produto ou SKU…",
    searchButton: "Buscar",
    clearProduct: "Limpar",
    noProductResults: "Nenhum produto encontrado.",
    orManual: "ou preencha manualmente",
    multiplier: "×",
    taxLabel: "imposto",
    linePreview: "Total da linha (prévia)",
    addAnotherLine: "Adicionar outra linha",
    viewBill: "Ver conta",
  },
};
