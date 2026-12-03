import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Usuários",

  title: "Confirmar redefinição de senha",
  description: "Confirme a redefinição escolhendo uma nova senha",
  tag: "Redefinição de senha",
  email: {
    title: "Senha redefinida",
    subject: "Sua senha do {{appName}} foi redefinida",
    previewText:
      "Sua senha do {{appName}} foi redefinida. Entre e converse com {{modelCount}} modelos de IA.",
    greeting: "Oi, {{name}}!",
    successMessage:
      "Sua senha foi redefinida. Entre para retomar de onde parou.",
    loginButton: "Entrar no {{appName}}",
    promoText: "{{modelCount}} modelos de IA. Sem censura. Sem sermão.",
    securityWarning:
      "Você não redefiniu sua senha? Fale com o suporte agora. Sua conta pode estar em risco.",
  },
  groups: {
    verification: {
      title: "Verificação",
      description: "Confirme seu pedido de redefinição de senha",
    },
    newPassword: {
      title: "Nova senha",
      description: "Escolha a nova senha",
    },
  },
  fields: {
    token: {
      label: "Token de redefinição",
      description: "Token de redefinição que você recebeu por e-mail",
      placeholder: "Digite o token de redefinição",
      help: "Procure no seu e-mail o token de redefinição de senha e digite aqui",
      validation: {
        required: "Informe o token de redefinição",
      },
    },
    email: {
      label: "Endereço de e-mail",
      description: "Seu endereço de e-mail",
      placeholder: "Digite seu e-mail",
      validation: {
        invalid: "Digite um endereço de e-mail válido",
      },
    },
    password: {
      label: "Nova senha",
      description: "Sua nova senha",
      placeholder: "Digite a nova senha",
      help: "Escolha uma senha forte com pelo menos 8 caracteres, incluindo letras, números e símbolos",
      validation: {
        minLength: "A senha precisa ter pelo menos 8 caracteres",
      },
    },
    confirmPassword: {
      label: "Confirmar senha",
      description: "Confirme a nova senha",
      placeholder: "Digite a nova senha de novo",
      validation: {
        minLength: "A senha precisa ter pelo menos 8 caracteres",
      },
    },
  },
  validation: {
    passwords: {
      mismatch: "As senhas não coincidem",
    },
  },
  response: {
    title: "Resposta da redefinição de senha",
    description: "Resultado da confirmação da redefinição de senha",
    message: {
      label: "Mensagem",
      description: "Mensagem de resposta",
    },
    securityTip: "Para mais segurança, ative a autenticação em dois fatores",
    nextSteps: [
      "Entre com sua nova senha",
      "Atualize as senhas salvas no navegador",
      "Para mais segurança, ative a autenticação em dois fatores (2FA)",
    ],
  },
  errors: {
    title: "Erro ao redefinir a senha",
    no_email: "Nenhuma conta encontrada com esse e-mail",
    validation: {
      title: "Erro de validação",
      description: "Confira os dados e tente de novo",
      passwordsDoNotMatch: "As senhas não coincidem",
    },
    unauthorized: {
      title: "Não autorizado",
      description: "Token de redefinição inválido ou expirado",
    },
    internal: {
      title: "Erro no servidor",
      description: "Ocorreu um erro interno no servidor",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro desconhecido",
    },
    network: {
      title: "Erro de rede",
      description: "Erro na conexão de rede",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Você não tem permissão para fazer isso",
    },
    notFound: {
      title: "Não encontrado",
      description: "Token de redefinição não encontrado ou expirado",
    },
    unsaved: {
      title: "Alterações não salvas",
      description: "Há alterações não salvas",
    },
    conflict: {
      title: "Conflito",
      description: "Ocorreu um conflito ao processar sua solicitação",
    },
  },
  success: {
    title: "Senha redefinida",
    description: "Sua senha foi redefinida",
    message: "Senha redefinida",
    password_reset: "Sua senha foi redefinida",
  },
  actions: {
    requestNewLink: "Pedir novo link de redefinição",
  },
  emailTemplates: {
    confirm: {
      name: "E-mail de confirmação da redefinição de senha",
      description: "Você recebe este e-mail após redefinir a senha",
      category: "Autenticação",
      preview: {
        publicName: {
          label: "Nome público",
          description: "Nome público exibido para o usuário",
        },
        userId: {
          label: "ID do usuário",
          description: "Identificador único do usuário",
        },
      },
    },
  },
};
