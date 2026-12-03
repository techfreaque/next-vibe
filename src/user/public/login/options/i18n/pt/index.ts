import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Usuários",

  title: "Opções de acesso",
  titleShort: "Opções de acesso",
  description: "Opções para configurar o acesso à conta",
  tag: "login-options",
  container: {
    title: "Configuração de acesso",
    description: "Defina como os usuários podem entrar",
  },
  fields: {
    email: {
      label: "Endereço de e-mail",
      description: "Digite seu e-mail",
      placeholder: "your@email.com",
    },
    allowPasswordAuth: {
      label: "Permitir acesso com senha",
      description: "Ative a autenticação por senha",
    },
    allowSocialAuth: {
      label: "Permitir acesso com conta externa",
      description: "Ative a autenticação com provedores externos",
    },
    maxAttempts: {
      label: "Limite de tentativas de acesso",
      description: "Número máximo de tentativas para entrar",
    },
    requireTwoFactor: {
      label: "Exigir autenticação em dois fatores",
      description: "Exija 2FA para entrar",
    },
    socialProviders: {
      label: "Provedores externos",
      description: "Provedores disponíveis para entrar com outra conta",
    },
    socialProvider: {
      title: "Provedor externo",
      description: "Configuração do provedor de autenticação externo",
      enabled: {
        label: "Ativado",
        description: "Indica se o provedor está ativo",
      },
      name: {
        label: "Nome do provedor",
        description: "Nome do provedor externo",
      },
      providers: {
        label: "Opções de provedor",
        description: "Provedores externos disponíveis",
      },
    },
  },
  response: {
    title: "Resultado da consulta de opções de acesso",
    description: "Opções de acesso disponíveis",
    success: {
      badge: "Sucesso",
    },
    message: {
      content: "Mensagem de status",
    },
    forUser: {
      content: "Endereço de e-mail",
    },
    loginMethods: {
      title: "Formas de entrar",
      description: "Métodos de autenticação disponíveis",
      password: {
        title: "Entrar com senha",
        description: "Autenticação padrão por senha",
        enabled: {
          badge: "Ativado",
        },
      },
      social: {
        title: "Entrar com conta externa",
        description: "Opções para entrar com uma conta externa",
        enabled: {
          badge: "Ativado",
        },
        providers: {
          item: {
            title: "Provedor externo",
            description: "Provedor de autenticação externo",
          },
          name: {
            content: "Nome do provedor",
          },
          id: {
            content: "ID do provedor",
          },
          enabled: {
            badge: "Disponível",
          },
          description: "Descrição do provedor",
        },
      },
    },
    security: {
      title: "Configurações de segurança",
      description: "Requisitos de segurança para entrar",
      maxAttempts: {
        content: "Limite de tentativas de acesso",
      },
      requireTwoFactor: {
        badge: "2FA obrigatório",
      },
    },
    recommendations: {
      item: "Forma recomendada de entrar",
    },
  },
  errors: {
    validation: {
      title: "Erro de validação",
      description: "Parâmetros da solicitação inválidos",
    },
    unauthorized: {
      title: "Não autorizado",
      description: "Entre para continuar",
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
      description: "Você não tem permissão para acessar este recurso",
    },
    notFound: {
      title: "Não encontrado",
      description: "Recurso não encontrado",
    },
    conflict: {
      title: "Conflito",
      description: "Houve um conflito de dados",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "As alterações não foram salvas",
    },
  },
  success: {
    title: "Sucesso",
    description: "Opções de acesso consultadas",
  },
  post: {
    title: "Opções de acesso",
    description: "Consulte as formas disponíveis de entrar",
    response: {
      title: "Resultado da consulta de opções de acesso",
      description: "Opções de acesso disponíveis",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Entre para continuar",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
    },
    success: {
      description: "Opções de acesso consultadas",
    },
  },
  enums: {
    socialProviders: {
      google: "Google",
      github: "GitHub",
      facebook: "Facebook",
    },
  },
  messages: {
    successMessage: "Opções de acesso consultadas",
    passwordAuthDescription: "Entre com seu e-mail e sua senha",
    socialAuthDescription: "Entre com uma das suas contas externas",
    continueWithProvider: "Continuar com {{provider}}",
    twoFactorRequired:
      "Autenticação em dois fatores obrigatória para sua segurança",
    standardSecurity: "Requisitos padrão de segurança",
    tryPasswordFirst: "Tente entrar com sua senha primeiro",
    useSocialLogin: "Entre com uma conta externa",
    socialLoginFaster:
      "Se é sua primeira vez aqui, entre mais rápido com uma conta que você já usa",
  },
};
