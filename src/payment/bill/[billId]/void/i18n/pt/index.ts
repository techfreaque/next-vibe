import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Anular fatura de fornecedor",
  titleShort: "Anular fatura",
  description:
    "Retire uma fatura que nunca foi aprovada, por exemplo lançada duas vezes ou no pedido errado. Ela fica arquivada como anulada e deixa de contar como faturada.",
  billId: "Referência da fatura",
  reason: "Motivo",
  reasonPlaceholder: "Por exemplo: lançada duas vezes",
  status: "Status",
  voidedAt: "Anulada em",
  cancel: "Voltar",
  confirmTitle: "Anular esta fatura?",
  confirm: "Anular fatura",
  viewBill: "Voltar à fatura",
  notVoidable:
    "Só rascunhos e faturas recebidas podem ser anulados. Faturas aprovadas são corrigidas com uma nota de crédito do fornecedor.",
  hasPayments:
    "Esta fatura já tem um pagamento associado. Desfaça essa associação primeiro.",
  success: {
    title: "Fatura anulada",
    description: "As quantidades do pedido podem ser faturadas de novo.",
  },
  errors: {
    unauthorized: {
      title: "Sem sessão",
      description: "Entre para anular faturas",
    },
    validation: {
      title: "Verifique os dados",
      description: "Informe um motivo com até 500 caracteres",
    },
    server: {
      title: "Erro do servidor",
      description: "A fatura não foi anulada. Nada mudou.",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Algo deu errado. Nada mudou.",
    },
    network: {
      title: "Erro de rede",
      description: "Não foi possível contactar o servidor",
    },
    forbidden: {
      title: "Sem acesso",
      description: "É preciso a função de contador para anular faturas",
    },
    notFound: {
      title: "Não encontrada",
      description: "Fatura não encontrada",
    },
    conflict: {
      title: "Não é possível anular",
      description: "A fatura está aprovada, paga ou já anulada",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Há alterações não salvas",
    },
  },
  tags: {
    payment: "pagamento",
    bill: "fatura",
  },
  enums: {
    billStatus: {
      DRAFT: "Rascunho",
      RECEIVED: "Recebida",
      APPROVED: "Aprovada",
      PAID: "Paga",
      DISPUTED: "Em contestação",
      VOIDED: "Anulada",
    },
  },
};
