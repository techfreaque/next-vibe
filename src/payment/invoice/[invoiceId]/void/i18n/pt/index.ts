import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Faturamento",
  tags: {
    payment: "pagamento",
    invoice: "Fatura",
    ar: "Contas a receber",
  },
  post: {
    title: "Cancelar fatura",
    titleShort: "Cancelar fatura",
    description:
      "Cancele um rascunho ou uma fatura em aberto. Faturas pagas não podem ser canceladas. Se houver lançamento contábil, o sistema o estorna.",
    form: {
      title: "Cancelar fatura",
      description: "O cancelamento é definitivo.",
    },
    response: {
      success: "Fatura cancelada",
      message: "Mensagem de status",
    },
    errors: {
      openingItem:
        "Esta fatura veio da importação dos saldos de abertura. Reverta essa importação ou feche-a com uma nota de crédito ou um abatimento no recebimento.",
      appliedPayments:
        "Não é possível cancelar uma fatura com pagamentos ou créditos aplicados.",
      reversalPosting:
        "Confira o lançamento original e se há um período contábil aberto antes de cancelar.",
      unauthorized: {
        title: "Não autorizado",
        description: "É preciso entrar na conta",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros inválidos",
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
        title: "Cancelamento indisponível",
        description: "Faturas pagas não podem ser canceladas",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações que ainda não foram salvas",
      },
    },
    success: {
      title: "Sucesso",
      description: "Fatura cancelada",
    },
  },
  invoiceId: {
    label: "ID da fatura",
    description: "ID da fatura a cancelar",
    placeholder: "Informe o ID da fatura",
  },
  widget: {
    customerAfter:
      "O cliente não recebe e-mail nem um novo documento. Se tiver partilhado um link, este mostra que a fatura foi cancelada. Se já tiver enviado uma cópia, avise o cliente de que não precisa pagá-la.",
    invoice: "Fatura",
    total: "Total da fatura",
    customer: "Cliente",
    openInvoice: "Abrir fatura",
    retry: "Tentar de novo",
    loading: "Carregando fatura…",
    unavailable: "Fatura indisponível",
    reversal: "Um estorno com a data de hoje zera o saldo a receber.",
    cancelOnly: "O sistema vai cancelar a fatura.",
    ineligible:
      "Você só pode cancelar um rascunho ou uma fatura em aberto sem pagamentos nem créditos aplicados.",
    back: "Voltar",
    submit: "Cancelar fatura",
    warning: "O cancelamento da fatura é definitivo.",
    confirm: "Cancelar fatura",
    voided: "Fatura cancelada",
    backToList: "Voltar à lista de faturas",
  },
};
