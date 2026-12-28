import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Desfazer pagamento",
  description:
    "Para dinheiro devolvido ou pagamento lançado por engano. A fatura volta a ficar em aberto. A contabilidade guarda os dois lançamentos.",
  invoiceId: "Referência da fatura",
  entryId: "Lançamento",
  date: "Desfazer com data de",
  reason: "Por quê?",
  reasonPlaceholder: "Por exemplo, o banco devolveu este pagamento",
  datePlaceholder: "Hoje",
  viewInvoice: "Ver fatura",
  reversal: "Estorno",
  originalDate: "Pago em",
  receiptAmount: "Valor",
  postingStatus: "Status da contabilização",
  viewReversal: "Ver estorno",
  cancel: "Cancelar",
  confirmTitle: "Desfazer este pagamento?",
  confirm: "Desfazer pagamento",
  success: {
    title: "Pagamento desfeito",
    description: "A fatura está em aberto de novo.",
  },
  noPayments:
    "Este documento não tem pagamentos contabilizados que possam ser estornados.",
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
