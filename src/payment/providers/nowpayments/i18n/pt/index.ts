import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  name: "NOWPayments",
  description: "Provedor de pagamentos em criptomoedas que aceita assinaturas",

  cli: {
    post: {
      title: "CLI do NOWPayments",
      description: "Gerencia o túnel ngrok para webhooks do NOWPayments",
      category: "Pagamento",
      tags: {
        nowpayments: "NOWPayments",
        cli: "CLI",
        webhook: "Webhook",
      },
      operations: {
        check: "Verificar",
        install: "Instalar",
        tunnel: "Abrir túnel",
        status: "Status",
      },
      form: {
        title: "Operações da CLI do NOWPayments",
        description:
          "Configure e gerencie o túnel ngrok para webhooks do NOWPayments",
        fields: {
          operation: {
            label: "Operação",
            description: "Selecione a operação que você quer executar",
            placeholder: "Escolha uma operação",
          },
          port: {
            label: "Porta",
            description: "Porta local usada pelo túnel (padrão: 3000)",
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
          description: "Falha na conexão de rede",
        },
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação obrigatória",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Acesso negado",
        },
        notFound: {
          title: "Não encontrado",
          description: "Recurso não encontrado",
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
          description: "Conflito de recurso",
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
      detail: "Nenhuma conta encontrada para o usuário {{userId}}",
      title: "Usuário não encontrado",
      description: "O usuário informado não foi encontrado",
    },
    customerCreationFailed: {
      detail:
        "Não foi possível cadastrar você como cliente no NOWPayments: {{error}} (usuário {{userId}})",
      title: "Falha ao cadastrar cliente",
      description:
        "Não foi possível confirmar ou criar o cadastro do cliente no NOWPayments: {{error}}",
    },
    productNotFound: {
      detail: "Produto inexistente: {{productId}}",
      title: "Produto não encontrado",
      description: "O produto informado não foi encontrado: {{productId}}",
    },
    userEmailRequired: {
      title: "E-mail do usuário obrigatório",
      description: "A assinatura exige o e-mail do usuário {{userId}}",
    },
    checkoutCreationFailed: {
      detail:
        "Não foi possível iniciar o pagamento com criptomoedas: {{error}}",
      title: "Falha ao iniciar o pagamento",
      description:
        "Não foi possível criar a sessão de pagamento no NOWPayments: {{error}}",
    },
    invoiceCreationFailed: {
      detail: "Não foi possível criar a fatura no NOWPayments: {{error}}",
      title: "Falha ao criar fatura",
      description: "Não foi possível criar a fatura no NOWPayments: {{error}}",
    },
    invalidApiKey: {
      detail:
        "Chave de API do NOWPayments inválida. Confira NOWPAYMENTS_API_KEY no ambiente e valide a chave em https://nowpayments.io/app/dashboard",
      title: "Chave de API inválida",
      description:
        "Chave de API do NOWPayments inválida. Confira sua configuração e use uma chave válida de https://nowpayments.io/app/dashboard",
    },
    planCreationFailed: {
      title: "Falha ao criar plano",
      description:
        "Não foi possível criar o plano de assinatura no NOWPayments: {{error}}",
    },
    subscriptionCreationFailed: {
      title: "Falha ao criar assinatura",
      description:
        "Não foi possível criar a assinatura no NOWPayments: {{error}}",
    },
    subscriptionRetrievalFailed: {
      detail:
        "Não foi possível carregar a assinatura do NOWPayments: {{error}}",
      title: "Falha ao consultar assinatura",
      description:
        "Não foi possível consultar a assinatura do NOWPayments: {{error}}",
    },
    subscriptionCancellationFailed: {
      detail:
        "Não foi possível cancelar a assinatura no NOWPayments: {{error}}",
      title: "Falha ao cancelar assinatura",
      description:
        "Não foi possível cancelar a assinatura no NOWPayments: {{error}}",
    },
    subscriptionListFailed: {
      detail:
        "Não foi possível listar as assinaturas do NOWPayments: {{error}}",
      title: "Falha ao listar assinaturas",
      description:
        "Não foi possível listar as assinaturas do NOWPayments: {{error}}",
    },
    notConfigured: {
      title: "NOWPayments sem configuração",
      description:
        "Configure NOWPAYMENTS_API_KEY e NOWPAYMENTS_IPN_SECRET no arquivo .env para usar o NOWPayments",
    },
    webhookVerificationFailed: {
      detail: "Não foi possível verificar o webhook do NOWPayments: {{error}}",
      invalidSignature: "A assinatura do webhook não confere",
      title: "Falha ao verificar webhook",
      description:
        "Não foi possível verificar a assinatura do webhook do NOWPayments: {{error}}",
    },
    paymentStatusFailed: {
      detail:
        "Não foi possível consultar o status do pagamento no NOWPayments: {{error}}",
      title: "Falha ao consultar status do pagamento",
      description:
        "Não foi possível consultar o status do pagamento no NOWPayments: {{error}}",
    },
  },

  success: {
    invoiceCreated: {
      title: "Fatura criada",
      description: "A fatura foi criada no NOWPayments",
    },
    webhookVerified: {
      title: "Webhook verificado",
      description: "O webhook do NOWPayments foi verificado",
    },
    paymentStatusRetrieved: {
      title: "Status do pagamento consultado",
      description: "O status do pagamento foi consultado no NOWPayments",
    },
  },
};
