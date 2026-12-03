import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Stripe CLI",
  titleShort: "Stripe CLI",
  description: "Escute webhooks do Stripe no ambiente local.",
  category: "Integração de pagamentos",
  tags: {
    stripe: "Stripe",
    cli: "Linha de comando",
    webhook: "Webhook",
  },

  form: {
    title: "Stripe CLI",
    description:
      "Encaminhe eventos de webhook do Stripe para seu servidor local.",
    fields: {
      port: {
        label: "Porta",
        description: "Porta local para receber os webhooks (padrão: 3000)",
        placeholder: "3000",
      },
    },
  },

  status: {
    authenticated: "Autenticação concluída. Tudo pronto.",
    not_authenticated: "Sessão não autenticada. Execute 'stripe login'.",
    not_installed: "A Stripe CLI precisa ser instalada. {{instructions}}",
  },

  errors: {
    validation: {
      title: "Configuração inválida",
      description: "Confira a configuração da Stripe CLI e tente de novo.",
    },
    network: {
      title: "Erro de rede",
      description: "Não foi possível conectar ao Stripe.",
    },
    unauthorized: {
      title: "Acesso não autorizado",
      description: "Você não tem permissão para executar esta operação.",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Sua conta não tem permissão para executar esta operação.",
    },
    notFound: {
      title: "Não encontrado",
      description: "A Stripe CLI precisa ser instalada.",
    },
    serverError: {
      detail: "O listener da Stripe CLI falhou: {{error}}",
      title: "Erro no servidor",
      description: "Ocorreu um erro ao executar o listener do Stripe.",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado",
    },
    customerRetrievalFailed: {
      detail:
        "Não foi possível carregar seu cadastro de cliente no Stripe: {{error}} (usuário {{userId}})",
      title: "Falha ao consultar cliente",
      description: "Não foi possível consultar os dados do cliente no Stripe.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações de configuração não salvas.",
    },
    conflict: {
      title: "Conflito de operações",
      description: "Já há outra operação do Stripe em andamento.",
    },
    execution_failed: "A operação da Stripe CLI falhou.",
    userNotFound: {
      detail: "Nenhuma conta encontrada para o usuário {{userId}}",
      title: "Usuário não encontrado",
      description: "Não encontramos o usuário informado.",
    },
    customerCreationFailed: {
      detail:
        "Não foi possível criar seu cadastro de cliente no Stripe: {{error}} (usuário {{userId}})",
      title: "Falha ao cadastrar cliente",
      description: "Não foi possível cadastrar o cliente no Stripe.",
    },
    checkoutUnavailable: {
      detail:
        "O pagamento com cartão está fora do ar do nosso lado. Já recebemos o alerta e estamos resolvendo. Tente de novo mais tarde.",
    },
    checkoutCreationFailed: {
      detail: "Não deu para abrir a página de pagamento: {{error}}",
      title: "Falha ao abrir o pagamento",
      description: "Não foi possível criar a sessão de pagamento no Stripe.",
    },
    webhookVerificationFailed: {
      detail: "Não foi possível verificar o webhook do Stripe: {{error}}",
      title: "Falha na verificação do webhook",
      description: "Não foi possível verificar a assinatura do webhook.",
    },
    subscriptionRetrievalFailed: {
      detail: "Não foi possível carregar a assinatura do Stripe: {{error}}",
      title: "Falha ao consultar assinatura",
      description: "Não foi possível consultar a assinatura no Stripe.",
    },
    subscriptionCancellationFailed: {
      detail: "Não foi possível cancelar a assinatura: {{error}}",
      title: "Falha ao cancelar assinatura",
      description: "Não foi possível cancelar a assinatura no Stripe.",
    },
    priceCreationFailed: {
      detail:
        "Não foi possível criar o preço no Stripe: {{error}} (produto {{productId}})",
      title: "Falha ao criar preço",
      description: "Não foi possível criar o preço no Stripe.",
    },
    notConfigured: {
      title: "Stripe sem configuração",
      description: "Defina STRIPE_SECRET_KEY no seu arquivo .env",
    },
    stripeCliNotInstalled: "A Stripe CLI precisa ser instalada.",
    listenerFailed:
      "Não foi possível iniciar o listener de webhooks do Stripe.",
  },

  success: {
    title: "Listener iniciado",
    description: "A Stripe CLI está escutando webhooks.",
  },
};
