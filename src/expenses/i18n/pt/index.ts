import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    openRepaymentsByEmployee: "A reembolsar por funcionário",
    openRepaymentsTotal: "A reembolsar aos funcionários",
  },
  category: "Despesas e viagens",
  tags: {
    expenses: "Despesas",
  },
  enums: {
    reportStatus: {
      draft: "Rascunho",
      submitted: "Enviado",
      approved: "Aprovado",
      refused: "Recusado",
      posted: "Lançado",
      paid: "Reembolsado",
      cancelled: "Cancelado",
    },
    paidBy: {
      employee: "Funcionário (a reembolsar)",
      company: "Empresa",
    },
    reportScope: {
      openRepayments: "Reembolsos em aberto",
      all: "Todos os relatórios",
      mine: "Meus relatórios",
      toApprove: "Aguardando sua aprovação",
      toPost: "Para lançar",
      toReimburse: "Para reembolsar",
    },
  },
  fields: {
    companyId: {
      label: "Empresa",
      description: "A empresa à qual os relatórios de despesas pertencem.",
    },
    reportId: {
      label: "Relatório de despesas",
      description: "O relatório de despesas que você quer abrir.",
    },
    lineId: {
      label: "Item de despesa",
      description: "O item a remover.",
    },
    employeeId: {
      label: "Funcionário",
      description:
        "Quem gastou o dinheiro. Deixe em branco para abrir o relatório em seu nome.",
      placeholder: "Escolha um funcionário",
    },
    employeeFilter: {
      description: "Apenas relatórios deste funcionário.",
    },
    title: {
      label: "Título",
      description:
        "A que se referem as despesas, por exemplo uma viagem ou um mês.",
      placeholder: "Feira em São Paulo, março",
    },
    currency: {
      label: "Moeda",
      description: "Moeda dos comprovantes. Por padrão, a moeda da empresa.",
      placeholder: "Moeda da empresa",
    },
    expenseDate: {
      label: "Data",
      description: "Data que consta no comprovante.",
    },
    description: {
      label: "Descrição",
      description:
        "O que foi comprado, por exemplo passagem aérea São Paulo para Recife.",
      placeholder: "Passagem aérea São Paulo para Recife",
    },
    merchant: {
      label: "Fornecedor",
      description:
        "Quem recebeu o pagamento: a loja, a companhia aérea ou o restaurante.",
      placeholder: "LATAM",
    },
    accountId: {
      label: "Conta de despesa",
      description:
        "Conta em que o custo é lançado (viagens, refeições, escritório). Em branco = despesas operacionais gerais.",
      placeholder: "Escolha uma conta de despesa",
    },
    amount: {
      label: "Valor (bruto)",
      description: "Total do comprovante, com impostos.",
    },
    taxRate: {
      label: "Alíquota do imposto %",
      description:
        "Alíquota de imposto do comprovante, por exemplo 18 ou 12. Use 0 se não houver.",
    },
    paidBy: {
      label: "Pago por",
      description:
        "Funcionário = pagou do próprio bolso e será reembolsado. Empresa = pago com o cartão corporativo ou em dinheiro da empresa.",
    },
    dimensionId: {
      label: "Centro de custo ou projeto",
      description: "Dimensão em que o custo aparece nos relatórios.",
      placeholder: "Escolha uma dimensão",
    },
    projectId: {
      label: "Projeto",
      description: "Projeto ao qual o custo é atribuído.",
    },
    refusedReason: {
      label: "Motivo",
      description: "Por que o relatório volta para o funcionário.",
      placeholder: "Falta o recibo do hotel.",
    },
    postingDate: {
      label: "Data do lançamento",
      description: "Data do lançamento contábil. Por padrão, hoje.",
    },
    companyPaidAccountId: {
      label: "Pago pela conta",
      description:
        "Cartão corporativo, conta bancária ou caixa usado para pagar os itens pagos pela empresa.",
      placeholder: "Escolha o cartão ou a conta bancária",
    },
    bankAccountId: {
      label: "Pagar com",
      description:
        "Conta bancária ou caixa de onde sai o dinheiro. Em branco = banco principal.",
      placeholder: "Escolha uma conta bancária",
    },
    paidAt: {
      label: "Data do pagamento",
      description:
        "Data em que o funcionário recebe o dinheiro. Por padrão, hoje.",
    },
    scope: {
      label: "Visão",
      description: "Quais relatórios mostrar.",
    },
    status: {
      label: "Status",
      description: "Apenas relatórios com este status.",
    },
    search: {
      label: "Buscar",
      description: "Número, título ou funcionário.",
      placeholder: "Buscar por número, título ou funcionário",
    },
    page: {
      label: "Página",
      description: "Página da lista.",
    },
    pageSize: {
      label: "Por página",
      description: "Relatórios por página.",
    },
  },
  response: {
    openAmount: "Falta reembolsar",
    id: "ID",
    count: "Relatórios",
    currentPage: "Página",
    pageSizeApplied: "Por página",
    pageCount: "Páginas",
    selectedCompanyId: "Empresa",
    canCreate: "Pode criar relatórios de despesas",
    canRecordBills: "Pode registrar contas de fornecedores",
    canManageEmployees: "Pode gerenciar funcionários",
    canWrite: "Pode editar",
    reportNumber: "Número",
    title: "Título",
    employeeName: "Funcionário",
    status: "Status",
    currency: "Moeda",
    total: "Total",
    taxAmount: "Imposto",
    netAmount: "Líquido",
    reimbursableTotal: "A reembolsar",
    companyPaidTotal: "Pago pela empresa",
    firstExpenseDate: "Data",
    lineCount: "Itens",
    submittedAt: "Enviado em",
    approvedAt: "Aprovado em",
    refusedReason: "Motivo da recusa",
    journalEntryNumber: "Lançamento contábil",
    postedAt: "Lançado em",
    paymentJournalEntryNumber: "Lançamento do pagamento",
    paidAt: "Reembolsado em",
    createdAt: "Criado em",
    receiptCount: "Comprovantes",
    receiptsRequired: "Comprovantes obrigatórios",
    lines: "Itens de despesa",
    report: "Relatório de despesas",
    canEdit: "Pode editar",
    canSubmit: "Pode enviar",
    canDecide: "Pode decidir",
    canPost: "Pode lançar",
    canReimburse: "Pode reembolsar",
    canCancel: "Pode cancelar",
  },
  create: {
    title: "Novo relatório de despesas",
    titleShort: "Novo relatório",
    description:
      "Abra um relatório de despesas para você ou, como proprietário, administrador ou contador, para um funcionário.",
    success: {
      title: "Relatório criado",
      description: "Inclua as despesas e anexe os comprovantes.",
    },
    widget: {
      send: "Enviar para aprovação",
      receiptRequired: "Adicione uma foto ou um PDF do recibo.",
      forWhom: "Quem pagou?",
      forMe: "Eu",
      receipt: "Comprovante",
      more: "Mais",
      titleHelp: "Informe o que você pagou.",
      amountHelp: "Informe um valor de pelo menos 0,01.",
      taxHelp: "Informe uma alíquota entre 0 e 100%.",
      receiptTooLarge: "Escolha um arquivo menor.",
      receiptUnreadable: "Escolha uma foto legível ou um PDF.",
      savedAmount: "Rascunho de {{amount}} salvo",
      trip: "Viagem a trabalho",
      saveReceipt: "Salvar recibo",
      savedForTrip:
        "O recibo fica salvo com a viagem. Ele é pago junto com as diárias quando você acertar a viagem.",
      savedReady:
        "Seu comprovante foi anexado. Envie a despesa para aprovação.",
      savedNeedsAmount:
        "Seu comprovante foi anexado. Informe o valor antes de enviar a despesa.",
      savedNeedsReceipt: "Anexe o comprovante antes de enviar a despesa.",
      submit: "Salvar rascunho",
      tripTitle: "Adicionar recibo à viagem",
    },
  },
  list: {
    title: "Relatórios de despesas",
    titleShort: "Relatórios de despesas",
    description:
      "Relatórios de despesas por status: os seus, os que aguardam sua aprovação e os que faltam lançar ou reembolsar.",
    success: {
      title: "Relatórios carregados",
      description: "Os relatórios de despesas estão na tela.",
    },
  },
  get: {
    title: "Relatório de despesas",
    titleShort: "Relatório",
    description:
      "Um relatório de despesas com itens, comprovantes, aprovação e lançamentos contábeis.",
    success: {
      title: "Relatório carregado",
      description: "O relatório de despesas está na tela.",
    },
  },
  update: {
    title: "Editar relatório de despesas",
    titleShort: "Editar",
    description:
      "Altere o título ou a moeda enquanto o relatório for rascunho.",
    success: {
      title: "Relatório salvo",
      description: "As alterações foram salvas.",
    },
    widget: {
      submit: "Salvar",
    },
  },
  lineAdd: {
    title: "Incluir despesa",
    titleShort: "Incluir despesa",
    description:
      "Inclua um comprovante no relatório: data, o que foi, valor bruto, alíquota e quem pagou.",
    success: {
      title: "Despesa incluída",
      description: "Os totais do relatório foram atualizados.",
    },
    widget: {
      submit: "Incluir despesa",
    },
  },
  lineRemove: {
    title: "Remover despesa",
    titleShort: "Remover",
    description: "Remova um item de um relatório em rascunho ou recusado.",
    success: {
      title: "Despesa removida",
      description: "Os totais do relatório foram atualizados.",
    },
    widget: {
      chooseExpense:
        "Abra o relatório e selecione a despesa que deseja remover.",
      consequence: "O item é excluído e os totais são recalculados.",
      submit: "Remover item",
    },
  },
  submit: {
    title: "Enviar para aprovação",
    titleShort: "Enviar",
    description:
      "Envie o relatório ao gestor. Os itens ficam bloqueados até a aprovação ou recusa.",
    success: {
      title: "Relatório enviado",
      description: "Sua despesa aguarda aprovação.",
    },
    widget: {
      consequence:
        "Envie a despesa para análise. Se ela for devolvida, você poderá corrigi-la.",
      submit: "Enviar",
    },
  },
  approve: {
    title: "Aprovar relatório",
    titleShort: "Aprovar",
    description:
      "Aprove um relatório enviado. Só o gestor do funcionário, um proprietário ou um administrador pode aprovar, nunca o próprio funcionário.",
    success: {
      title: "Relatório aprovado",
      description: "A contabilidade já pode lançar o relatório.",
    },
    widget: {
      approvedFor: "Aprovado: {{amount}} para {{name}}.",
      consequence:
        "Os valores ficam confirmados. Em seguida, a contabilidade lança o relatório.",
      submit: "Aprovar",
    },
  },
  refuse: {
    title: "Recusar relatório",
    titleShort: "Recusar",
    description:
      "Devolva um relatório enviado ao funcionário com o motivo. Ele pode corrigir e enviar de novo.",
    success: {
      title: "Relatório recusado",
      description: "O funcionário vê o motivo e pode corrigir o relatório.",
    },
    widget: {
      consequence: "O relatório volta para o funcionário com o seu motivo.",
      submit: "Recusar",
    },
  },
  post: {
    title: "Lançar na contabilidade",
    titleShort: "Lançar",
    description:
      "Contabilize um relatório aprovado: despesas e imposto creditável a débito, funcionário e cartão corporativo a crédito.",
    success: {
      title: "Relatório lançado",
      description: "O lançamento contábil foi registrado.",
    },
    widget: {
      consequence:
        "Um lançamento contábil balanceado é registrado. Os itens pagos pelo funcionário viram um valor a pagar para ele.",
      companyPaidHint:
        "Alguns itens foram pagos pela empresa. Escolha o cartão, a conta bancária ou o caixa.",
      submit: "Lançar",
    },
  },
  reimburse: {
    title: "Reembolsar funcionário",
    titleShort: "Reembolsar",
    description:
      "Devolva o dinheiro ao funcionário: o valor a pagar é baixado contra o banco.",
    success: {
      title: "Funcionário reembolsado",
      description: "O relatório foi encerrado.",
    },
    widget: {
      consequence:
        "Lança o valor a reembolsar de reembolsos a pagar contra o banco e encerra o relatório.",
      submit: "Reembolsar",
    },
  },
  cancel: {
    title: "Cancelar relatório",
    titleShort: "Cancelar",
    description:
      "Cancele um relatório ainda não lançado. Um relatório lançado é corrigido com um estorno.",
    success: {
      title: "Relatório cancelado",
      description: "O relatório continua na lista como cancelado.",
    },
    widget: {
      consequence: "O relatório é encerrado e nada é lançado.",
      submit: "Cancelar relatório",
    },
  },
  repayment: {
    mark: "Marcar como pago",
    explain:
      "Marque esta opção depois de pagar o valor indicado. A data será guardada. Você pode lançar o pagamento na contabilidade separadamente.",
    marked: "Marcado como pago",
    markedDescription: "O pagamento foi registrado.",
    markedAmount: "O pagamento de {{amount}} para {{name}} foi registrado.",
    changed:
      "O valor em aberto mudou. Abra a lista novamente e confira o novo valor.",
    book: "Lançar pagamento na contabilidade",
  },
  widget: {
    unnamedApprover:
      "Uma pessoa autorizada pode conferir a despesa. Pergunte na empresa quem aprova os reembolsos.",
    approvers: "Quem pode aprovar a despesa?",
    approverNames: "Podem aprovar esta despesa: {{names}}.",
    noApprover:
      "Ainda não há outra pessoa que possa aprovar esta despesa. Peça à empresa que dê a outra pessoa permissão para aprovar despesas.",
    manageApprovers: "Gerenciar acessos da empresa",
    approvalQueue:
      "Aqui estão as despesas que você pode aprovar. As suas estão em «{{mine}}».",
    back: "Voltar",
    loading: "Carregando relatórios de despesas…",
    retry: "Tentar de novo",
    noCompany: "Crie uma empresa ou entre em uma primeiro.",
    newReport: "Novo relatório",
    allReports: "Todos os relatórios",
    openReport: "Abrir relatório",
    empty: "Nenhum relatório de despesas ainda.",
    reimbursementTitle: "Reembolso de despesas de funcionários",
    useBillsHint:
      "Registre recibos e notas fiscais de compras da empresa em Contas de fornecedores.",
    addEmployeeHint:
      "Cadastre um funcionário ativo antes de solicitar um reembolso.",
    linkEmployeeHint:
      "Peça ao administrador da empresa para vincular sua conta a um funcionário ativo antes de solicitar um reembolso.",
    recordBill: "Registrar conta de fornecedor",
    openEmployees: "Abrir Funcionários",
    emptyHint: "Abra um relatório, inclua os comprovantes e envie.",
    nothingToApprove: "Nada aguardando sua aprovação.",
    nothingToPost: "Nenhum relatório aprovado para lançar.",
    nothingToReimburse: "Ninguém está esperando reembolso.",
    select: "Abrir relatório",
    edit: "Editar",
    addLine: "Incluir despesa",
    removeLine: "Remover",
    submit: "Enviar",
    approve: "Aprovar",
    refuse: "Recusar",
    post: "Lançar",
    reimburse: "Reembolsar",
    cancel: "Cancelar relatório",
    openJournal: "Lançamento contábil",
    openPayment: "Lançamento do pagamento",
    openEmployee: "Funcionário",
    details: "Relatório",
    amounts: "Valores",
    accounting: "Contabilidade",
    noLines: "Nenhuma despesa ainda. Inclua o primeiro comprovante.",
    noValue: "Não informado",
    colDate: "Data",
    colDescription: "Descrição",
    colAccount: "Conta",
    colPaidBy: "Pago por",
    colTax: "Imposto",
    colAmount: "Valor",
    refusedTitle: "Recusado",
    receiptsMissing: "Anexe pelo menos um comprovante antes de enviar.",
    blocked: "Esta etapa não está disponível para este relatório agora.",
  },
  errors: {
    validation: {
      title: "Confira os dados",
      description: "Há campos em branco ou inválidos.",
    },
    network: {
      title: "Problema de conexão",
      description: "Não foi possível acessar o servidor. Tente de novo.",
    },
    unauthorized: {
      title: "Entre na sua conta",
      description:
        "Entre na sua conta para trabalhar com relatórios de despesas.",
    },
    forbidden: {
      title: "Sem permissão",
      description: "Sua função na empresa não permite esta ação.",
    },
    notFound: {
      title: "Não encontrado",
      description:
        "Este relatório de despesas não existe ou você não tem acesso a ele.",
    },
    server: {
      title: "Erro no servidor",
      description: "Algo deu errado do nosso lado. Tente de novo.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Aconteceu algo inesperado. Tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro.",
    },
    conflict: {
      title: "Não é possível agora",
      description:
        "O relatório foi alterado nesse meio-tempo. Recarregue e tente de novo.",
    },
    notSelfService:
      "Você só pode trabalhar nos seus próprios relatórios de despesas.",
    selfApproval:
      "Você não pode aprovar nem recusar o seu próprio relatório de despesas.",
    notApprover:
      "Só o gestor do funcionário, um proprietário ou um administrador pode decidir sobre este relatório.",
    notFinance:
      "Só um proprietário, administrador ou contador pode fazer isso.",
    wrongStatus:
      "O relatório está com status {{status}}. Esta etapa não é possível agora.",
    notEditable:
      "Os itens só podem ser alterados com o relatório em rascunho ou recusado.",
    noLines: "Inclua pelo menos uma despesa primeiro.",
    receiptMissing: "Anexe pelo menos um comprovante antes de enviar.",
    refuseReason: "Informe por que você está recusando o relatório.",
    noEmployee:
      "Escolha o funcionário que fez a despesa. Para as suas, peça a um administrador que vincule seu login em Funcionários.",
    employeeInvalid: "Este funcionário não trabalha para a empresa.",
    accountInvalid: "Escolha uma conta de despesa ativa desta empresa.",
    dimensionInvalid: "Escolha uma dimensão ativa desta empresa.",
    projectInvalid: "Escolha um projeto desta empresa.",
    lineNotFound: "Este item não está no relatório.",
    companyPaidAccountRequired:
      "Alguns itens foram pagos pela empresa. Escolha o cartão, a conta bancária ou o caixa usado no pagamento.",
    companyPaidAccountInvalid:
      "Escolha uma conta bancária, de caixa ou de dívida de curto prazo desta empresa.",
    employeePayableMissing:
      'Não há conta para reembolsos a funcionários. Crie uma conta de passivo com o subtipo "Reembolsos a pagar a funcionários" (EMPLOYEE_PAYABLE) ou defina esse subtipo em uma conta existente.',
    postingReversed:
      "O lançamento deste relatório foi estornado. Lance o relatório de novo antes de pagá-lo.",
    paidBeforePosting:
      "A data de pagamento é anterior à data de lançamento {{date}}. Escolha {{date}} ou uma data posterior.",
    periodClosed:
      "Não há período contábil aberto para {{date}}. Abra o período ou escolha outra data.",
    posting:
      "Não foi possível registrar o lançamento contábil. Confira as contas e, em moeda estrangeira, a taxa de câmbio.",
    nothingToReimburse: "Nada a reembolsar: a empresa pagou todos os itens.",
    bankAccountInvalid:
      "Escolha uma conta bancária ou caixa ativo desta empresa.",
    tripCurrency:
      "Os recibos desta viagem são em {{currency}}. Informe o valor cobrado no cartão em {{currency}}.",
  },
  trip: {
    belongs: "Recibos da viagem a {{destination}}",
    sentTogether:
      "Eles ficam aqui até a viagem ser acertada. Aí as diárias se somam e tudo é enviado junto.",
    open: "Abrir a viagem",
    back: "Voltar à viagem",
    perDiem: "Diárias da viagem",
    mileage: "Quilometragem do carro próprio",
  },
};
