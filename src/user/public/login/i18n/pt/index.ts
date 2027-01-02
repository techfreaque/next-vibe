import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Usuários",
  title: "Bem-vindo de volta",
  titleShort: "Entrar",
  description: "Acesse modelos de IA sem censura e seu histórico de conversas.",
  accountIntro: "Entre com sua conta.",
  tag: "Autenticação",
  options: {
    category: "Usuários",

    title: "Opções de acesso",
    description: "Opções de configuração de acesso",
    tag: "login-options",
    container: {
      title: "Configuração de acesso",
      description: "Configure as opções e definições de entrada",
    },
    fields: {
      email: {
        label: "Endereço de e-mail",
        description: "Digite seu endereço de e-mail",
        placeholder: "voce@email.com",
      },
      allowPasswordAuth: {
        label: "Permitir entrada com senha",
        description: "Ativar autenticação por senha",
      },
      allowSocialAuth: {
        label: "Permitir entrada com conta social",
        description: "Ativar autenticação por provedores sociais",
      },
      maxAttempts: {
        label: "Máximo de tentativas de entrada",
        description: "Número máximo permitido de tentativas de entrada",
      },
      requireTwoFactor: {
        label: "Exigir autenticação em duas etapas",
        description: "Exigir 2FA para entrar na conta",
      },
      socialProviders: {
        label: "Provedores sociais",
        description: "Provedores disponíveis para autenticação social",
      },
      socialProvider: {
        title: "Provedor social",
        description: "Configuração do provedor de autenticação social",
        enabled: {
          label: "Ativo",
          description: "Indica se este provedor está ativo",
        },
        name: {
          label: "Nome do provedor",
          description: "Nome do provedor social",
        },
        providers: {
          label: "Opções de provedores",
          description: "Opções disponíveis de provedores sociais",
        },
      },
    },
    response: {
      title: "Resposta das opções de acesso",
      description: "Opções de configuração de acesso disponíveis",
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
        title: "Métodos de acesso",
        description: "Métodos de autenticação disponíveis",
        password: {
          title: "Entrada com senha",
          description: "Autenticação padrão com senha",
          enabled: {
            badge: "Ativo",
          },
        },
        social: {
          title: "Entrada social",
          description: "Opções de autenticação com redes sociais",
          enabled: {
            badge: "Ativo",
          },
          providers: {
            item: {
              title: "Provedor social",
              description: "Provedor de autenticação social",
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
        description: "Requisitos de segurança da autenticação",
        maxAttempts: {
          content: "Máximo de tentativas de entrada",
        },
        requireTwoFactor: {
          badge: "2FA obrigatório",
        },
      },
      recommendations: {
        item: "Opção de acesso recomendada",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de solicitação inválidos",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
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
        description: "Acesso proibido",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de dados",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "As alterações não foram salvas",
      },
    },
    success: {
      title: "Sucesso",
      description: "Opções de acesso carregadas com sucesso",
    },
    post: {
      title: "Opções de acesso",
      description: "Consultar opções de acesso disponíveis",
      response: {
        title: "Resposta das opções de acesso",
        description: "Opções de configuração de acesso disponíveis",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Parâmetros de solicitação inválidos",
        },
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação obrigatória",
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
        description: "Opções de acesso carregadas com sucesso",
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
      successMessage: "Opções de acesso carregadas com sucesso",
      passwordAuthDescription: "Entre com seu e-mail e senha",
      socialAuthDescription:
        "O acesso com conta social ainda não está disponível. Use e-mail e senha.",
      continueWithProvider: "Continuar com {{provider}}",
      twoFactorRequired: "Segurança reforçada: 2FA obrigatório",
      standardSecurity: "Requisitos padrão de segurança",
      tryPasswordFirst: "Tente entrar com senha primeiro",
      useSocialLogin: "Usar entrada social",
      socialLoginFaster: "A entrada social é mais rápida para novos usuários",
    },
  },
  actions: {
    submit: "Entrar",
    submitting: "Entrando...",
  },
  fields: {
    email: {
      label: "Seu e-mail",
      description: "O e-mail usado ao criar sua conta.",
      placeholder: "Digite seu e-mail",
      validation: {
        required: "Informe seu e-mail",
        invalid: "Digite um endereço de e-mail válido",
      },
    },
    password: {
      label: "Sua senha",
      description: "Digite a senha definida no cadastro.",
      placeholder: "Digite sua senha",
      help: "Digite a senha da sua conta",
      validation: {
        required: "Informe sua senha",
        minLength: "A senha precisa ter pelo menos 8 caracteres",
      },
    },
    twoFactorCode: {
      label: "Código de autenticação",
      description: "Use o código do aplicativo ou um código de recuperação.",
      placeholder: "Código de 6 dígitos",
    },
    rememberMe: {
      label: "Manter sessão conectada",
    },
  },
  emailCode: "Código de confirmação por e-mail",
  twoFactorStep: {
    title: "Verificação em duas etapas",
    helper: "Digite o código de 6 dígitos do seu aplicativo autenticador.",
    recoveryHelper:
      "Digite um dos seus códigos de recuperação. Cada código vale uma vez.",
    codeLabel: "Código de autenticação",
    recoveryLabel: "Código de recuperação",
    recoveryPlaceholder: "XXXXX-XXXXX",
    useRecovery: "Usar um código de recuperação",
    useApp: "Usar o aplicativo autenticador",
    verify: "Verificar",
    verifying: "Verificando...",
    back: "Voltar",
  },
  groups: {
    credentials: {
      title: "Credenciais de acesso",
      description: "Informe seus dados para entrar",
    },
    options: {
      title: "Opções de acesso",
      description: "Preferências e ajustes adicionais de entrada",
    },
    preferences: {
      title: "Preferências de acesso",
      description: "Opções adicionais de entrada",
    },
    advanced: {
      title: "Opções avançadas",
      description: "Configurações avançadas de entrada",
    },
  },
  footer: {
    forgotPassword: "Esqueceu a senha?",
    createAccount: "Ainda não tem conta? Criar conta",
  },
  response: {
    title: "Resposta de acesso",
    description: "Dados retornados ao entrar",
    success: "Acesso realizado",
    message: "Mensagem de status",
    user: {
      title: "Dados do usuário",
      description: "Informações do usuário conectado",
      id: "ID do usuário",
      email: "Endereço de e-mail",
      firstName: "Nome",
      lastName: "Sobrenome",
      privateName: "Nome privado",
      publicName: "Nome público",
      imageUrl: "Foto de perfil",
    },
    sessionInfo: {
      title: "Informações da sessão",
      description: "Detalhes da sessão do usuário",
      expiresAt: "Sessão expira em",
      rememberMeActive: "Manter conectado",
      loginLocation: "Local do acesso",
    },
    nextSteps: {
      title: "Próximos passos",
      item: "Próximos passos",
    },
  },
  errors: {
    title: "Erro ao entrar",
    account_suspended:
      "Conta suspensa. Fale com o suporte se achar que houve um engano.",
    account_locked:
      "Muitas tentativas sem sucesso. Tente de novo em {{minutes}} min ou redefina sua senha. Ainda não tem conta? Criar conta.",
    account_locked_wait:
      "Muitas tentativas sem sucesso. Tente de novo em {{minutes}} min. Ainda não tem conta? Criar conta.",
    accountLocked: "Conta bloqueada",
    accountLockedDescription:
      "Sua conta foi bloqueada. Entre em contato com o suporte.",
    pendingEmail: "Confirme seu e-mail antes de entrar.",
    resendPending: "Reenviar e-mail de confirmação",
    invalid_credentials:
      "E-mail ou senha incorretos. Ainda não tem conta? Crie uma primeiro.",
    shippedPassword:
      "Esta senha vem com o aplicativo e todo mundo a conhece. Defina a sua na página de configuração.",
    shippedPasswordReset:
      "Esta senha vem com o aplicativo e todo mundo a conhece. Defina a sua pelo link de senha esquecida.",
    two_factor_required: "Autenticação em duas etapas obrigatória",
    invalid_two_factor_code: "Código de autenticação inválido",
    auth_error: "Falha na autenticação para {{email}}: {{error}}",
    user_not_found: "Nenhum usuário encontrado para {{userId}}",
    session_creation_failed:
      "Não foi possível criar a sessão para {{userId}}: {{error}}",
    token_save_failed: "Não foi possível salvar o token de autenticação",
    validation: {
      title: "Falha na validação",
      description: "Confira os dados informados",
    },
    unauthorized: {
      title: "Falha ao entrar",
      description: "Credenciais inválidas",
    },
    unknown: {
      title: "Erro ao entrar",
      description: "Ocorreu um erro ao entrar",
    },
    network: {
      title: "Erro de rede",
      description: "Falha na conexão",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Entrada não permitida",
    },
    notFound: {
      title: "Usuário não encontrado",
      description: "Conta de usuário não encontrada",
    },
    unsaved: {
      title: "Alterações não salvas",
      description: "As alterações não foram salvas",
    },
    conflict: {
      title: "Conflito ao entrar",
      description: "Foi detectado um conflito no acesso",
    },
    server: {
      title: "Erro no servidor",
      description: "Ocorreu um erro interno no servidor",
    },
  },
  success: {
    title: "Acesso realizado",
    description: "Você entrou na sua conta",
    message: "Bem-vindo de volta! Você entrou na sua conta.",
  },
  token: {
    save: {
      failed: "Não foi possível salvar o token de autenticação",
      success: "Token de autenticação salvo com sucesso",
    },
  },
  process: {
    failed: "Falha no processo de entrada",
  },
  enums: {
    socialProviders: {
      google: "Google",
      github: "GitHub",
      facebook: "Facebook",
    },
  },
  dev: {
    quickLogin: "Entrada rápida (dev)",
  },
};
