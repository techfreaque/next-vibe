import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Estornar recebimento de cliente",
  description:
    "Informe por que você está corrigindo este recebimento. O lançamento original fica no livro diário.",
  invoiceId: "Referência da fatura",
  entryId: "Referência do lançamento de recebimento",
  date: "Data do estorno",
  reason: "Motivo do estorno",
  reasonPlaceholder: "Por exemplo, o banco devolveu este pagamento",
  datePlaceholder: "Hoje",
  viewInvoice: "Ver fatura",
  reversal: "Lançamento de estorno",
  originalDate: "Data do recebimento original",
  receiptAmount: "Valor recebido",
  postingStatus: "Status da contabilização",
  viewReversal: "Ver lançamento de estorno",
  cancel: "Cancelar",
  confirmTitle: "Contabilizar o estorno deste recebimento?",
  confirm: "Contabilizar estorno",
  success: {
    title: "Recebimento estornado",
    description: "O saldo da fatura foi atualizado com o estorno.",
  },
  invalidDate: "Informe uma data entre a do recebimento original e hoje.",
  noPeriod: "Nenhum período contábil está aberto para essa data.",
  invalidReceipt: "Não é possível estornar este recebimento para esta fatura.",
  advanceUsed:
    "Parte do pagamento em excesso deste recebimento já foi usada em outra fatura. Desfaça esse uso primeiro.",
  invalidLines:
    "Os itens salvos do recebimento estão incompletos ou pertencem a outra moeda ou empresa.",
  errors: {
    unauthorized: {
      title: "Não autorizado",
      description: "Autenticação obrigatória",
    },
    validation: {
      title: "Erro de validação",
      description: "Parâmetros de pagamento inválidos",
    },
    server: {
      title: "Erro no servidor",
      description: "Ocorreu um erro interno no servidor",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro desconhecido",
    },
    network: {
      title: "Erro de rede",
      description: "Ocorreu um erro de rede",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Acesso negado",
    },
    notFound: {
      title: "Não encontrado",
      description: "Fatura não encontrada",
    },
    conflict: {
      title: "Conflito",
      description: "A fatura já foi paga ou anulada",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Há alterações não salvas",
    },
  },
  tags: { payment: "pagamento", invoice: "fatura" },
};
