import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "pagamento", bill: "Conta a pagar", ap: "Contas a pagar" },
  post: {
    title: "Registrar pagamento",
    titleShort: "Registrar pagamento",
    description:
      "Marque uma conta aprovada como paga e faça o lançamento contábil do pagamento",
    billId: {
      label: "Conta a pagar",
      description: "Conta que você quer marcar como paga",
    },
    errors: {
      approvalPosting:
        "Registre o lançamento de aprovação desta conta antes de pagar.",
      paymentAccount:
        "Escolha uma conta bancária ou de caixa ativa desta empresa.",
      paymentPosting:
        "Confira a data do pagamento, a moeda da empresa e as contas do lançamento.",
      validation: {
        title: "Erro de validação",
        description: "Dados inválidos",
      },
      unauthorized: {
        title: "Entre na sua conta",
        description: "Entre na sua conta para registrar pagamentos",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso restrito a contadores e administradores",
      },
      conflict: {
        title: "Não é possível registrar o pagamento",
        description: "Só é possível marcar como pagas as contas aprovadas.",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível registrar o pagamento",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: { title: "Erro de rede", description: "Confira sua conexão" },
      notFound: {
        title: "Conta a pagar não encontrada",
        description: "Esta conta a pagar não existe",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações que ainda não salvou",
      },
    },
    success: { title: "Conta paga", description: "Conta marcada como paga" },
    response: {
      status: "Status",
      paidAt: "Pago em",
    },
    widget: {
      back: "Voltar",
      details: "Detalhes do pagamento",
      loadingBill: "Carregando conta…",
      retry: "Tentar de novo",
      submit: "Marcar como paga",
      paymentRecorded: "Pagamento registrado",
    },
  },
  enums: {
    billStatus: {
      DRAFT: "Rascunho",
      RECEIVED: "Recebida",
      APPROVED: "Aprovada",
      PAID: "Paga",
      DISPUTED: "Em contestação",
    },
  },
  accountNodeId: {
    label: "Conta bancária ou de caixa",
    description: "Deixe em branco para usar a conta padrão de pagamento.",
  },
  paidAt: {
    label: "Data do pagamento",
    description: "Data em que o pagamento foi feito",
    placeholder: "2024-01-31",
  },
};
