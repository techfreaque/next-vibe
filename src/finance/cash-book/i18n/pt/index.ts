import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Livro-caixa",
  description: "O dinheiro em caixa, com cada entrada e saída.",
  company: "Empresa",
  desk: "Nome curto do caixa",
  deskHelp:
    "Use até 24 letras, dígitos ou hífens. Cada caixa tem uma série própria para cada moeda.",
  desks: "Caixas",
  currency: "Moeda do caixa",
  account: "Código da conta contábil",
  cashAccount: "Conta caixa",
  counterAccount: "Lançado em",
  openedOn: "Data de abertura",
  openingAmount: "Saldo inicial",
  balance: "Dinheiro em caixa",
  balanceAfter: "Saldo após o lançamento",
  vouchers: "Comprovantes",
  voucher: "Comprovante de caixa",
  page: "Página",
  previous: "Página anterior",
  next: "Próxima página",
  number: "Número do comprovante",
  date: "Data",
  recordedAt: "Registrado em (UTC)",
  amount: "Valor",
  reason: "Motivo",
  counterparty: "De quem ou para quem",
  evidence: "Número do recibo",
  evidenceHelp:
    "Para abrir o caixa, informe a referência da contagem. Para cada pagamento, informe uma referência única do comprovante.",
  accountant: "Conferido por",
  acceptedOn: "Data da conferência",
  acceptance: "Prova, por exemplo uma folha assinada",
  acceptanceTitle: "Outra pessoa conferiu a contagem",
  relationship: "Contrato ou pedido",
  relationshipHelp:
    "Use a mesma referência em todos os pagamentos parciais do mesmo contrato ou obrigação, mesmo que o caixa ou a moeda mude.",
  relationshipTotal: "Valor total acordado (EUR)",
  relationshipTotalHelp:
    "Informe o valor integral devido, incluindo parcelas e valores processados fora deste livro-caixa.",
  statutoryAmount: "Valor considerado para o limite (EUR)",
  statutoryRule: "Regra do limite em dinheiro",
  statutoryRateDate: "Data da taxa de câmbio oficial",
  statutoryQuote: "Unidades da moeda do caixa por EUR",
  document: "Número da fatura",
  documentHelp:
    "Informe a fatura do cliente para um recebimento ou a do fornecedor para um pagamento. Se não houver fatura, deixe em branco.",
  fiscalReceipt: "Identificador do cupom fiscal externo",
  fiscalHelp:
    "Informe o identificador do cupom fiscal já emitido. É obrigatório para recebimentos de faturas e entradas em conta de receita.",
  journal: "Lançamento contábil",
  postedBy: "Registrado por",
  record: "Registrar movimentação de caixa",
  recordDescription: "Anote o dinheiro recebido ou pago.",
  openHelp:
    "Informe o dinheiro contado no início da data escolhida. O valor precisa conferir com o saldo anterior da conta exclusiva do caixa. Se o caixa estiver vazio, informe zero.",
  confirm: "Contei o dinheiro e o valor confere.",
  confirmVoucher: "Tenho o comprovante e o valor está certo.",
  saved: "Movimentação salva",
  replayed: "Já registrado",
  emptyDesks: "Nenhum caixa ainda",
  emptyVouchers: "Este caixa ainda não tem comprovantes",
  chooseAccount: "Escolher conta",
  review: "Conferir comprovante",
  submit: "Confirmar e contabilizar",
  actions: {
    open: "Abrir caixa",
    in: "Entrada de caixa",
    out: "Saída de caixa",
  },
  errors: {
    unauthorized: "Entre na sua conta para abrir o livro-caixa.",
    validation: "Confira a data, a moeda, o valor e os comprovantes exigidos.",
    forbidden:
      "O livro-caixa é restrito a proprietários, administradores e contadores ativos desta empresa.",
    server: "Não foi possível concluir a operação de caixa.",
    unknown: "O livro-caixa retornou um resultado inesperado.",
    conflict: "A movimentação entra em conflito com um lançamento existente.",
    network:
      "Não foi possível conectar. Tente novamente com a mesma referência de comprovante.",
    notFound: "Nenhum caixa encontrado para esta empresa e moeda.",
    unsaved: "Esta movimentação tem alterações não salvas.",
    duplicate: "A referência ou o caixa já foi registrado com outros dados.",
    chronology:
      "Use a data do último comprovante, a data de abertura ou uma data posterior.",
    period:
      "Abra o período contábil que contém a data antes de lançar a movimentação.",
    balance: "O pagamento deixaria o caixa com saldo negativo.",
    account:
      "Escolha uma conta ativa do tipo exigido, que aceite lançamentos para esta empresa.",
    accountInUse:
      "A conta já está vinculada a outro caixa. Escolha uma conta exclusiva.",
    carry:
      "A contagem precisa conferir com o saldo anterior à abertura. Resolva primeiro os lançamentos a partir dessa data e os de outra moeda.",
    acceptance:
      "Informe quem conferiu a contagem, em que dia e com qual prova. Ou deixe os três campos vazios.",
    rule: "Falta a taxa de câmbio oficial deste dia, por isso o pagamento não pode ser lançado.",
    limit:
      "São permitidos no máximo {{amount}} em dinheiro por negócio. Este pagamento passa do limite, ou antes foi informado outro total para o negócio.",
    document:
      "Este pagamento não combina com a fatura. Escolha uma fatura de fornecedor aprovada e pague exatamente o valor em aberto, ou uma fatura de cliente aberta e receba no máximo o valor em aberto.",
    fiscal:
      "Antes de contabilizar, registre o identificador do cupom fiscal emitido para este pagamento.",
    posting:
      "Não foi possível contabilizar. Confira as contas, o período e a taxa de câmbio.",
    wholeAmount:
      "Informe o valor total do negócio. O limite em dinheiro depende dele.",
  },
  emptyDesksHint:
    "Conte o dinheiro e abra um caixa com esse valor. Depois registre aqui cada pagamento.",
  whichDesk: "Caixa",
  payment: "Pagamento",
  openingSection: "Caixa",
  wholeAmount: "É o valor total do negócio, sem parcelas",
  wholeHint:
    "São permitidos no máximo {{amount}} em dinheiro por negócio. Partes pagas de outra forma também contam.",
  confirmFiscal:
    "Tenho o comprovante e o valor está certo. Se for preciso um cupom eKasa, ele já foi emitido.",
  cashLimit: "Limite em dinheiro por negócio (EUR)",
  bill: "Fatura do fornecedor",
  invoice: "Fatura do cliente",
};
