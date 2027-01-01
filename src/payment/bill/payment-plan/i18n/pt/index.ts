import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "Planejado",
      held: "Retido",
      inBatch: "Em um lote de pagamento",
      awaitingBank: "Pago, aguardando o lançamento bancário",
    },
    dateSource: {
      dueDate: "Vencimento",
      discount: "Prazo do desconto",
      manual: "Definido manualmente",
      billDate: "Data da fatura",
    },
  },
  tags: {
    bills: "faturas de fornecedores",
    paymentPlan: "plano de pagamentos",
  },
  plan: {
    payDue: "Pagar o que vence",
    noDueDate: "Sem data de vencimento registada",
    batchAmountHint:
      "O valor apresentado vem do plano atual. Abre o lote para veres o valor guardado.",
    title: "Plano de pagamentos",
    titleShort: "Plano de pagamentos",
    description:
      "Quando e quanto você paga de cada fatura de fornecedor em aberto. Com desconto por antecipação, paga no último dia do desconto; o resto, no vencimento.",
    success: "Plano de pagamentos carregado",
    release: "Criar lote de pagamento",
    batches: "Lotes de pagamento",
    empty: "Nada a pagar",
    emptyMessage:
      "Não há faturas de fornecedores recebidas ou aprovadas em aberto.",
    addIban: "Adicionar conta bancária",
  },
  schedule: {
    title: "Alterar pagamento",
    titleShort: "Alterar",
    description:
      "Mude a data, pague só uma parte ou retenha a fatura. Campo vazio fica como está.",
    success: "Salvo",
    submit: "Salvar",
  },
  release: {
    noPayingAccountHint: "Informe o IBAN uma vez. Todo lote vai usá-lo.",
    noPayingAccount: "Sua empresa não tem conta bancária para pagar",
    paidEarly: "Previsto para {{date}}, sai antes neste lote",
    plannedFor: "Previsto para {{date}}",
    nothing: "Nenhuma fatura pode ser paga até este dia",
    nothingHint:
      "A fatura precisa estar aprovada e planejada até este dia, e o fornecedor precisa ter conta bancária.",
  },
  sums: {
    open: "Você deve aos fornecedores",
    due: "Disso, a pagar até {{date}} e ainda sem lote",
    inBatch: "Das quais já em um lote de pagamento",
    held: "Das quais retidas",
    awaitingBank:
      "Das quais pagas segundo o recibo, falta o lançamento bancário",
    later: "Das quais previstas para mais tarde",
    discounts: "Desconto que você economiza",
    overdue: "Vencido, já incluído acima",
    openShort: "Você deve aos fornecedores {{amount}}",
    blocked: "Há algo a resolver antes",
    asOf: "Em {{date}}",
  },
  fields: {
    acceptWarning: "Aviso correto",
    acceptWarningHint:
      "Regista que verificou este aviso da fatura e que está certo.",
    payingAccount: "Pago pela conta",
    untilDay: "Até {{date}}",
    companyId: "Empresa",
    until: "Planejar até",
    untilHint:
      "Mostra as faturas a pagar até este dia. Vazio são quatro semanas.",
    totals: "Totais",
    days: "Faturas apresentadas por dia de pagamento",
    bills: "Faturas",
    billId: "Fatura",
    plannedDate: "Pagar em",
    plannedDateHint: "Dia em que o pagamento sai.",
    datePlaceholder: "2026-12-31",
    plannedAmount: "Valor a pagar",
    plannedAmountHint: "Para pagamento parcial. Vazio paga o valor em aberto.",
    onHold: "Reter",
    onHoldHint: "Uma fatura retida fica fora dos lotes até você liberar.",
    holdReason: "Motivo",
    note: "Observação",
    reset: "Voltar ao automático",
    resetHint:
      "Desfaz suas mudanças; o plano volta ao vencimento ou ao prazo do desconto.",
    currency: "Moeda",
    batchNumber: "Lote de pagamento",
    billCount: "Faturas",
    executionDate: "Data de execução",
    isOverdue: "Vencido",
    isOverdueHint:
      "Toda fatura em aberto com vencimento passado, também em um lote ou retida.",
    amount: "Valor",
    supplier: "Fornecedor",
    billNumber: "N.º da fatura",
    dueDate: "Vence",
    open: "Em aberto",
    dateSource: "Por que este dia",
    status: "Status",
    blocked: "Resolver antes",
    blockedHint:
      "Faturas que só podem ser pagas depois de resolver algo: não aprovadas ou com erro na conta ou no valor. Não inclui as que estão em espera ou em um lote de pagamento.",
    changedRunHint:
      "Um lote que você está alterando: as faturas contam como livres.",
  },
  errors: {
    validation: {
      title: "Confira os dados",
      description: "Alguns campos estão faltando ou são inválidos.",
    },
    network: {
      title: "Erro de rede",
      description: "Não foi possível falar com o servidor. Tente de novo.",
    },
    unauthorized: {
      title: "Faça login",
      description: "Entre na conta para continuar.",
    },
    forbidden: {
      title: "Sem acesso",
      description:
        "Para alterar o plano de pagamentos, você precisa do papel de contador, administrador ou dono nesta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Esta fatura ou empresa não existe.",
    },
    server: {
      title: "Algo deu errado",
      description: "A alteração não foi salva. Tente de novo.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Aconteceu algo inesperado. Tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações que ainda não foram salvas.",
    },
    conflict: {
      title: "Agora não é possível",
      description:
        "O registro mudou ou está na situação errada. Recarregue e tente de novo.",
    },
    untilInPast: "O fim do plano já passou.",
    billNotFound: "Esta fatura não existe.",
    billNotOpen:
      "Esta fatura está paga, cancelada ou ainda é rascunho, por isso não está no plano.",
    billInBatch:
      "Esta fatura já está no lote {{batchNumber}}. Retire-a do lote para alterá-la.",
    dateInPast: "A data de pagamento já passou.",
    amountAboveOpen: "O valor é maior que o saldo em aberto ({{open}}).",
  },
  account: {
    title: "Conta do fornecedor",
    titleShort: "Conta",
    description:
      "Seus pagamentos a este fornecedor vão para esta conta. Vale para todas as faturas dele.",
    iban: "IBAN do fornecedor",
    ibanHint: "Está na fatura do fornecedor.",
    bic: "BIC (opcional)",
    bicHint: "Não é necessário para contas na Europa.",
    confirmShared: "Sim, os dois fornecedores usam esta conta",
    confirmSharedHint:
      "Por exemplo, duas empresas do mesmo grupo. Não perguntaremos de novo.",
    sharedRefused:
      "{{names}} tem a mesma conta. Corrija o IBAN ou confirme abaixo que a conta é a mesma.",
    otherWrong: "Está errado em {{names}}? Corrija nesse contato.",
    save: "Salvar conta",
    success: "Conta salva",
    badIban: "Este IBAN não é válido. Veja se há erro de digitação.",
    badBic: "Este BIC não é válido. Deixe vazio em caso de dúvida.",
  },
};
