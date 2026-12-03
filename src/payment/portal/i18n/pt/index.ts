import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  success: {
    created: "Sessão do portal do cliente criada",
  },
  post: {
    title: "Portal do cliente",
    titleShort: "Portal do cliente",
    description:
      "Crie uma sessão no portal do cliente para gerenciar a cobrança",
    form: {
      title: "Configuração do portal",
      description: "Configure os parâmetros do portal do cliente",
    },
    returnUrl: {
      label: "URL de retorno",
      description: "URL para a qual você volta ao sair do portal",
      placeholder: "https://example.com/dashboard",
    },
    response: {
      success: "Sessão do portal criada",
      message: "Mensagem de status",
      customerPortalUrl: "URL do portal do cliente",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
      server: {
        detail: "Não foi possível abrir o portal de cobrança: {{error}}",
        portalNotConfigured:
          "O portal do cliente da Stripe ainda precisa ser configurado. Acesse https://dashboard.stripe.com/test/settings/billing/portal",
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
        noStripeCustomer:
          "Sua conta ainda não tem um cadastro de cliente na Stripe",
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Houve um conflito de dados",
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
};
