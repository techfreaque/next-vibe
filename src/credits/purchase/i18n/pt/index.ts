import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    paymentProvider: {
      stripe: "Stripe",
      nowpayments: "NowPayments",
      whop: "Whop",
    },
  },
  post: {
    title: "Comprar créditos",
    titleShort: "Comprar créditos",
    description:
      "Crie uma sessão de pagamento no Stripe para comprar pacotes de créditos.",
    container: {
      title: "Comprar créditos",
      description: "Compre pacotes de créditos para usar recursos de IA.",
    },
    quantity: {
      label: "Quantidade",
      description: "Quantidade de pacotes de créditos para comprar (1 a 10)",
      placeholder: "Informe a quantidade (1 a 10)",
    },
    productId: {
      label: "Pacote de créditos",
      description: "Escolha o tamanho do pacote que você quer comprar.",
      placeholder: "Selecione um pacote",
    },
    prefillPaymentEmail: {
      label: "Preencher meu e-mail na página de pagamento",
      description:
        "Só para cripto e cartão via NOWPayments. Enviamos seu e-mail confirmado para a ChangeNOW, que opera essa página de pagamento, para você não precisar digitá-lo. Desligado, o campo fica vazio.",
    },
    provider: {
      label: "Forma de pagamento",
      description: "Escolha como você quer pagar pelo pacote de créditos.",
      placeholder: "Selecione um provedor de pagamento",
      stripe: "Cartão, PayPal e carteiras digitais",
      stripeDescription: "Cartão, PayPal, Apple Pay e Google Pay via Stripe",
      nowpayments: "Criptomoedas",
      nowpaymentsDescription:
        "Pague com Bitcoin, Ethereum e outras criptomoedas.",
      cryptoMinimumDisabled:
        "Para pagar com criptomoedas, compre pelo menos {{min}} pacotes.",
    },
    checkoutUrl: {
      content: "Link de pagamento",
    },
    sessionId: {
      content: "ID da sessão",
    },
    totalAmount: {
      content: "Valor total (em centavos)",
    },
    totalCredits: {
      content: "Total de créditos",
    },
    pack: {
      addPack: "Adicionar um pacote",
      removePack: "Remover um pacote",
      qtyCredits: "{{count}} créditos",
      title: "Pacote de créditos",
      description: "Recarregue seu plano com créditos que nunca expiram.",
      perPack: "/ pacote",
      features: {
        credits: "Inclui {{count}} créditos",
        expiry: "Os créditos nunca expiram",
        bestFor: "Some ao saldo mensal do seu plano",
      },
      planRequired: {
        title: "Créditos extras para assinantes",
        body: "Assine um plano e compre pacotes quando o saldo estiver baixo. Planos a partir de {{price}} por mês.",
        cta: "Ver planos",
      },
      logIn: "Entrar",
      signUp: "Criar conta",
      signInToBuy:
        "Crie uma conta grátis e assine um plano para adicionar pacotes de créditos.",
      totalSummary:
        "{{totalCredits}} créditos no total · {{totalPrice}} no total",
    },
    submit: {
      text: "Comprar pacote de créditos",
      loading: "Processando...",
    },
    redirecting: "Abrindo a página de pagamento...",
    openCheckout: "Abrir página de pagamento",
    backButton: {
      label: "Voltar",
    },
    submitButton: {
      label: "Comprar créditos",
      loadingText: "Processando...",
    },
    success: {
      title: "Sessão de pagamento criada",
      description: "A sessão de pagamento no Stripe está pronta.",
    },
    errors: {
      planRequired: {
        title: "É preciso ter um plano",
        description:
          "Pacotes adicionam créditos a um plano ativo. Escolha um plano para poder comprar pacotes quando quiser.",
      },
      validation: {
        title: "Erro de validação",
        description: "Quantidade inválida",
      },
      network: {
        title: "Erro de rede",
        description: "Falha na conexão de rede",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre para comprar créditos.",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para comprar créditos.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível criar a sessão de pagamento.",
        detail: "Não deu para abrir a página de pagamento: {{error}}",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas.",
      },
      conflict: {
        title: "Conflito",
        description: "Conflito de recursos",
      },
    },
  },
  errors: {
    userNotFound: {
      title: "Usuário não encontrado",
      description: "Não foi possível localizar a conta do usuário.",
    },
    checkoutFailed: {
      title: "Falha ao abrir o pagamento",
      description:
        "Não foi possível iniciar o pagamento da compra de créditos.",
    },
  },
};
