import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Estornar pagamento a fornecedor",
  description:
    "Registre por que este pagamento está sendo corrigido. O lançamento original fica no diário.",
  billId: "Referência da fatura",
  entryId: "Referência contábil do pagamento",
  date: "Data do estorno",
  reason: "Motivo do estorno",
  reasonPlaceholder: "Por exemplo, o banco devolveu a transferência",
  datePlaceholder: "Hoje",
  viewBill: "Ver fatura",
  reversal: "Lançamento de estorno",
  originalDate: "Data do pagamento",
  paymentAmount: "Valor do pagamento",
  postingStatus: "Status contábil",
  viewReversal: "Ver lançamento de estorno",
  cancel: "Cancelar",
  confirmTitle: "Lançar o estorno deste pagamento?",
  confirm: "Lançar estorno",
  success: {
    title: "Pagamento estornado",
    description: "O saldo da fatura já reflete o estorno.",
  },
  noPayments:
    "Este documento não tem pagamentos contabilizados que possam ser estornados.",
  invalidDate: "Escolha uma data entre a data do pagamento e hoje.",
  noPeriod: "Não há período contábil aberto para esta data.",
  invalidPayment: "Este pagamento não pode ser estornado para esta fatura.",
  advanceUsed:
    "Parte do pagamento a mais já foi aplicada a outra fatura. Estorne essa aplicação primeiro.",
  invalidLines:
    "As linhas salvas do pagamento estão incompletas ou pertencem a outra moeda ou empresa.",
  errors: {
    unauthorized: {
      title: "Não autorizado",
      description: "É preciso entrar",
    },
    validation: {
      title: "Erro de validação",
      description: "Dados de estorno inválidos",
    },
    server: {
      title: "Erro do servidor",
      description: "Ocorreu um erro interno",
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
      description: "É preciso o papel de contador para estornar pagamentos",
    },
    notFound: {
      title: "Não encontrada",
      description: "Fatura não encontrada",
    },
    conflict: {
      title: "Conflito",
      description: "Este pagamento já foi estornado ou não pode ser estornado",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Há alterações não salvas",
    },
  },
  tags: {
    payment: "pagamento",
    bill: "fatura de fornecedor",
  },
};
