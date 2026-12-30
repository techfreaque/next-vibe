import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Saldos de abertura",
  title: "Saldos de abertura",
  description:
    "Traga os saldos e os títulos em aberto do sistema anterior. Um único lançamento de abertura na data de início, com os títulos prontos para baixa.",
  bank: {
    title: "Informe o saldo inicial do banco",
    help: "Informe o dinheiro que você já colocou na conta da empresa. Se está trazendo uma contabilidade existente, use a importação completa.",
    account: "Conta bancária",
    funding: "De onde veio o dinheiro?",
    fundingHelp:
      "Escolhe se prometeste entregar este dinheiro quando criaste a empresa ou se colocaste dinheiro teu a mais.",
    foundingMoney: "Dinheiro prometido ao criar a empresa ({{account}})",
    additionalMoney: "Dinheiro teu colocado a mais ({{account}})",
    ownerFunds: "Dinheiro teu que colocaste na empresa ({{account}})",
    chooseFunding: "Escolha o tipo de aporte",
    chooseAccount: "Escolha a conta bancária",
    amount: "Valor no banco",
    amountError: "Informe um valor acima de zero, por exemplo, 125,50.",
    date: "Saldo em",
    dateError: "Informe a data a que o valor se refere.",
    save: "Salvar saldo inicial",
    saved: "Saldo bancário salvo: {{amount}}",
    next: "Agora registre as mercadorias que você já tem no estoque. Depois emita sua primeira fatura.",
    stock: "Registrar estoque",
    loadError: "Não foi possível carregar as contas bancárias",
    retry: "Tentar de novo",
    unavailable: "A conta bancária ainda precisa ser configurada",
    unavailableHint:
      "Prepare a contabilidade primeiro. Depois informe o valor que tem no banco.",
    fullImport: "Importar saldos e faturas em aberto",
  },
  previewTitle: "Conferir saldos de abertura",
  previewDescription:
    "Confere o balancete e os títulos em aberto com o seu plano de contas. Nada é gravado.",
  applyTitle: "Lançar saldos de abertura",
  applyDescription:
    "Registra o lançamento de abertura e cria as contas a receber e a pagar de uma só vez.",
  reverseTitle: "Estornar saldos de abertura",
  reverseDescription:
    "Estorna o lançamento de abertura e cancela as faturas e contas importadas. Só é possível enquanto nenhuma delas tiver pagamento.",
  company: "Empresa",
  goLiveDate: "Data de início",
  goLiveHelp:
    "Primeiro dia de lançamentos neste sistema. O balancete traz os saldos no fechamento do dia anterior.",
  trialBalance: "Balancete de verificação",
  trialBalanceHelp:
    "Uma linha por conta: accountCode, debit, credit. CSV separado por vírgula, ponto e vírgula ou tabulação, ou um array JSON.",
  openItems: "Faturas e contas em aberto",
  openItemsHelp:
    "Faturas de clientes e contas de fornecedores não pagas no dia anterior ao início. Deixe em branco se não houver.",
  acceptDifference: "Aceitar diferença na conciliação",
  acceptDifferenceHelp:
    "Lançar mesmo que a soma dos títulos em aberto não bata com o saldo de contas a receber ou a pagar.",
  differenceReason: "Motivo da diferença",
  confirmed: "Conferi a prévia",
  confirm: "Lançar saldos de abertura",
  check: "Conferir",
  cancel: "Cancelar",
  file: "Carregar arquivo",
  editor: {
    manual: "Digitar saldos",
    paste: "Colar ou enviar um arquivo",
    help: "Informe o saldo de cada conta no dia anterior ao início. Banco, contas a receber e outros ativos costumam ir a Débito; empréstimos, fornecedores e patrimônio líquido a Crédito. As duas colunas precisam fechar no mesmo total.",
    account: "Conta",
    chooseAccount: "Escolha uma conta",
    noAccounts:
      "Ainda não há contas lançáveis. Configure primeiro o plano de contas.",
    addRow: "Adicionar conta",
    remove: "Remover linha",
    balanced: "Débito e crédito batem",
  },
  template: {
    title: "Formato do arquivo",
    help: "Use . ou , como separador decimal, sem separador de milhar. Datas no formato YYYY-MM-DD. Mantenha os nomes das colunas em inglês.",
    trialBalance: "Baixar modelo de balancete",
    openItems: "Baixar modelo de títulos em aberto",
  },
  preview: {
    label: "Resultado da conferência",
    ready: "Pronto para lançar",
    notReady: "Corrija os problemas abaixo antes de lançar",
    alreadyApplied:
      "Esta mesma importação já foi lançada. Lançar de novo retorna a importação existente.",
    accounts: "Contas",
    items: "Títulos em aberto",
    totals: "Totais",
    debit: "Débito",
    credit: "Crédito",
    difference: "Diferença",
    accountCode: "Conta",
    accountName: "Nome",
    type: "Tipo",
    partner: "Parceiro",
    partnerMatched: "Vinculado a um contato existente",
    partnerNew: "Nenhum contato correspondente: o nome fica no documento",
    documentNumber: "Número",
    issueDate: "Emissão",
    dueDate: "Vencimento",
    openAmount: "Em aberto",
    functionalAmount: "Na moeda da empresa",
    exchangeRate: "Câmbio",
    receivable: "Contas a receber",
    payable: "Contas a pagar",
    ledger: "Balancete",
    itemsTotal: "Títulos em aberto",
    row: "Linha",
    importKey: "Chave da importação",
  },
  itemType: {
    INVOICE: "Fatura de cliente",
    BILL: "Conta de fornecedor",
  },
  receipt: {
    label: "Saldos de abertura lançados",
    help: "O lançamento de abertura foi registrado. Os títulos em aberto podem receber baixa, conciliação e cobrança como qualquer outro documento.",
    entry: "Lançamento de abertura",
    invoices: "Faturas de clientes",
    bills: "Contas de fornecedores",
    alreadyApplied: "Já lançado: esta é a importação existente.",
  },
  imports: {
    label: "Importações",
    empty: "Nenhum saldo de abertura lançado para esta empresa até agora.",
    goLive: "Data de início",
    entry: "Lançamento de abertura",
    reversal: "Lançamento de estorno",
    documents: "Documentos",
    debitTotal: "Total a débito",
    reason: "Diferença aceita",
  },
  status: {
    posted: "Lançado",
    reversed: "Estornado",
  },
  result: {
    label: "Estorno",
    help: "O lançamento de abertura foi estornado e os documentos importados foram cancelados. Você pode importar novamente.",
    entry: "Lançamento de estorno",
    voidedInvoices: "Faturas canceladas",
    removedBills: "Contas anuladas",
  },
  importId: "Importação",
  reverseConfirm: "Estornar esta importação",
  reverseWarning:
    "Isto estorna o lançamento de abertura e cancela todas as faturas e contas importadas.",
  issues: {
    amount:
      "Valor inválido. Informe um número maior ou igual a zero com no máximo duas casas decimais.",
    unknownAccount: "Este código de conta não existe no plano de contas.",
    notPostable:
      "Esta é uma conta sintética ou inativa. Lance em uma conta analítica.",
    emptyTrialBalance:
      "O balancete precisa de pelo menos duas contas com saldo.",
    unbalanced: "O total de débitos não bate com o total de créditos.",
    itemType: "O tipo deve ser INVOICE ou BILL.",
    itemFields: "Nome do parceiro e número do documento são obrigatórios.",
    itemDate:
      "A data de emissão deve ser válida e anterior à data de início. O vencimento deve ser válido ou ficar em branco.",
    itemCurrency: "Esta moeda não é suportada.",
    itemRate:
      "Não há taxa de câmbio para esta moeda no dia anterior ao início. Inclua uma coluna exchangeRate.",
    itemDuplicate: "O mesmo documento aparece duas vezes no arquivo.",
    itemAccount:
      "O accountCode não é uma conta de clientes (faturas) ou de fornecedores (faturas de compra) em que se possa lançar.",
    itemAccountRequired:
      "O balancete distribui clientes ou fornecedores por mais de uma conta. Acrescente uma coluna accountCode e indique a conta de cada item.",
    itemExists: "Já existe um documento com este número nesta empresa.",
    receivableMismatch:
      "A soma das faturas de clientes em aberto não bate com o saldo de contas a receber do balancete.",
    payableMismatch:
      "A soma das contas de fornecedores em aberto não bate com o saldo de contas a pagar do balancete.",
    reasonRequired: "Informe o motivo ao aceitar uma diferença.",
    noReceivableAccount:
      "O plano de contas não tem uma conta analítica de contas a receber.",
    noPayableAccount:
      "O plano de contas não tem uma conta analítica de contas a pagar.",
    noOpenPeriod:
      "Não há período contábil aberto na data de início. Abra um período primeiro.",
    alreadyImported:
      "Os saldos de abertura desta empresa já foram lançados. Estorne essa importação primeiro.",
  },
  errors: {
    validation: "Verifique os campos destacados.",
    format:
      "Não foi possível ler a tabela. Verifique a linha de cabeçalho e os separadores.",
    forbidden:
      "Somente proprietários, administradores e contadores desta empresa podem lançar saldos de abertura.",
    notFound: "Esta importação de saldos de abertura não existe.",
    conflict:
      "Os saldos de abertura foram alterados nesse meio-tempo. Confira novamente.",
    server:
      "Não foi possível processar os saldos de abertura. Tente novamente.",
    confirm: "Confirme que você conferiu a prévia.",
    notReady: "A importação ainda tem pendências. Confira novamente e corrija.",
    posting:
      "Não foi possível registrar o lançamento contábil. Verifique as contas e o período contábil.",
    alreadyReversed: "Esta importação já foi estornada.",
    hasPayments:
      "Pelo menos um documento importado tem pagamento ou crédito. Estorne-os primeiro.",
    unsaved: "Há alterações não salvas.",
  },
};
