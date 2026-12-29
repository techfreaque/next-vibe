import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "Planejado",
      overdue: "Vencido",
      held: "Retido",
      inBatch: "Em um lote de pagamento",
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
    notApproved: "ainda não aprovada",
    change: "Alterar",
    hold: "Reter",
    unhold: "Liberar",
    addIban: "Adicionar conta bancária",
  },
  schedule: {
    title: "Alterar pagamento",
    titleShort: "Pagamento",
    description:
      "Mude a data, pague só uma parte ou retenha a fatura. Campo vazio fica como está.",
    success: "Salvo",
    submit: "Salvar",
  },
  release: {
    title: "Criar lote de pagamento",
    titleShort: "Lote de pagamento",
    description:
      "Coloca num só lote todas as faturas aprovadas planejadas até a data escolhida. Outra pessoa aprova antes de exportar o arquivo para o banco.",
    success: "Lote de pagamento criado",
    submit: "Criar lote",
    created:
      "{{count}} faturas, {{amount}}, execução em {{date}}. Agora aguarda aprovação.",
    openBatch: "Abrir lote",
    skippedTitle: "{{count}} faturas ficaram de fora",
    reasons: {
      held: "retida",
      notApproved: "ainda não aprovada",
      noIban: "falta o IBAN deste fornecedor",
    },
  },
  fields: {
    companyId: "Empresa",
    until: "Planejar até",
    untilHint:
      "Mostra as faturas a pagar até este dia. Vazio são quatro semanas.",
    totals: "Totais",
    days: "Pagamentos por dia",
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
    payDate: "Pagar tudo planejado até",
    payDateHint:
      "Todas as faturas aprovadas planejadas para este dia ou antes.",
    currency: "Moeda",
    currencyHint: "Um lote por moeda. Vazio usa a moeda da empresa.",
    batchNumber: "Lote de pagamento",
    billCount: "Faturas",
    executionDate: "Data de execução",
    skipped: "Ficaram de fora",
    due: "A pagar",
    overdue: "Disso vencido",
    discounts: "Descontos ainda possíveis",
    amount: "Valor",
    supplier: "Fornecedor",
    billNumber: "N.º da fatura",
    dueDate: "Vence",
    open: "Em aberto",
    dateSource: "Por que este dia",
    status: "Status",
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
      "Esta fatura já está no lote {{batchNumber}}. Cancele o lote para alterá-la.",
    dateInPast: "A data de pagamento já passou.",
    amountAboveOpen: "O valor é maior que o saldo em aberto ({{open}}).",
    nothingToPay:
      "Nenhuma fatura aprovada em {{currency}} está planejada até {{date}}.",
  },
};
