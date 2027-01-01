import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Anotar uma despesa",
  description: "Diga o que você pagou e quanto. O lançamento sai sozinho.",
  fields: {
    company: "Empresa",
    amount: "Quanto?",
    amountHelp: "O total pago, com impostos.",
    purpose: "Para que foi?",
    purposePlaceholder: "Por exemplo estacionamento, correio, café",
    account: "Tipo de despesa",
    accountHelp: "Sem escolha, o texto da despesa decide.",
    paidFrom: "Pago com",
    paidFromHelp: "Caixa ou conta bancária. Sem escolha, caixa.",
    date: "Quando?",
    dateHelp: "Sem escolha, hoje.",
    taxRate: "Imposto no recibo",
    taxRateHelp:
      "A taxa que está no recibo, 0,18 para 18 %. Se não houver, deixe 0.",
    taxUnclaimed: "Sem deduzir o imposto",
    taxOther: "Outra taxa",
    receipt: "Recibo (opcional)",
    receiptHelp: "Uma foto ou um PDF do recibo.",
    receiptName: "Nome do arquivo do recibo",
    receiptType: "Tipo do arquivo do recibo",
    corrects: "Corrige o lançamento",
    correctsHelp: "O lançamento errado. Ele é estornado e este entra no lugar.",
  },
  account: {
    fits: "«{{purpose}}» pertence a este grupo de despesas. Podes mudá-lo.",
    general: "Em dúvida? Esta serve para quase toda despesa pequena.",
  },
  paidFrom: {
    cash: "Caixa",
    bank: "Banco",
    bankTitle: "Este pagamento vai aparecer no extrato?",
    bankHint: "Então associe em Banco. Senão ele conta duas vezes.",
    openBank: "Abrir Banco",
  },
  booking: {
    title: "Assim fica o lançamento",
    tax: "Imposto que você recupera",
    full: "Várias despesas ou contas de uma vez? Abra o lançamento completo",
  },
  submit: "Lançar despesa",
  saved: "Despesa lançada",
  savedMessage: "{{amount}} para {{purpose}}, pago com {{account}}.",
  view: "Ver lançamento",
  another: "Anotar outra",
  correct: {
    title: "Corrigir despesa",
    description:
      "Mude o que está errado e salve. O lançamento antigo é estornado e continua visível.",
    submit: "Salvar correção",
    saved: "Valor corrigido para {{amount}}",
    savedMessage:
      "O valor anterior já não conta. Abre a despesa para veres os dois valores.",
    oldReceipt: "O recibo fica no lançamento antigo. Adicione aqui só um novo.",
  },
  result: {
    entryNumber: "Número do lançamento",
    currency: "Moeda",
    receiptProblem: "Recibo não salvo",
  },
  receipt: {
    tooLarge: "O arquivo é grande demais. O limite é {{size}}.",
    unreadable: "Não foi possível ler o arquivo. Escolha de novo.",
  },
  errors: {
    amount: "Digite quanto você pagou, por exemplo 12,50.",
    purpose: "Diga em uma ou duas palavras para que foi.",
    account: "Escolha o tipo de despesa.",
    paidFrom: "Escolha caixa ou banco.",
    period:
      "Nenhum período contabilístico aberto abrange este dia. Escolha um dia num mês aberto.",
    cashBook: "O caixa {{desk}} tem o próprio livro. Anote o pagamento lá.",
    noTaxAccount:
      "Falta nos seus livros uma conta de imposto a recuperar. Deixe o imposto em 0 % ou crie a conta.",
    noCash: "Seus livros ainda não têm caixa nem conta bancária.",
    unauthorized: "Entre para anotar uma despesa.",
    validation: "Confira os campos marcados.",
    forbidden:
      "Só o dono, um administrador ou a contabilidade podem anotar despesas.",
    server: "Não deu certo. Nada foi lançado.",
    conflict: "Este lançamento não pode ser corrigido aqui.",
    network: "Sem conexão. Nada foi lançado.",
    notFound: "Não encontrado.",
    unsaved: "Você tem alterações não salvas.",
  },
};
