import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "pagamento", bill: "Conta a pagar", ap: "Contas a pagar" },
  get: {
    title: "Detalhes da conta a pagar",
    titleShort: "Detalhes da conta a pagar",
    description: "Consulte uma conta de fornecedor com todos os itens.",
    billId: {
      label: "ID da conta a pagar",
      description: "Conta a pagar que você quer consultar",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "ID da conta a pagar inválido",
      },
      unauthorized: {
        title: "Sessão não iniciada",
        description: "Entre para consultar contas a pagar.",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não faz parte desta empresa.",
      },
      conflict: { title: "Conflito", description: "Conflito de dados" },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível carregar a conta a pagar.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: { title: "Erro de rede", description: "Confira sua conexão." },
      notFound: {
        title: "Conta a pagar não encontrada",
        description: "Esta conta a pagar não existe.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas.",
      },
    },
    success: {
      title: "Conta a pagar carregada",
      description: "Os detalhes da conta a pagar foram carregados.",
    },
    response: {
      id: "ID",
      companyId: "ID da empresa",
      supplierName: "Fornecedor",
      supplierVatNumber: "Número de IVA do fornecedor",
      billNumber: "Número da conta",
      billDate: "Data da conta",
      dueDate: "Vencimento",
      currency: "Moeda",
      subtotal: "Subtotal",
      taxAmount: "Imposto",
      total: "Total",
      status: "Status",
      notes: "Observações",
      journalEntryId: "Lançamento contábil",
      paidAt: "Data do pagamento",
      amountPaid: "Pago até agora",
      amountCredited: "Crédito utilizado",
      costSummary: "Custo após o crédito",
      creditNotes: "Notas de crédito do fornecedor",
      openAmount: "Em aberto",
      createdAt: "Criação",
      updatedAt: "Atualização",
      lines: "Itens",
      lineId: "ID do item",
      lineDescription: "Descrição",
      expenseCategory: "Categoria da despesa",
      quantity: "Qtd.",
      unitPrice: "Preço unitário",
      expectedVendorTierUnitPrice:
        "Preço unitário vigente na faixa de quantidade do fornecedor",
      taxRate: "Alíquota",
      lineTaxAmount: "Imposto",
      lineTotal: "Total",
    },
  },
  enums: {
    existingBooking: {
      LINKED: "Comprovante de um pagamento lançado",
      ON_APPROVAL: "Pagamento já lançado",
      CHOOSE: "Escolha o pagamento",
    },
    billStatus: {
      DRAFT: "Rascunho",
      RECEIVED: "Recebida",
      APPROVED: "Aprovada",
      PAID: "Paga",
      DISPUTED: "Contestada",
      VOIDED: "Anulada",
    },
  },
  widget: {
    actualCost: "Custo após notas de crédito",
    creditNext:
      "O pagamento está registado. Se o fornecedor enviou uma nota de crédito, regista-a aqui.",
    costBreakdown:
      "Fatura {{original}} · Pago {{paid}} · Reembolsado {{refunded}}",
    creditedAmount: "{{amount}} usados nesta fatura",
    refundedAmount: "{{amount}} reembolsados",
    paymentRun: "Lote de pagamento",
    supplierOpen: "Em aberto com este fornecedor",
    supplierOwedTotal:
      "No total, você ainda deve {{amount}} a este fornecedor.",
    showSupplierOpen: "Ver contas em aberto",
    paymentOn: "Pagamento de {{date}}",
    approveNext: "Depois de aprovada, ela pode ser paga.",
    draftNext:
      "O rascunho está guardado. Confere-o com a fatura original e aprova-o.",
    stillOpen: "Faltam {{amount}} para pagar.",
    overdueSince: "{{amount}} em atraso desde {{date}}.",
    stillOpenDue: "Faltam {{amount}} para pagar, com vencimento em {{date}}.",
    existingBooking: {
      linked:
        "Paga em {{date}} ({{amount}}). Esse pagamento já estava lançado e a fatura é o comprovante dele. Nada foi lançado duas vezes.",
      onApproval:
        "Paga em {{date}} ({{amount}}) e já lançada a partir do banco. Ao aprovar, a fatura é anexada a esse lançamento em vez de ser lançada de novo.",
      choose:
        "Vários pagamentos lançados batem, o mais próximo em {{date}} ({{amount}}). Você escolhe o certo ao aprovar.",
      journal: "Lançamento: {{numbers}}",
    },
    vendorTierDifference:
      "O preço unitário da fatura ({{bill}}) é diferente do preço vigente na faixa de quantidade do fornecedor ({{tier}}).",
    lineReviewRequired:
      "A soma dos itens difere do total registrado. Confira o documento original do fornecedor antes de editar ou aprovar.",
    removeAction: "Remover",
    removeLine: "Remover {{description}}",
    grossTotal: "Total bruto",
    taxPending:
      "O valor do imposto do fornecedor ainda é desconhecido. Confirme o valor no documento antes de marcar a conta como recebida ou efetivar o lançamento.",
    confirmSupplierTax: "Confirmar imposto do fornecedor",
    bankDocumentMissing:
      "Documento do fornecedor pendente. Vincule-o aqui ou confirme o custo bruto pelo comprovante bancário durante a aprovação.",
    bankDocumentTaxReview:
      "O documento do fornecedor foi vinculado depois da efetivação. Revise separadamente qualquer reclassificação de imposto ou conta. O lançamento original permanece intacto.",
    linkBankDocument: "Vincular documento do fornecedor",
    inputVat: "Dedução do IVA das compras",
    taxIncludedCost: "IVA incluído no custo",
    reverseCharge: "IVA a recolher por autoliquidação",

    back: "Voltar",
    submit: "Buscar conta a pagar",
    billNumber: "Conta a pagar",
    supplier: "Fornecedor",
    overdue: "Em atraso",
    billDate: "Data da conta",
    dueDate: "Vencimento",
    paidAt: "Pagamento",
    journalEntry: "Lançamento contábil",
    lineItems: "Itens",
    description: "Descrição",
    qty: "Qtd.",
    unitPrice: "Preço unitário",
    tax: "Imposto",
    total: "Total",
    subtotal: "Subtotal",
    approveBill: "Aprovar conta",
    payBill: "Registrar pagamento",
    addLine: "Adicionar item",
    accountingEvidence: "Lançamentos contábeis",
    approvalJournal: "Aprovação da conta",
    settlementJournal: "Lançamento do pagamento",
    payments: "Pagamentos",
    reversePayment: "Desfazer pagamento",
    paymentReversed: "Desfeito",
    applyAdvance: "Aplicar adiantamento",
    voidBill: "Anular fatura",
    approveConfirmTitle: "Aprovar esta conta?",
    approveConfirmDescription:
      "A aprovação atualiza o status da conta e efetiva um lançamento contábil. Essa ação é irreversível.",
    approveConfirmProceed: "Sim, aprovar",
    approveConfirmCancel: "Cancelar",
    status: {
      draft: "Rascunho",
      received: "Recebida",
      approved: "Aprovada",
      paid: "Paga",
      disputed: "Contestada",
      voided: "Anulada",
    },
  },
};
