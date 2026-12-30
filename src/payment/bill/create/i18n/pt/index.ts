import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pagamento",
    bill: "conta de fornecedor",
    ap: "contas a pagar",
  },
  post: {
    title: "Nova conta de fornecedor",
    titleShort: "Nova conta de fornecedor",
    description:
      "Adicione o arquivo, selecione o fornecedor e confira o total.",
    form: {
      title: "Nova conta de fornecedor",
      description: "Preencha os dados da fatura que você recebeu",
    },
    errors: {
      purchaseOrder:
        "O pedido pertence a outra empresa, fornecedor ou moeda, ou ainda não foi confirmado.",
      purchaseOrderLine:
        "Uma linha da fatura aponta para uma linha de outro pedido.",
      vendor: "Escolha um fornecedor ativo desta empresa.",
      supplier: "Digite o nome de um fornecedor ou escolha um da lista.",
      dates: "Informe datas válidas para a emissão e o vencimento.",
      amounts:
        "Confira os valores dos itens e mantenha o total da fatura dentro do limite.",
      expenseAccount: "Escolha uma conta de despesa ativa desta empresa.",

      validation: {
        title: "Erro de validação",
        description: "Confira todos os campos e tente novamente",
      },
      unauthorized: {
        title: "Entre na sua conta",
        description: "Entre para cadastrar contas a pagar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você precisa ser contador ou administrador",
      },
      conflict: {
        title: "Conflito",
        description:
          "Já existe uma conta com este fornecedor e número de fatura. Confira a conta existente antes de criar outra.",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível cadastrar a conta. Tente novamente.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: {
        title: "Erro de rede",
        description: "Confira sua conexão e tente novamente",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
    },
    success: {
      title: "Conta criada",
      description: "A conta do fornecedor está registrada",
    },
    widget: {
      more: "Mais",
      original: "Arquivo da fatura (opcional)",
      chooseOriginal: "Escolha um arquivo ou uma foto",
      replaceOriginal: "Escolha outro arquivo",
      viewOriginal: "Ver arquivo da fatura",
      originalHint:
        "Arraste um PDF, XML, JPG ou PNG de até {{size}} MB ou preencha a fatura abaixo.",
      originalError:
        "Escolha um PDF, XML, JPG ou PNG de até {{size}} MB com um nome válido.",
      removeOriginal: "Remover arquivo",
      originalNumber:
        "Informe o número da fatura para guardar o arquivo junto dela.",
      linePlaceholder: "O que você comprou?",
      supplierMissing: "Escolha quem enviou esta conta.",
      supplier: "Fornecedor",
      dates: "Datas e moeda",
      items: "Itens da fatura",
      itemsDescription:
        "Os itens são opcionais. Informe a alíquota de IVA como um decimal de 0 a 1.",
      itemsHint: "Adicione os produtos ou serviços desta fatura.",
      item: "Descrição",
      quantity: "Quantidade",
      unitPrice: "Preço por unidade sem imposto",
      category: "Para que foi esta despesa?",
      categoryPlaceholder: "Escolhe uma categoria (opcional)",
      manualTaxRate: "Outra alíquota",
      taxRate: "IVA (%)",
      lineTotal: "Total do item",
      addItem: "Adicionar item",
      removeItem: "Remover item",
      supplierTotalReview:
        "Compare este total com o da fatura do fornecedor. Se os valores forem diferentes, confira o documento original antes de salvar.",
      summary: "Resumo da fatura",
      net: "Valor líquido",
      tax: "IVA",
      total: "Total",
      chooseVendor: "Escolher fornecedor",
      vendorSource: "Do cadastro de fornecedores",
      terms: "Usar as condições do fornecedor",
      manualVendor: "Informar fornecedor manualmente",
      selectCompanyFirst:
        "Selecione uma empresa antes de escolher um fornecedor cadastrado.",

      back: "Voltar",
      submit: "Salvar rascunho",
      viewButton: "Ver conta",
      addAnotherButton: "Adicionar outra conta",
    },
    response: {
      id: "ID da conta a pagar",
      companyId: "ID da empresa",
      supplierName: "Fornecedor",
      billNumber: "Número da fatura",
      billDate: "Data de emissão",
      dueDate: "Data de vencimento",
      currency: "Moeda",
      subtotal: "Subtotal",
      taxAmount: "Imposto",
      total: "Total",
      status: "Status",
      createdAt: "Criação",
      updatedAt: "Atualização",
    },
  },
  enums: {
    billStatus: {
      DRAFT: "Rascunho",
      RECEIVED: "Recebida",
      APPROVED: "Aprovada",
      PAID: "Paga",
      DISPUTED: "Contestada",
      VOIDED: "Anulada",
    },
  },
  companyId: {
    label: "Empresa",
    description: "Empresa que recebeu a fatura",
    placeholder: "UUID da empresa",
  },
  purchaseOrderId: {
    label: "Pedido de compra",
    description:
      "Vincule a fatura a um pedido para conferi-la com as mercadorias recebidas.",
  },
  vendorId: {
    label: "Escolher fornecedor",
    description: "Do cadastro de fornecedores",
  },
  supplierName: {
    label: "Nome do fornecedor",
    description: "Nome de quem emitiu a fatura",
    placeholder: "Acme GmbH",
  },
  supplierVatNumber: {
    label: "Número de IVA do fornecedor",
    description: "Número de IVA ou identificação fiscal do fornecedor",
    placeholder: "DE123456789",
  },
  billNumber: {
    label: "Número da fatura",
    description: "Número de referência da fatura ou cobrança do fornecedor",
    placeholder: "INV-2024-001",
  },
  billDate: {
    label: "Data de emissão",
    description: "Data em que o fornecedor emitiu a fatura",
    placeholder: "Escolha a data de emissão",
  },
  dueDate: {
    label: "Data de vencimento",
    description: "Data limite para o pagamento",
    placeholder: "Escolher data",
  },
  currency: {
    code: "{{code}}",
    label: "Moeda",
    description: "Moeda da fatura",
    placeholder: "EUR",
  },
  notes: {
    label: "Observações",
    description: "Observações internas sobre esta fatura",
    placeholder: "Observações opcionais",
  },
};
