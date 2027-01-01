import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Livro-caixa",
  description: "O dinheiro em caixa, com cada entrada e saída.",
  tillDutyTitle: "Para empresas sem caixa eletrónica",
  tillDuty:
    "A partir de {{date}} precisas de uma caixa eletrónica com dispositivo de segurança certificado (TSE) se faturas mais de {{turnover}} por ano e recebes pelo menos {{cash}} disso em dinheiro. Este livro de caixa não a substitui.",
  company: "Empresa",
  desk: "Nome da caixa",
  deskHelp: "Por exemplo LOJA. O nome aparece em cada recibo de caixa.",
  deskFormat:
    "Só letras sem acento, números e hífens, até 24 caracteres e sem espaços.",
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
  evidenceHelp: "O número do recibo. Cada recibo só pode ser usado uma vez.",
  countEvidence: "Recibo da contagem",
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
    "Conte o dinheiro e indique quanto há na caixa. Ainda está vazia? Escreva 0.",
  confirm: "Contei o dinheiro e o valor confere.",
  confirmVoucher: "Tenho o comprovante e o valor está certo.",
  saved: "Movimentação salva",
  opened: "O caixa {{desk}} está aberto",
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
    balance: "Na caixa há apenas {{amount}}.",
    account:
      "Escolha uma conta ativa do tipo exigido, que aceite lançamentos para esta empresa.",
    accountInUse:
      "A conta já está vinculada a outro caixa. Escolha uma conta exclusiva.",
    carry:
      "Nos seus livros há {{books}} em dinheiro até esse dia, a contagem deu {{counted}}. Conte de novo ou registe primeiro os pagamentos em falta.",
    carryLater:
      "Esta conta de caixa já tem lançamentos a partir desse dia ou noutra moeda. Escolha um dia posterior ou outra conta de caixa.",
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
  actionQuestion: "O que quer registar?",
  noCashAccount:
    "Cada caixa precisa da sua própria conta de caixa nos livros, e as que tem já estão ocupadas.",
  addCashAccount: "Criar conta de caixa",
  whichDesk: "Caixa",
  chooseDesk: "Escolha um caixa",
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
