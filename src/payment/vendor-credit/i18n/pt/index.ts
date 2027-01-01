import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    collectionSummary: "Notas de crédito nesta lista",
  },
  category: "Notas de crédito de fornecedores",
  tags: {
    vendorCredit: "Notas de crédito de fornecedores",
    ap: "Contas a pagar",
  },
  enums: {
    status: {
      draft: "Rascunho",
      posted: "Lançada",
      voided: "Anulada",
    },
    allocationKind: {
      bill: "Abatida na fatura",
      refund: "Reembolso",
    },
  },
  errors: {
    validation: {
      title: "Confira a nota de crédito",
      description:
        "Alguns valores estão faltando ou fora do intervalo permitido.",
    },
    network: {
      title: "Sem conexão",
      description: "Verifique sua conexão e tente de novo.",
    },
    unauthorized: {
      title: "Login necessário",
      description:
        "Entre na sua conta para trabalhar com notas de crédito de fornecedores.",
    },
    forbidden: {
      title: "Sem acesso",
      description: "Seu papel nesta empresa não permite essa ação.",
    },
    notFound: {
      title: "Nota de crédito não encontrada",
      description: "A nota de crédito não existe ou pertence a outra empresa.",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível salvar a nota de crédito. Tente de novo.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Algo deu errado. Tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro.",
    },
    conflict: {
      title: "Não é possível neste status",
      description:
        "A nota de crédito foi alterada. Recarregue e tente de novo.",
    },
    notDraft: "Só é possível editar notas de crédito em rascunho.",
    notPosted: "Lance a nota de crédito primeiro.",
    noLines: "Adicione pelo menos um item com valor acima de 0.",
    supplierRequired: "Escolha um fornecedor ou digite o nome dele.",
    vendorNotFound: "Este fornecedor não pertence à empresa.",
    billNotCreditable:
      "Só é possível creditar faturas de compra aprovadas ou pagas desta empresa.",
    billLineMismatch: "Este item não está na fatura creditada.",
    billLimit: "Assim o crédito passaria do total da fatura.",
    lineLimit:
      "Isso creditaria mais do que resta no item da fatura (quantidade ou valor).",
    unitPriceTooHigh:
      "O preço unitário creditado não pode ser maior que o da fatura.",
    invalidLine:
      "Cada item precisa de descrição, quantidade acima de 0, preço de 0 ou mais e alíquota de 0 a 100 %.",
    accountRequired:
      "Itens sem vínculo com a fatura precisam de uma conta de despesa, estoque ou mercadorias recebidas.",
    invalidAccount:
      "Use uma conta ativa de despesa, estoque, despesas antecipadas, imobilizado ou mercadorias recebidas desta empresa.",
    invalidProduct: "Este produto não está no catálogo desta empresa.",
    lineNotFound: "Este item não está na nota de crédito.",
    originalPosting:
      "Não foi possível ler o lançamento da fatura creditada. Confira o lançamento contábil da fatura.",
    missingRate:
      "Não há taxa de câmbio desta moeda na data de emissão. Cadastre a taxa primeiro.",
    posting:
      "Não foi possível lançar a nota de crédito. Confira se o período contábil está aberto e se as contas existem.",
    billNotOpen: "Esta fatura não tem mais nada em aberto.",
    vendorMismatch: "A fatura é de outro fornecedor.",
    currencyMismatch: "A fatura está em outra moeda.",
    amountTooHigh:
      "O valor é maior do que resta na nota de crédito ou na fatura.",
    amountInvalid: "Digite um valor acima de 0 com no máximo 2 casas decimais.",
    refundAccount: "Escolha uma conta bancária ou caixa ativo desta empresa.",
    liveAllocations:
      "Estorne primeiro os abatimentos e reembolsos desta nota de crédito.",
    alreadyReversed: "Este abatimento já foi estornado.",
    voidClosedPeriod:
      "A nota de crédito está lançada num período encerrado e não pode ser anulada. Registre a correção como nova fatura ou nota de crédito do fornecedor no período atual.",
    noPeriod: "Não há período contábil aberto para esta data.",
    alreadyVoided: "Esta nota de crédito já está anulada.",
  },
  fields: {
    companyId: {
      label: "Empresa",
      description: "A empresa que recebeu a nota de crédito.",
      placeholder: "Escolha uma empresa",
    },
    creditNoteId: {
      label: "Nota de crédito",
      description: "A nota de crédito do fornecedor.",
      placeholder: "Escolha uma nota de crédito",
    },
    originalBillId: {
      label: "Fatura creditada",
      description:
        "A fatura do fornecedor que esta nota de crédito corrige. Os itens vêm dela.",
      placeholder: "Escolha a fatura",
    },
    vendorId: {
      label: "Fornecedor",
      description: "O fornecedor que emitiu a nota de crédito.",
      placeholder: "Escolha um fornecedor",
    },
    supplierName: {
      label: "Nome do fornecedor",
      description: "Como consta na nota de crédito.",
      placeholder: "Fornecedor Ltda.",
    },
    supplierVatNumber: {
      label: "Identificação fiscal do fornecedor",
      description: "O CNPJ ou número fiscal do fornecedor, se constar.",
      placeholder: "12.345.678/0001-90",
    },
    creditNoteNumber: {
      label: "Número da nota de crédito",
      description: "O número dado pelo fornecedor.",
      placeholder: "NC-2026-014",
    },
    issueDate: {
      label: "Data de emissão",
      description: "A data da nota de crédito. O lançamento usa esta data.",
    },
    currency: {
      label: "Moeda",
      description: "A moeda da nota de crédito.",
      placeholder: "BRL",
    },
    reason: {
      label: "Motivo",
      description:
        "Por que o fornecedor dá o crédito: devolução, redução de preço, bonificação.",
      placeholder: "2 cadeiras devolvidas com avaria",
    },
    lines: {
      label: "Itens",
      description:
        "O que é creditado. Com uma fatura, deixe vazio para creditar tudo o que ainda está em aberto nela.",
    },
    originalBillLineId: {
      label: "Item da fatura",
      description: "O item da fatura que este item credita.",
    },
    description: {
      label: "Descrição",
      description: "O que é creditado.",
      placeholder: "Bonificação 4º tri",
    },
    accountId: {
      label: "Conta",
      description:
        "A conta a creditar. Vazia em um item da fatura: a conta usada pela fatura.",
      placeholder: "Escolha uma conta",
    },
    productId: {
      label: "Produto",
      description: "O produto, se houver.",
    },
    quantity: {
      label: "Quantidade",
      description: "Quantas unidades são creditadas.",
    },
    unitPrice: {
      label: "Preço unitário (líquido)",
      description:
        "Preço líquido por unidade. Vazio em um item da fatura: o preço da fatura.",
    },
    taxRate: {
      label: "Alíquota do imposto",
      description: "Em fração, 0,18 para 18 %.",
    },
    lineId: {
      label: "Item",
      description: "O item da nota de crédito a remover.",
    },
    billId: {
      label: "Fatura",
      description: "Uma fatura em aberto do mesmo fornecedor e na mesma moeda.",
      placeholder: "Escolha a fatura",
    },
    amount: {
      label: "Valor",
      description: "Valor na moeda da nota de crédito.",
    },
    accountNodeId: {
      label: "Onde você recebeu o reembolso?",
      description:
        "Escolha a conta bancária ou o caixa. Se deixar o campo em branco, será usada a conta bancária principal.",
      placeholder: "Escolha uma conta",
    },
    refundDate: {
      label: "Data do reembolso",
      description: "Quando o dinheiro entrou.",
    },
    allocationId: {
      label: "Abatimento",
      description: "O abatimento ou reembolso a estornar.",
    },
    search: {
      label: "Buscar",
      description: "Número da nota, fornecedor ou motivo.",
      placeholder: "Buscar notas de crédito",
    },
    status: {
      label: "Status",
      description: "Filtrar por status.",
      placeholder: "Todos os status",
    },
    openOnly: {
      label: "Com saldo",
      description: "Só notas de crédito lançadas com saldo a usar.",
    },
    page: {
      label: "Página",
      description: "Número da página.",
    },
    pageSize: {
      label: "Por página",
      description: "Notas de crédito por página.",
    },
  },
  response: {
    id: "ID",
    creditNoteNumber: "Número",
    supplierName: "Fornecedor",
    supplierVatNumber: "ID fiscal",
    issueDate: "Data",
    currency: "Moeda",
    status: "Status",
    subtotal: "Líquido",
    taxAmount: "Imposto",
    total: "Total",
    remaining: "Crédito disponível junto do fornecedor",
    allocated: "Deduzido das faturas",
    reason: "Motivo",
    originalBillOpen: "Em aberto nesta fatura",
    openAfterPosting: "Em aberto depois de lançar",
    originalBillNumber: "Fatura creditada",
    journalEntryNumber: "Lançamento",
    canWrite: "Editável",
    count: "Notas de crédito",
    postedAt: "Lançada em",
    voidedAt: "Anulada em",
    allocationKind: "Tipo",
    billNumber: "Fatura",
    amount: "Valor",
    allocatedAt: "Data",
    reversedAt: "Estornado em",
    billOpenAmount: "Em aberto na fatura",
  },
  create: {
    title: "Nova nota de crédito de fornecedor",
    titleShort: "Nova nota de crédito",
    description:
      "Registre uma nota de crédito recebida de um fornecedor: a partir de uma fatura ou como bonificação avulsa.",
    success: {
      title: "Nota de crédito salva como rascunho",
      description: "Confira os itens e depois faça o lançamento.",
    },
    widget: {
      fromBill: "A partir de uma fatura",
      free: "Itens adicionais",
      billLines: "Itens da fatura",
      creditQuantity: "Quantidade creditada",
      quantityLimit:
        "Introduz no máximo {{quantity}}, a quantidade indicada na fatura.",
      left: "Resta",
      addLine: "Adicionar item",
      removeLine: "Remover",
      needsAmount: "Introduza primeiro o valor.",
      submit: "Salvar rascunho",
      openNote: "Abrir nota de crédito",
      back: "Voltar",
      emptyLinesHint: "Indique quantas unidades o fornecedor credita.",
      amountQuestion: "Quanto o fornecedor credita?",
      more: "Moeda e NIF",
      otherRate: "Outra taxa",
    },
  },
  update: {
    title: "Editar nota de crédito",
    titleShort: "Editar",
    description: "Altere número, data, ID fiscal ou motivo de um rascunho.",
    success: {
      title: "Nota de crédito atualizada",
      description: "O rascunho foi salvo.",
    },
    widget: {
      submit: "Salvar",
    },
  },
  lineAdd: {
    title: "Adicionar item à nota de crédito",
    titleShort: "Adicionar item",
    description:
      "Adicione um item a uma nota de crédito de fornecedor em rascunho.",
    success: {
      title: "Item adicionado",
      description: "Os totais foram atualizados.",
    },
    widget: {
      submit: "Adicionar item",
    },
  },
  lineRemove: {
    title: "Remover item da nota de crédito",
    titleShort: "Remover item",
    description:
      "Remova um item de uma nota de crédito de fornecedor em rascunho.",
    success: {
      title: "Item removido",
      description: "Os totais foram atualizados.",
    },
    widget: {
      consequence: "O item é apagado do rascunho.",
      submit: "Remover item",
    },
  },
  post: {
    title: "Lançar nota de crédito",
    titleShort: "Lançar",
    description:
      "Lance a nota de crédito: contas a pagar diminuem, despesa e imposto a recuperar são revertidos.",
    success: {
      title: "Nota de crédito lançada",
      description: "A nota de crédito já foi contabilizada.",
    },
    widget: {
      consequence:
        "A contabilização desconta o crédito do valor em dívida na fatura associada. Se sobrar crédito, pode registar a devolução ou usá-lo noutra fatura em aberto.",
      paidConsequence:
        "Esta fatura está liquidada. Depois de contabilizar a nota, pode registar a devolução ou usar o crédito noutra fatura em aberto.",
      stockHint:
        "A nota de crédito não mexe no estoque. Lance a mercadoria devolvida como movimentação de estoque.",
      submit: "Lançar",
    },
  },
  allocate: {
    title: "Abater o crédito em uma fatura",
    titleShort: "Abater na fatura",
    description:
      "Abata o saldo do crédito em uma fatura em aberto do mesmo fornecedor.",
    success: {
      title: "Crédito abatido na fatura",
      description: "O valor em aberto da fatura diminuiu.",
    },
    widget: {
      consequence:
        "O valor em aberto da fatura desce neste montante. Quando nada restar, conta como paga.",
      submit: "Abater",
    },
  },
  refund: {
    title: "Registrar reembolso do fornecedor",
    titleShort: "Reembolso",
    description: "O fornecedor devolveu a você o saldo do crédito.",
    success: {
      title: "Reembolso lançado",
      description: "O reembolso foi registado na conta que escolheu.",
    },
    widget: {
      reference: "Referência do extrato bancário (opcional)",
      amountLimit: "Indica no máximo {{amount}}.",
      account: "Onde recebeu o dinheiro?",
      chooseAccount: "Escolha a conta bancária ou a caixa",
      consequence:
        "O reembolso reduz o crédito junto do fornecedor pelo mesmo valor.",
      submit: "Lançar reembolso",
    },
  },
  void: {
    title: "Anular nota de crédito",
    titleShort: "Anular",
    description:
      "Cancele uma nota de crédito. Se já foi lançada, ganha um lançamento de estorno.",
    success: {
      title: "Nota de crédito anulada",
      description: "O lançamento foi estornado.",
    },
    widget: {
      consequence:
        "A nota deixa de contar e o seu lançamento é anulado. Anule primeiro o uso em faturas e os reembolsos.",
      submit: "Anular",
    },
  },
  allocationReverse: {
    title: "Anular o uso deste crédito",
    titleShort: "Estornar",
    description:
      "Desfaça o abatimento em uma fatura ou um reembolso para liberar o crédito de novo.",
    success: {
      title: "Uso anulado",
      description: "O crédito está disponível de novo.",
    },
    widget: {
      consequence:
        "Se o crédito foi usado numa fatura, esta volta a ficar em aberto. Se foi um reembolso, o lançamento na conta bancária é anulado.",
      submit: "Estornar",
    },
  },
  get: {
    title: "Nota de crédito de fornecedor",
    titleShort: "Nota de crédito",
    description:
      "Uma nota de crédito de fornecedor com itens, abatimentos e lançamentos.",
    success: {
      title: "Nota de crédito carregada",
      description: "A nota de crédito foi carregada.",
    },
    widget: {
      select: "Abrir",
      back: "Voltar",
      post: "Lançar",
      edit: "Editar",
      addLine: "Adicionar item",
      removeLine: "Remover",
      void: "Anular",
      reverse: "Estornar",
      supplierAction: "O que fez o fornecedor?",
      billSettled:
        "Esta fatura já foi paga. Se o dinheiro voltou para sua conta, registre o reembolso aqui.",
      moneyReturned: "Registar reembolso",
      creditApplied: "Descontou o valor numa fatura",
      openBill: "Abrir fatura",
      viewCost: "Ver o custo real da fatura",
      openJournal: "Abrir lançamento",
      supplier: "Fornecedor",
      document: "Nota de crédito",
      tabLines: "Itens",
      tabAllocations: "Usado em",
      noLines: "Nenhum item ainda.",
      noAllocations: "Ainda não usada.",
      colDescription: "Descrição",
      colQuantity: "Qtd.",
      colPrice: "Preço unitário",
      colTax: "Imposto",
      colTotal: "Total",
      actualCost: "Custo efetivo da fatura",
      returned:
        "Recebeste {{amount}} de volta. Ainda tens {{remaining}} de crédito.",
      accountFromBill: "Mesma categoria de despesa da fatura",
      noValue: "-",
      stockHint: "A nota de crédito não mexe no estoque.",
    },
  },
  list: {
    title: "Notas de crédito de fornecedores",
    titleShort: "Notas de crédito",
    description:
      "Notas de crédito dos seus fornecedores: quanto já foi usado e quanto resta.",
    success: {
      title: "Notas de crédito carregadas",
      description: "A lista foi carregada.",
    },
    widget: {
      create: "Nova nota de crédito",
      empty: "Nenhuma nota de crédito de fornecedor ainda.",
      presetOpen: "Com saldo",
      presetDrafts: "Rascunhos",
      noMatch: "Nenhuma nota de crédito com este estado.",
    },
  },
  bill: {
    credited: "Creditado",
    creditNotes: "Notas de crédito",
    createCreditNote: "Criar nota de crédito",
  },
};
