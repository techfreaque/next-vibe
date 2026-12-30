import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  anomalyMail: {
    member: "Segunda assinatura Whop na mesma conta ({{amount}})",
    checkoutTwice: "Mesmo checkout da Whop pago duas vezes ({{amount}})",
    sameCheckout:
      "O mesmo checkout da Whop foi pago novamente e iniciou uma segunda assinatura.",
    activePlan:
      "Uma segunda assinatura Whop foi paga em uma conta que já tinha um plano ativo.",
    untrackedRenewal:
      "A Whop voltou a cobrar uma assinatura que não consta no plano atual.",
    packIntro:
      "A Whop recebeu dois pagamentos pelo mesmo checkout. O segundo gerou créditos próprios.",
    account: "Conta",
    primary: "Assinatura atual",
    extra: "Assinatura adicional",
    payment: "Pagamento",
    checkout: "Checkout",
    credits: "Créditos pela assinatura adicional",
    renewal: "Renovação automática",
    untracked: "Decida na Whop",
    stopped: "Desativada ao fim do período",
    stopFailed: "Falha ao desativar. Cancele na Whop.",
    failed: "Checkouts com falha em {{hours}} h",
    risk: "Antes de manter o pagamento, verifique se houve testes de cartões.",
    action:
      "Decida na Whop se mantém ou reembolsa o pagamento adicional. A confirmação do reembolso estorna os créditos correspondentes.",
    first: "Primeiro pagamento",
    second: "Segundo pagamento",
    unknown: "Sem informação",
  },
  reviewMail: {
    methodsSubject: "Risco elevado na conta {{id}}",
    methodsIntro:
      "Foram tentados vários métodos de pagamento em {{minutes}} minutos. Confira as tentativas e o histórico da conta.",
    earlierPayments: "Compras pagas anteriores",
    method: "Forma de pagamento",
    action: "O que fazer",
    decide: "Abra a análise e decida que pagamentos manter ou reembolsar.",
    verifyOutcome:
      "Abra o dossiê do pagamento e confira o resultado registrado.",
    reviewList: "Pagamentos a analisar",
    automaticRefunds: "Reembolsos automáticos",
    amount: "Montante",
    account: "Conta",
    dossier: "Histórico da conta",
    payment: "Pagamento",
    risk: "Risco",
    signals: "Sinais",
    refund: "Reembolso",
    clearSubject: "Pagamento {{id}} aguarda decisão de reembolso",
    clearIntro:
      "Uma regra antifraude sinalizou este pagamento com cartão já capturado para análise manual. Nenhum reembolso foi emitido.",
    issuer: "Emissor do cartão",
    case: "Caso na Central de Resolução",
    flaggedSubject:
      "{{source}} sinalizou {{id}}. Pagamentos abertos: {{count}}",
    flaggedIntro: "{{source}} sinalizou o pagamento {{id}}.",
    noReason: "Motivo não informado",
    started:
      "Foi iniciado um reembolso preventivo para estes pagamentos da mesma conta. Cada confirmação será enviada por e-mail separadamente.",
    failed:
      "Não foi possível iniciar o reembolso preventivo destes pagamentos da mesma conta. Faça o reembolso manualmente.",
    pending: "Estes pagamentos aguardam uma decisão de reembolso.",
    manual: "Para reembolsar manualmente, execute um comando por conta:",
  },
  // Import sub-domain translations
  checkout: {
    // Main checkout titles and descriptions
    title: "Criar sessão de pagamento da assinatura",
    description: "Abra uma sessão da Stripe para pagar a assinatura",
    category: "Assinatura",

    // Tags
    tags: {
      subscription: "assinatura",
      checkout: "checkout",
      stripe: "stripe",
    },

    // Form configuration
    form: {
      title: "Configuração do checkout",
      description: "Defina os parâmetros da sessão de checkout",
      fields: {
        planId: {
          label: "Plano de assinatura",
          description: "Selecione o plano de assinatura",
          placeholder: "Escolha um plano",
        },
        billingInterval: {
          label: "Frequência de cobrança",
          description: "Selecione a frequência da cobrança",
          placeholder: "Escolha quando pagar",
        },
        provider: {
          label: "Provedor de pagamento",
          description: "Escolha como você quer pagar",
          placeholder: "Selecione o provedor de pagamento",
        },
        metadata: {
          label: "Metadados",
          description: "Metadados adicionais da sessão de checkout",
          placeholder: "Insira os metadados em JSON",
        },
      },
    },

    // Response fields
    response: {
      success: "Sessão de checkout criada",
      sessionId: "ID da sessão da Stripe",
      checkoutUrl: "URL do checkout",
      message: "Mensagem de status",
    },

    // Error types
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
      network: {
        title: "Erro de rede",
        description: "Falha na conexão com a rede",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Entre na sua conta para continuar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem acesso",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso",
      },
      serverError: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Os dados estão em conflito",
      },
    },

    // Success types
    success: {
      title: "Sucesso",
      description: "Sessão de checkout criada",
    },

    // POST endpoint specific translations
    post: {
      title: "Criar sessão de checkout",
      description: "Abra uma nova sessão para pagar a assinatura",
      form: {
        title: "Configuração da sessão de checkout",
        description: "Defina os parâmetros da sessão de checkout",
      },
      response: {
        title: "Resposta do checkout",
        description: "Dados retornados pela sessão de checkout",
      },
      errors: {
        alreadySubscribed: {
          title: "Assinatura já ativa",
          description: "Você já tem uma assinatura ativa",
        },
        validation: {
          title: "Erro de validação",
          description: "Parâmetros de checkout inválidos",
          reason: {
            enterpriseCustomPricing:
              "O plano ENTERPRISE exige um preço personalizado",
          },
        },
        network: {
          title: "Erro de rede",
          description: "Falha na conexão com a rede",
        },
        unauthorized: {
          title: "Autenticação necessária",
          description: "Entre na sua conta para continuar",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem acesso",
        },
        notFound: {
          title: "Não encontrado",
          description: "Não encontramos a sessão de checkout",
        },
        server: {
          title: "Erro no servidor",
          description: "Ocorreu um erro interno no servidor",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro desconhecido",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações que ainda não salvou",
        },
        conflict: {
          title: "Conflito",
          description: "Os dados estão em conflito",
        },
      },
      success: {
        title: "Sucesso",
        description: "Sessão de checkout criada",
      },
    },

    // General error message
    error: "Não foi possível concluir o checkout",

    // Subscription plan labels
    plans: {
      starter: {
        title: "Starter",
      },
    },

    // Billing interval labels
    billing: {
      monthly: "Mensal",
      yearly: "Anual",
    },
  },
  invoice: {
    category: "Cobrança",
    tags: {
      payment: "pagamento",
      invoice: "fatura",
      transactions: "transações",
    },
    defaultItem: "Item da fatura",
    success: {
      created: "Fatura criada",
    },
    post: {
      title: "Fatura",
      description: "Endpoint de faturas",
      form: {
        title: "Configuração da fatura",
        description: "Defina os parâmetros da fatura",
      },
      response: {
        success: "Fatura criada",
        message: "Mensagem de status",
        invoice: {
          title: "Detalhes da fatura",
          description: "Dados da fatura gerada",
          id: "ID da fatura",
          userId: "ID do usuário",
          stripeInvoiceId: "ID da fatura na Stripe",
          invoiceNumber: "Número da fatura",
          amount: "Valor",
          currency: "Moeda",
          status: "Status",
          invoiceUrl: "URL da fatura",
          invoicePdf: "PDF da fatura",
          dueDate: "Vencimento",
          paidAt: "Data do pagamento",
          createdAt: "Data de criação",
          updatedAt: "Data de atualização",
        },
      },
      errors: {
        unauthorized: {
          title: "Autenticação necessária",
          description: "Entre na sua conta para continuar",
        },
        validation: {
          title: "Erro de validação",
          description: "Parâmetros da solicitação inválidos",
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
          description: "Você não tem acesso",
        },
        notFound: {
          title: "Não encontrado",
          description: "Não encontramos o recurso",
        },
        conflict: {
          title: "Conflito",
          description: "Os dados estão em conflito",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Há alterações não salvas",
        },
      },
      success: {
        title: "Sucesso",
        description: "Operação concluída",
      },
      widget: {
        back: "Voltar",
      },
    },
    customerId: {
      label: "ID do cliente",
      description: "Identificador do cliente na Stripe",
      placeholder: "Insira o ID do cliente",
    },
    amount: {
      label: "Valor",
      description: "Valor da fatura",
      placeholder: "Insira o valor",
    },
    currency: {
      label: "Moeda",
      description: "Código da moeda",
      placeholder: "Selecione a moeda",
      usd: "Dólar americano (USD)",
      eur: "Euro (EUR)",
      pln: "Zlóti polonês (PLN)",
    },
    description: {
      label: "Descrição",
      description: "Descrição da fatura",
      placeholder: "Insira a descrição",
    },
    dueDate: {
      label: "Vencimento",
      description: "Data de vencimento do pagamento",
      placeholder: "Selecione a data de vencimento",
    },
    metadata: {
      label: "Metadados",
      description: "Metadados adicionais",
      placeholder: "Insira os metadados em JSON",
    },
  },
  portal: {
    success: {
      created: "Sessão do portal do cliente criada",
    },
    post: {
      title: "Portal do cliente",
      description:
        "Abra uma sessão no portal do cliente para gerenciar cobranças",
      form: {
        title: "Configuração do portal",
        description: "Defina os parâmetros do portal do cliente",
      },
      returnUrl: {
        label: "URL de retorno",
        description: "Endereço de destino ao sair do portal",
        placeholder: "https://example.com/dashboard",
      },
      response: {
        success: "Sessão do portal criada",
        message: "Mensagem de status",
        customerPortalUrl: "URL do portal do cliente",
      },
      errors: {
        unauthorized: {
          title: "Autenticação necessária",
          description: "Entre na sua conta para continuar",
        },
        validation: {
          title: "Erro de validação",
          description: "Parâmetros da solicitação inválidos",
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
          description: "Você não tem acesso",
        },
        notFound: {
          title: "Não encontrado",
          description: "Não encontramos o recurso",
        },
        conflict: {
          title: "Conflito",
          description: "Os dados estão em conflito",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Há alterações não salvas",
        },
      },
      success: {
        title: "Sucesso",
        description: "Operação concluída",
      },
    },
  },
  refund: {
    title: "Processar reembolso",
    description: "Processe o reembolso de uma transação",
    category: "Reembolsos",

    tags: {
      refund: "reembolso",
      transaction: "transação",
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
          placeholder: "Insira o ID da transação",
        },
        amount: {
          label: "Valor do reembolso",
          description:
            "Valor a reembolsar. Deixe em branco para devolver o valor total.",
          placeholder: "Insira o valor",
        },
        reason: {
          label: "Motivo do reembolso",
          description: "Informe por que o pagamento será reembolsado",
          placeholder: "Insira o motivo",
        },
        metadata: {
          label: "Metadados",
          description: "Metadados adicionais do reembolso",
          placeholder: "Insira os metadados em JSON",
        },
      },
    },

    post: {
      title: "Processar reembolso",
      description: "Processe o reembolso de um pagamento",
      response: {
        success: "Reembolso processado",
        message: "Mensagem de status",
        refund: {
          title: "Detalhes do reembolso",
          description: "Dados do reembolso processado",
          id: "ID do reembolso",
          userId: "ID do usuário",
          transactionId: "ID da transação",
          stripeRefundId: "ID do reembolso na Stripe",
          amount: "Valor do reembolso",
          currency: "Moeda",
          status: "Status do reembolso",
          reason: "Motivo do reembolso",
          createdAt: "Data de criação",
          updatedAt: "Data de atualização",
        },
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Parâmetros de reembolso inválidos",
        },
        unauthorized: {
          title: "Autenticação necessária",
          description: "Entre na sua conta para continuar",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Permissão negada",
        },
        notFound: {
          title: "Não encontrado",
          description: "Não encontramos a transação",
        },
        server: {
          title: "Erro no servidor",
          description: "Ocorreu um erro interno no servidor",
        },
        network: {
          title: "Erro de rede",
          description: "Falha na conexão com a rede",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        conflict: {
          title: "Conflito",
          description: "Há um conflito no reembolso",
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
  },
  providers: {
    stripe: {
      title: "Integração com a CLI da Stripe",
      description: "Gerencie operações da CLI da Stripe e a escuta de webhooks",
      category: "Integração de pagamentos",
      tags: {
        stripe: "Stripe",
        cli: "Linha de comando",
        webhook: "Webhook",
      },

      operations: {
        check: "Verificar instalação",
        install: "Instalar a CLI da Stripe",
        listen: "Começar a escutar webhooks",
        login: "Entrar na Stripe",
        status: "Consultar status",
      },

      form: {
        title: "Configuração da CLI da Stripe",
        description: "Configure as operações da CLI da Stripe e os webhooks",
        fields: {
          operation: {
            label: "Tipo de operação",
            description:
              "Selecione a operação da CLI da Stripe que você quer executar",
            placeholder: "Escolha uma operação…",
          },
          port: {
            label: "Número da porta",
            description: "Porta para encaminhar webhooks (1000-65535)",
            placeholder: "4242",
          },
          events: {
            label: "Eventos de webhook",
            description:
              "Selecione os eventos da Stripe que você quer monitorar",
            placeholder: "Selecione os eventos a monitorar…",
            paymentIntentSucceeded: "Intenção de pagamento concluída",
            paymentIntentFailed: "Falha na intenção de pagamento",
            subscriptionCreated: "Assinatura criada",
            subscriptionUpdated: "Assinatura atualizada",
            invoicePaymentSucceeded: "Fatura paga",
            invoicePaymentFailed: "Falha no pagamento da fatura",
          },
          forwardTo: {
            label: "Encaminhar para a URL",
            description: "Endpoint local que recebe os eventos de webhook",
            placeholder: "localhost:3000/api/webhooks/stripe",
          },
          skipSslVerify: {
            label: "Ignorar verificação SSL",
            description:
              "Ignore a verificação do certificado SSL no ambiente de desenvolvimento",
          },
        },
      },

      response: {
        success: "Operação concluída",
        installed: "Status da instalação da CLI da Stripe",
        version: "Versão instalada da CLI da Stripe",
        status: "Status atual da operação",
        output: "Saída e logs do comando",
        instructions: "Instruções para continuar",
        webhookEndpoint: "URL do endpoint de webhook",
      },

      login: {
        instructions:
          "Para entrar na sua conta Stripe, execute 'stripe login' no terminal e siga as instruções.",
      },

      status: {
        authenticated: "Sessão autenticada e pronta para uso",
        not_authenticated: "Para autenticar, execute 'stripe login'",
        not_installed: "A CLI da Stripe ainda não está instalada",
      },

      errors: {
        validation: {
          title: "Configuração inválida",
          description:
            "Confira a configuração da CLI da Stripe e tente de novo",
        },
        network: {
          title: "Erro de rede",
          description: "Não foi possível conectar aos serviços da Stripe",
        },
        unauthorized: {
          title: "Autenticação necessária",
          description: "Você não tem permissão para executar esta operação",
        },
        forbidden: {
          title: "Você não tem acesso",
          description: "Sua conta não tem acesso a esta operação",
        },
        notFound: {
          title: "Não encontramos o recurso",
          description: "Não encontramos o recurso solicitado na Stripe",
        },
        serverError: {
          title: "Erro no servidor",
          description: "Ocorreu um erro ao processar a operação da Stripe",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado na CLI da Stripe",
        },
        customerRetrievalFailed: {
          title: "Erro ao consultar cliente",
          description:
            "Não foi possível consultar os dados do cliente na Stripe",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description:
            "Há alterações na configuração que você ainda não salvou",
        },
        conflict: {
          title: "Conflito entre operações",
          description: "Outra operação da Stripe está em andamento",
        },
        execution_failed:
          "Não foi possível executar a operação da CLI da Stripe",
        userNotFound: {
          title: "Usuário não encontrado",
          description: "Não encontramos o usuário informado",
        },
        customerCreationFailed: {
          title: "Erro ao criar cliente",
          description: "Não foi possível criar o cliente na Stripe",
        },
        checkoutCreationFailed: {
          title: "Erro ao criar checkout",
          description: "Não foi possível criar a sessão de checkout na Stripe",
        },
        webhookVerificationFailed: {
          title: "Erro ao verificar webhook",
          description: "Não foi possível verificar a assinatura do webhook",
        },
        subscriptionRetrievalFailed: {
          title: "Erro ao consultar assinatura",
          description: "Não foi possível consultar a assinatura na Stripe",
        },
        subscriptionCancellationFailed: {
          title: "Erro ao cancelar assinatura",
          description: "Não foi possível cancelar a assinatura na Stripe",
        },
        priceCreationFailed: {
          title: "Erro ao criar preço",
          description: "Não foi possível criar o preço na Stripe",
        },
        notConfigured: {
          title: "Stripe sem configuração",
          description:
            "Para configurar a Stripe, defina STRIPE_SECRET_KEY no arquivo .env",
        },
        stripeCliNotInstalled: "A CLI da Stripe ainda não está instalada",
        listenerFailed:
          "Não foi possível iniciar a escuta dos webhooks da Stripe",
      },

      success: {
        title: "Operação concluída",
        description: "Operação da CLI da Stripe concluída",
      },

      installInstructions: {
        documentation:
          "Siga a documentação oficial para instalar a CLI da Stripe em https://docs.stripe.com/stripe-cli",
        quickInstallation: "Opções de instalação rápida",
        macOS: {
          title: "macOS com Homebrew",
          command: "brew install stripe/stripe-cli/stripe",
        },
        linux: {
          title: "Linux com gerenciador de pacotes",
          debian: {
            title: "Debian/Ubuntu",
          },
          fedora: {
            title: "CentOS/RHEL/Fedora",
          },
        },
        windows: {
          title: "Windows",
          scoop: {
            title: "Com Scoop",
          },
          github: {
            title: "Ou baixe direto da página de versões no GitHub",
            url: "https://github.com/stripe/stripe-cli/releases",
          },
        },
        authentication: {
          title: "Depois de instalar, use o comando abaixo para entrar",
          command: "stripe login",
        },
      },
    },
    nowpayments: {
      name: "NOWPayments",
      description:
        "Provedor de pagamentos em criptomoedas com suporte a assinaturas",

      cli: {
        post: {
          title: "CLI da NOWPayments",
          description: "Gerencie o túnel de webhooks da NOWPayments com ngrok",
          category: "Pagamento",
          tags: {
            nowpayments: "NOWPayments",
            cli: "CLI",
            webhook: "Webhook",
          },
          operations: {
            check: "Verificar",
            install: "Instalar",
            tunnel: "Túnel",
            status: "Status",
          },
          form: {
            title: "Operações da CLI da NOWPayments",
            description:
              "Configure e gerencie o túnel do ngrok para webhooks da NOWPayments",
            fields: {
              operation: {
                label: "Operação",
                description: "Selecione a operação que você quer executar",
                placeholder: "Escolha uma operação",
              },
              port: {
                label: "Porta",
                description: "Porta local do túnel. A porta padrão é 3000.",
                placeholder: "3000",
              },
            },
          },
          errors: {
            validationFailed: {
              title: "Erro de validação",
              description: "Operação ou parâmetros inválidos",
            },
            networkError: {
              title: "Erro de rede",
              description: "Falha na conexão com a rede",
            },
            unauthorized: {
              title: "Autenticação necessária",
              description: "Entre na sua conta para continuar",
            },
            forbidden: {
              title: "Acesso negado",
              description: "Acesso negado",
            },
            notFound: {
              title: "Não encontrado",
              description: "Não encontramos o recurso",
            },
            serverError: {
              title: "Erro no servidor",
              description: "Não foi possível executar a operação",
            },
            unknownError: {
              title: "Erro desconhecido",
              description: "Ocorreu um erro desconhecido",
            },
            unsavedChanges: {
              title: "Alterações não salvas",
              description: "Há alterações não salvas",
            },
            conflict: {
              title: "Conflito",
              description: "Conflito de recursos",
            },
          },
          response: {
            title: "Resposta",
            description: "Resultado da operação",
            fields: {
              success: "Sucesso",
              installed: "Instalado",
              version: "Versão",
              status: "Status",
              output: "Saída",
              instructions: "Instruções",
              tunnelUrl: "URL do túnel",
              webhookUrl: "URL do webhook",
            },
          },
          success: {
            title: "Sucesso",
            description: "Operação concluída",
          },
        },
      },

      errors: {
        userNotFound: {
          title: "Usuário não encontrado",
          description: "Não encontramos o usuário informado",
        },
        customerCreationFailed: {
          title: "Erro ao criar cliente",
          description:
            "Não foi possível confirmar ou criar o cliente na NOWPayments ({error})",
        },
        productNotFound: {
          title: "Produto não encontrado",
          description: "Não encontramos o produto {productId}",
        },
        userEmailRequired: {
          title: "E-mail do usuário obrigatório",
          description:
            "Para criar assinaturas, informe o e-mail do usuário {userId}",
        },
        checkoutCreationFailed: {
          title: "Erro ao criar checkout",
          description:
            "Não foi possível criar a sessão de checkout na NOWPayments ({error})",
        },
        invoiceCreationFailed: {
          title: "Erro ao criar fatura",
          description:
            "Não foi possível criar a fatura na NOWPayments ({error})",
        },
        invalidApiKey: {
          title: "Chave de API inválida",
          description:
            "A chave de API da NOWPayments é inválida. Confira a configuração e use uma chave válida de https://nowpayments.io/app/dashboard",
        },
        planCreationFailed: {
          title: "Erro ao criar plano",
          description:
            "Não foi possível criar o plano de assinatura na NOWPayments ({error})",
        },
        subscriptionCreationFailed: {
          title: "Erro ao criar assinatura",
          description:
            "Não foi possível criar a assinatura na NOWPayments ({error})",
        },
        subscriptionRetrievalFailed: {
          title: "Erro ao consultar assinatura",
          description:
            "Não foi possível consultar a assinatura na NOWPayments ({error})",
        },
        subscriptionCancellationFailed: {
          title: "Erro ao cancelar assinatura",
          description:
            "Não foi possível cancelar a assinatura na NOWPayments ({error})",
        },
        subscriptionListFailed: {
          title: "Erro ao listar assinaturas",
          description:
            "Não foi possível listar as assinaturas na NOWPayments ({error})",
        },
        notConfigured: {
          title: "NOWPayments sem configuração",
          description:
            "Para configurar a NOWPayments, defina NOWPAYMENTS_API_KEY e NOWPAYMENTS_IPN_SECRET no arquivo .env",
        },
        webhookVerificationFailed: {
          title: "Erro ao verificar webhook",
          description:
            "Não foi possível verificar a assinatura do webhook da NOWPayments ({error})",
        },
        paymentStatusFailed: {
          title: "Erro ao consultar status do pagamento",
          description:
            "Não foi possível consultar o status do pagamento na NOWPayments ({error})",
        },
      },

      success: {
        invoiceCreated: {
          title: "Fatura criada",
          description: "Fatura criada na NOWPayments",
        },
        webhookVerified: {
          title: "Webhook verificado",
          description: "Webhook da NOWPayments verificado",
        },
        paymentStatusRetrieved: {
          title: "Status do pagamento consultado",
          description: "Status do pagamento consultado na NOWPayments",
        },
      },
    },
  },

  // Main payment domain
  category: "Cobrança",

  // Main form configuration
  form: {
    title: "Configuração do pagamento",
    description: "Defina os parâmetros de pagamento",
  },

  // Tags
  tags: {
    payment: "pagamento",
    stripe: "stripe",
    checkout: "checkout",
    list: "lista",
    transactions: "transações",
    info: "informações",
  },

  // Create payment endpoint
  create: {
    title: "Criar sessão de pagamento",
    titleShort: "Criar sessão",
    description: "Abra uma nova sessão de pagamento com a Stripe",
    form: {
      title: "Configuração do pagamento",
      description: "Defina os parâmetros da sessão de pagamento",
    },
    paymentMethodTypes: {
      label: "Formas de pagamento",
      description: "Selecione as formas de pagamento aceitas",
    },
    successUrl: {
      label: "URL de confirmação",
      description: "Endereço de destino após a confirmação do pagamento",
      placeholder: "https://example.com/success",
    },
    cancelUrl: {
      label: "URL de cancelamento",
      description: "Endereço de destino se o pagamento for cancelado",
      placeholder: "https://example.com/cancel",
    },
    customerEmail: {
      label: "E-mail do cliente",
      description: "Endereço de e-mail do cliente para o pagamento",
      placeholder: "customer@example.com",
    },
    response: {
      success: "Sessão de pagamento criada",
      sessionId: "ID da sessão da Stripe",
      sessionUrl: "URL da sessão da Stripe",
      checkoutUrl: "URL do checkout",
      message: "Mensagem de status",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de pagamento inválidos",
      },
      internal: {
        title: "Erro interno",
        description: "Ocorreu um erro interno",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Entre na sua conta para continuar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Permissão negada",
      },
      notFound: {
        detail: "Não encontramos uma conta para o usuário {{userId}}",
        title: "Não encontrado",
        description: "Não encontramos a sessão de pagamento",
      },
      server: {
        detail: "Não foi possível criar a sessão de pagamento ({{error}})",
        stripeNotConfigured:
          "Para configurar a Stripe, adicione STRIPE_SECRET_KEY ao ambiente.",
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      network: {
        title: "Erro de rede",
        description: "Falha na conexão com a rede",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Há um conflito no pagamento",
      },
    },
    success: {
      title: "Sucesso",
      description: "Sessão de pagamento criada",
      message: "Sessão de pagamento criada",
    },
  },

  // Get payment endpoint
  get: {
    title: "Seus pagamentos",
    titleShort: "Pagamentos",
    description: "Veja até dez pagamentos recentes da sua conta.",
    summary: {
      empty: "Você ainda não tem pagamentos",
      emptyDescription: "Seus pagamentos vão aparecer aqui.",
      loading: "Carregando seus pagamentos…",
      error: "Não foi possível carregar seus pagamentos",
      retry: "Tentar de novo",
      amountUnavailable: "Valor indisponível",
    },
    form: {
      title: "Consulta de pagamentos",
      description: "Consulte os dados de pagamento",
    },
    response: {
      success: "Dados de pagamento consultados",
      sessionUrl: "URL da sessão de pagamento",
      sessionId: "ID da sessão de pagamento",
      message: "Mensagem de status",
      transactions: "Transações de pagamento",
      paymentMethods: "Formas de pagamento",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de consulta inválidos",
      },
      internal: {
        title: "Erro interno",
        description: "Ocorreu um erro interno",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Entre na sua conta para continuar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Permissão negada",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos os dados de pagamento",
      },
      server: {
        detail: "Não foi possível carregar seus dados de pagamento ({{error}})",
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      network: {
        title: "Erro de rede",
        description: "Falha na conexão com a rede",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Há um conflito no pagamento",
      },
    },
    success: {
      title: "Sucesso",
      description: "Dados de pagamento consultados",
    },
  },

  // Top-level error handling
  errors: {
    validation: {
      title: "Erro de validação",
      description: "Parâmetros de pagamento inválidos",
    },
    notFound: {
      title: "Não encontrado",
      description: "Não encontramos o pagamento",
    },
    unauthorized: {
      signInRequired: "Entre na sua conta para gerenciar pagamentos",
      title: "Autenticação necessária",
      description: "Entre na sua conta para continuar",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Permissão negada",
    },
    server: {
      detail: "Não foi possível processar o webhook de pagamento ({{error}})",
      title: "Erro no servidor",
      description: "Ocorreu um erro interno no servidor",
    },
    network: {
      title: "Erro de rede",
      description: "Falha na conexão com a rede",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Há alterações não salvas",
    },
    conflict: {
      title: "Conflito",
      description: "Há um conflito no pagamento",
    },
    notImplemented: {
      title: "Recurso indisponível",
      description:
        "A integração com este provedor de pagamento ainda não oferece esse recurso",
    },
    customerCreationFailed: "Não foi possível criar o cliente na Stripe",
    customerNotFound: "Não encontramos o cliente na Stripe",
    localMode:
      "Os pagamentos estão desativados no ambiente de desenvolvimento local.",
    webhookVerificationFailed:
      "Não foi possível verificar a assinatura do webhook ({{error}})",
  },

  // Top-level success
  success: {
    title: "Sucesso",
    description: "Operação concluída",
    sessionCreated: "Sessão de pagamento criada",
    infoRetrieved: "Dados de pagamento consultados",
  },

  // Field labels and descriptions
  amount: {
    label: "Valor",
    description: "Valor do pagamento na moeda informada",
    placeholder: "Insira o valor",
  },
  currency: {
    label: "Moeda",
    description: "Moeda do pagamento",
    placeholder: "Selecione a moeda",
    usd: "Dólar americano (USD)",
    eur: "Euro (EUR)",
    pln: "Zlóti polonês (PLN)",
  },
  mode: {
    label: "Modo de pagamento",
    description: "Tipo de sessão de pagamento",
    placeholder: "Selecione o modo de pagamento",
  },
  successUrl: {
    label: "URL de confirmação",
    description: "Endereço de destino após a confirmação do pagamento",
    placeholder: "https://example.com/success",
  },
  cancelUrl: {
    label: "URL de cancelamento",
    description: "Endereço de destino se o pagamento for cancelado",
    placeholder: "https://example.com/cancel",
  },
  metadata: {
    label: "Metadados",
    description: "Metadados adicionais da sessão de pagamento",
    placeholder: "Insira os metadados em JSON",
  },
  paymentId: {
    label: "ID do pagamento",
    description: "ID do pagamento que você quer consultar",
    placeholder: "Insira o ID do pagamento",
  },
  sessionId: {
    label: "ID da sessão",
    description: "ID da sessão da Stripe que você quer consultar",
    placeholder: "Insira o ID da sessão",
  },
  limit: {
    label: "Limite",
    description: "Número máximo de resultados",
    placeholder: "20",
  },
  offset: {
    label: "Deslocamento",
    description: "Quantos resultados pular",
    placeholder: "0",
  },
  priceId: {
    label: "ID do preço",
    description: "Identificador do preço do produto na Stripe",
    placeholder: "price_1234567890",
  },
  provider: {
    label: "Provedor de pagamento",
    description: "Escolha sua forma de pagamento",
    placeholder: "Selecione o provedor de pagamento",
  },

  // Enum translations
  enums: {
    paymentProvider: {
      stripe: "Stripe",
      nowpayments: "NOWPayments",
      whop: "Whop",
    },
    paymentStatus: {
      pending: "Pendente",
      processing: "Em processamento",
      succeeded: "Concluído",
      failed: "Falhou",
      canceled: "Cancelado",
      refunded: "Reembolsado",
      expired: "Expirado",
    },
    paymentMethodType: {
      card: "Cartão de crédito ou débito",
      bankTransfer: "Transferência bancária",
      paypal: "PayPal",
      applePay: "Apple Pay",
      googlePay: "Google Pay",
      sepaDebit: "Débito direto SEPA",
    },
    paymentIntentStatus: {
      requiresPaymentMethod: "Falta a forma de pagamento",
      requiresConfirmation: "Aguardando confirmação",
      requiresAction: "Ação necessária",
      processing: "Em processamento",
      requiresCapture: "Aguardando captura",
      canceled: "Cancelado",
      succeeded: "Concluído",
    },
    checkoutMode: {
      payment: "Pagamento",
      subscription: "Assinatura",
      setup: "Configuração",
    },
    refundStatus: {
      pending: "Pendente",
      succeeded: "Concluído",
      failed: "Falhou",
      canceled: "Cancelado",
    },
    disputeStatus: {
      warningNeedsResponse: "Alerta com resposta pendente",
      warningUnderReview: "Alerta em análise",
      warningClosed: "Alerta encerrado",
      needsResponse: "Aguardando resposta",
      underReview: "Em análise",
      chargeRefunded: "Cobrança reembolsada",
      won: "Ganha",
      lost: "Perdida",
    },
    invoiceStatus: {
      draft: "Rascunho",
      open: "Em aberto",
      paid: "Pago",
      void: "Anulada",
      uncollectible: "Incobrável",
    },
    taxStatus: {
      complete: "Concluído",
      failed: "Falhou",
      requiresLocation: "Localização obrigatória",
    },
    paymentInterval: {
      month: "Mensal",
      year: "Anual",
      one_time: "Pagamento único",
    },
    manualPaymentMethod: {
      cash: "Dinheiro",
      bankTransfer: "Transferência bancária",
      other: "Outro",
    },
    billStatus: {
      AWAITING_BANK: "Pago, aguardando o lançamento bancário",
      DRAFT: "Rascunho",
      RECEIVED: "Recebida",
      APPROVED: "Aprovada",
      PAID: "Pago",
      DISPUTED: "Contestada",
      VOIDED: "Anulada",
    },
    estimateStatus: {
      DRAFT: "Rascunho",
      SENT: "Enviado",
      ACCEPTED: "Aceito",
      DECLINED: "Recusado",
      EXPIRED: "Expirado",
      CONVERTED: "Convertido",
    },
  },
};
