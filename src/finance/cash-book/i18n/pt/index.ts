import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Livro-caixa",
  description:
    "Acompanhe o dinheiro em caixa e consulte os comprovantes numerados por caixa e moeda.",
  company: "Empresa",
  desk: "Código do caixa",
  deskHelp:
    "Use até 24 letras, dígitos ou hífens. Cada caixa tem uma série própria para cada moeda.",
  desks: "Caixas",
  currency: "Moeda do caixa",
  account: "Código da conta contábil",
  cashAccount: "Conta caixa",
  counterAccount: "Conta de contrapartida",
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
  date: "Data da movimentação ou da abertura",
  recordedAt: "Registrado em (UTC)",
  amount: "Valor",
  reason: "Motivo do pagamento",
  counterparty: "Pagador ou beneficiário",
  evidence: "Referência do comprovante",
  evidenceHelp:
    "Para abrir o caixa, informe a referência da contagem. Para cada pagamento, informe uma referência única do comprovante.",
  accountant: "Contador externo que aprovou a abertura",
  acceptedOn: "Data da aprovação",
  acceptance: "Referência da aprovação externa",
  acceptanceTitle: "Aprovação do contador externo",
  relationship: "Referência do contrato ou da obrigação",
  relationshipHelp:
    "Use a mesma referência em todos os pagamentos parciais do mesmo contrato ou obrigação, mesmo que o caixa ou a moeda mude.",
  relationshipTotal: "Valor total do contrato ou da obrigação (EUR)",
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
  recordDescription:
    "Abra um caixa ou contabilize uma entrada ou saída em dinheiro.",
  openHelp:
    "Informe o dinheiro contado no início da data escolhida. O valor precisa conferir com o saldo anterior da conta exclusiva do caixa. Se o caixa estiver vazio, informe zero.",
  confirm:
    "Conferi a contagem do caixa e registrei a aprovação do contador externo.",
  confirmVoucher:
    "Conferi os comprovantes e o valor integral do acordo. O pagamento e a operação ocorreram na Eslováquia. Se o cupom fiscal for obrigatório, ele já foi emitido.",
  saved: "Movimentação salva",
  replayed: "Já registrado",
  emptyDesks: "Ainda não há caixas",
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
      "Registre o nome do contador externo, a data e a referência da aprovação.",
    rule: "Falta uma regra verificada ou taxa oficial para este pagamento. O lançamento está bloqueado.",
    limit:
      "O total do acordo ou dos pagamentos supera o limite, ou o valor total declarado mudou.",
    document:
      "Confira fatura, moeda, saldo em aberto e conta de clientes ou fornecedores. Na moeda funcional, são permitidos recebimentos parciais de clientes e pagamentos integrais a fornecedores.",
    fiscal:
      "Antes de contabilizar, registre o identificador do cupom fiscal emitido para este pagamento.",
    posting:
      "Não foi possível contabilizar. Confira as contas, o período e a taxa de câmbio.",
  },
};
