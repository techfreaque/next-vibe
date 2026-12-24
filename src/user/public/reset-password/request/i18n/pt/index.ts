import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Usuários",
  title: "Solicitar redefinição de senha",
  description: "Peça um link para redefinir sua senha",
  tag: "Redefinição de senha",
  ui: {
    title: "Redefina sua senha",
    subtitle:
      "Digite seu e-mail e a gente envia um link para redefinir sua senha",
    sendResetLink: "Enviar link para redefinir senha",
    alreadyHaveAccount: "Já tem conta? Entre",
  },
  actions: {
    submitting: "Enviando...",
  },
  email: {
    title: "Redefina sua senha da {{appName}}",
    subject: "Pedido de redefinição de senha da {{appName}}",
    previewText:
      "Redefina sua senha da {{appName}}. O link vale por {{hours}} horas.",
    greeting: "Oi, {{name}}!",
    requestInfo:
      "Foi solicitada a redefinição da senha da sua conta {{appName}}. Se foi você, use o botão abaixo para definir uma nova senha.",
    buttonText: "Redefinir minha senha",
    expirationInfo: "Este link é válido por {{hours}} horas.",
    ignoreTitle: "Você não pediu a redefinição da senha?",
    ignoreInfo: "Então ignore este e-mail. Sua senha atual continua a mesma.",
    signoff: "Equipe da {{appName}}",
  },
  groups: {
    emailInput: {
      title: "Seu e-mail",
      description:
        "Informe seu e-mail para receber as instruções de redefinição",
    },
  },
  fields: {
    email: {
      label: "Endereço de e-mail",
      description: "Digite seu endereço de e-mail",
      placeholder: "your@email.com",
      help: "Informe o e-mail vinculado à sua conta",
      validation: {
        invalid: "Digite um e-mail válido",
      },
    },
  },
  response: {
    title: "Resposta à solicitação de redefinição",
    description: "Resposta ao pedido de redefinição de senha",
    success: {
      message: "Enviamos o link para redefinir sua senha",
    },
    deliveryInfo: {
      estimatedTime: "em até 5 minutos",
      expiresAt: "daqui a 4 horas",
    },
    nextSteps: {
      checkEmail: "Confira a caixa de entrada e a pasta de spam",
      clickLink: "Clique no link de redefinição no e-mail",
      createPassword: "Crie uma senha nova e segura",
    },
  },
  errors: {
    title: "Erro",
    validation: {
      title: "Erro de validação",
      description: "Os dados informados são inválidos",
    },
    unauthorized: {
      title: "Acesso não autorizado",
      description: "Solicitação sem autorização",
    },
    internal: {
      title: "Erro interno",
      description: "Erro interno do servidor",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro desconhecido",
    },
    network: {
      title: "Erro de rede",
      description: "Erro de conexão com a rede",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Você não tem permissão para acessar",
    },
    notFound: {
      title: "Não encontrado",
      description: "Recurso não encontrado",
    },
    unsaved: {
      title: "Alterações não salvas",
      description: "As alterações não foram salvas",
    },
    conflict: {
      title: "Conflito",
      description: "Os dados estão em conflito",
    },
    no_email: "Nenhuma conta encontrada para {{email}}",
    email_generation_failed:
      "Não foi possível preparar o e-mail de redefinição para {{email}}: {{errorMessage}}",
  },
  success: {
    title: "Solicitação enviada",
    description: "Enviamos sua solicitação de redefinição de senha",
  },
  post: {
    title: "Solicitação",
    description: "Endpoint de solicitação",
    form: {
      title: "Configuração da solicitação",
      description: "Configure os parâmetros da solicitação",
    },
    response: {
      title: "Resposta",
      description: "Dados da resposta à solicitação",
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Autenticação obrigatória",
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
        description: "Você não tem permissão para acessar",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Os dados estão em conflito",
      },
    },
    success: {
      title: "Sucesso",
      description: "A operação foi concluída",
    },
  },
  emailTemplates: {
    request: {
      name: "E-mail de redefinição de senha",
      description: "E-mail com o link para o usuário redefinir a senha",
      category: "Autenticação",
      preview: {
        publicName: {
          label: "Nome público",
          description: "Nome que aparece no perfil público do usuário",
        },
        userId: {
          label: "ID do usuário",
          description: "Identificador único do usuário",
        },
        passwordResetUrl: {
          label: "URL de redefinição de senha",
          description: "URL para redefinir a senha",
        },
      },
    },
  },
};
