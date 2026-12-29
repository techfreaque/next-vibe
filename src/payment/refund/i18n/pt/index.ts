import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  opsMail: {
    refunded: "Foi confirmado um reembolso de {{amount}}.",
    disputed: "Foi registada uma contestação de cartão no valor de {{amount}}.",
    action: "O que fazer",
    disputeNext: "Verifique a contestação e o prazo de resposta.",
    noticeNext: "Confirme se a pessoa recebeu a notificação.",
    done: "O reembolso ficou registado. Não é preciso fazer mais nada.",
    trigger: "Motivo",
    provider: "Prestador",
    amount: "Montante",
    fees: "Taxas de processamento iniciais retidas",
    disputeFees: "Taxas de alerta do emissor e de contestação",
    providerReason: "Motivo indicado pelo prestador",
    risk: "Risco",
    signals: "Sinais",
    hold: "Motivo da decisão de retenção",
    customerMail: "E-mail ao cliente",
    reference: "Referência",
    payment: "Pagamento",
    case: "Caso",
    dossier: "Ficha do caso",
    unavailable: "indisponível",
    none: "sem registo",
    issuerDispute: "contestação pelo emissor do cartão",
    manual: "reembolso preventivo pela administração",
    blockedCard:
      "reembolso automático após correspondência com uma conta associada a um cartão bloqueado",
    riskRule: "reembolso automático ao abrigo da regra de risco",
    issuerAlert: "reembolso automático após alerta do emissor",
    automatic: "reembolso automático pelo prestador",
    admin: "reembolso pela administração",
    duplicate:
      "reembolso automático de um pagamento duplicado após troca de cartão",
    standard: "reembolso pelo prestador",
    flagged:
      "Reembolso automático: o emissor ou o cliente sinalizou {{payment}} no centro de resolução",
    thisPayment: "este pagamento",
    otherPayment: "o pagamento {{id}} do mesmo cliente",
    sent: "enviado",
    pending: "pendente",
    unconfirmed: "não confirmado",
    providerUnknown: "entrega pelo prestador desconhecida",
    notSent: "não enviado",
  },
  title: "Revisar um reembolso",
  titleShort: "Reembolso",
  description:
    "Encontre um pagamento, escolha um reembolso parcial ou do saldo restante e confira antes de emitir.",
  category: "Reembolsos de pagamentos",

  tags: {
    refund: "Reembolso",
    transaction: "Transação",
  },

  success: {
    created: "Reembolso processado",
  },

  reason: {
    requestedByCustomer: "A pedido do cliente",
  },

  form: {
    title: "Formulário de reembolso",
    description: "Preencha os dados do reembolso",
    fields: {
      transactionId: {
        label: "ID da transação",
        description: "ID da transação a reembolsar",
        placeholder: "Digite o ID da transação",
      },
      amount: {
        label: "Valor do reembolso",
        description:
          "Valor opcional para reembolso parcial na moeda da transação",
        placeholder: "Digite o valor",
      },
      reason: {
        label: "Motivo do reembolso",
        description: "Motivo para reembolsar o pagamento",
        placeholder: "Digite o motivo",
      },
      confirmationId: {
        label: "ID de confirmação",
        description:
          "Sem resposta, repita o pedido com o mesmo ID: o reembolso sai uma única vez.",
      },
      metadata: {
        label: "Metadados",
        description: "Metadados adicionais do reembolso",
        placeholder: "Informe os metadados em JSON",
      },
    },
  },

  widget: {
    credits:
      "Os créditos disponíveis deste pagamento são retirados na proporção do reembolso. Os créditos já usados ficam registrados para revisão.",
    fee: "O provedor fica com a taxa de processamento original.",
    feeAmount: "O provedor retém a taxa original de {{amount}}.",
    endSubscription: "Encerrar esta assinatura agora",
    subscriptionEnds: "A assinatura termina imediatamente.",
    subscriptionStays: "A assinatura continua como está.",
    fullOnly:
      "O Whop pode devolver o saldo na moeda usada pelo cliente. Para reembolso parcial, as moedas do pagamento e da liquidação devem ser iguais.",
    cryptoManual:
      "Reembolse pagamentos NOWPayments manualmente. Registre a saída na nota de crédito com Reembolso de fatura (invoice-refund).",
    whopUnavailable:
      "O Whop não confirmou o reembolso. Consulte o pagamento antes de tentar novamente.",
    refundChanged:
      "O reembolso mudou ou continua pendente. Confira o pagamento e revise a solicitação.",
    whopUnclearStatus: "Resultado do reembolso incerto",
    whopUnclear:
      "A Whop ainda não confirmou se o reembolso foi emitido. Verifica o pagamento na Whop antes de continuar. Repetir este pedido apenas verifica o estado.",
    whopPending:
      "O Whop ainda precisa confirmar o reembolso. Verifique o status antes de emitir outro.",
    transactionDetails: "Transação registrada",
    customerEmail: "E-mail do cliente",
    customerId: "ID do cliente",
    originalAmount: "Cobrança original",
    chooseTransaction: "Buscar pagamento",
    enterTransaction:
      "Abra um pagamento em Transações para conferir a cobrança e o valor do reembolso.",
    transactionDate: "Data da cobrança",
    lookupLoading: "Carregando transação registrada",
    transactionMissing: "Transação não encontrada",
    lookupFailed: "Não foi possível carregar a transação",
    retryLookup: "Consultar de novo",
    amountExceedsCharge: "Informe um valor de até o saldo restante.",
    confirmAmount: "Valor a devolver {{amount}} ({{currency}}).",
    title: "Revisar um reembolso",
    amountHelp:
      "Informe o valor para um reembolso parcial. Para devolver o restante da cobrança, selecione Revisar saldo restante.",
    review: "Revisar reembolso parcial",
    reviewRemaining: "Revisar saldo restante",
    reasonRequired: "Informe o motivo do reembolso.",
    validPartialAmount: "Digite um valor positivo com até duas casas decimais.",
    confirmTitle: "Confirmar reembolso",
    confirmDescription:
      "Devolva o pagamento de {{email}} pelo meio de pagamento original.",
    confirm: "Emitir reembolso",
    cancel: "Cancelar",
  },

  post: {
    title: "Processar reembolso",
    description: "Processe o reembolso de um pagamento",
    response: {
      success: "Reembolso processado",
      message: "Mensagem de status",
      refund: {
        title: "Dados do reembolso",
        description: "Dados do reembolso processado",
        id: "ID do reembolso",
        userId: "ID do usuário",
        transactionId: "ID da transação",
        stripeRefundId: "ID do reembolso no Stripe",
        amount: "Valor do reembolso",
        currency: "Moeda",
        status: "Status do reembolso",
        reason: "Motivo do reembolso",
        createdAt: "Data de criação",
        updatedAt: "Data da última atualização",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de reembolso inválidos",
        ineligible: "Esta transação não pode ser reembolsada.",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Permissão negada",
      },
      notFound: {
        detail: "Nenhuma transação encontrada com o ID {{transactionId}}",
        title: "Não encontrado",
        description: "Transação não encontrada",
      },
      server: {
        detail: "Não foi possível processar o reembolso: {{error}}",
        noPaymentIntent:
          "Esta transação não tem um pagamento do Stripe vinculado e não pode ser reembolsada",
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      network: {
        title: "Erro de rede",
        description: "Erro na conexão de rede",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      conflict: {
        title: "Conflito",
        description: "Foi detectado um conflito no reembolso",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas",
      },
    },
    success: {
      title: "Sucesso",
      description: "Reembolso processado",
    },
  },
};
