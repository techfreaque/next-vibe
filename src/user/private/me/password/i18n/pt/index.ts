import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Perfil do usuário",

  title: "Alterar senha",
  titleShort: "Alterar senha",
  description: "Confirme a senha atual e escolha uma nova.",
  tag: "password-change",
  debug: {
    updatingPassword: "Atualizando senha",
    errorUpdatingPassword: "Erro ao atualizar a senha",
    settingPassword: "Definindo senha",
    errorSettingPassword: "Erro ao definir a senha",
  },
  groups: {
    currentCredentials: {
      title: "Senha atual",
      description: "Confirme a senha atual para continuar",
    },
    newCredentials: {
      title: "Nova senha",
      description: "Escolha uma senha forte para sua conta",
    },
  },
  currentPassword: {
    label: "Senha atual",
    description: "Digite sua senha atual",
    placeholder: "Sua senha atual",
    help: "Digite sua senha atual para confirmar sua identidade antes de alterá-la",
  },
  newPassword: {
    label: "Nova senha",
    description: "Pelo menos 8 caracteres.",
    placeholder: "Pelo menos 8 caracteres",
    help: "Escolha uma senha forte com pelo menos 8 caracteres, incluindo letras, números e símbolos",
  },
  confirmPassword: {
    label: "Repita a nova senha",
    description: "Confirme a nova senha",
    placeholder: "Digite a senha de novo",
    help: "Digite a nova senha de novo para conferir se ela está correta",
  },
  twoFactorCode: {
    label: "Código de autenticação em dois fatores",
    description:
      "Digite o código se você tiver ativado a autenticação em dois fatores",
    placeholder: "Digite o código 2FA",
  },
  response: {
    title: "Resposta da alteração de senha",
    description: "Resultado da operação de alteração de senha",
    success: "Senha alterada",
    message: "Mensagem de status",
    securityTip: "Dica de segurança",
    nextSteps: {
      item: "Próximos passos",
    },
  },
  validation: {
    currentPassword: {
      minLength: "A senha atual precisa ter pelo menos 8 caracteres",
    },
    newPassword: {
      minLength: "A nova senha precisa ter pelo menos 8 caracteres",
    },
    confirmPassword: {
      minLength: "A confirmação da senha precisa ter pelo menos 8 caracteres",
    },
    passwords: {
      mismatch: "As senhas não coincidem",
    },
  },
  errors: {
    passwords_do_not_match: "As senhas não coincidem",
    user_not_found: "Usuário {{userId}} não encontrado",
    incorrect_password: "Senha incorreta",
    update_failed: "Não foi possível atualizar a senha",
    token_creation_failed: "Não foi possível criar o token de senha",
    two_factor_code_required:
      "Informe o código de autenticação em dois fatores",
    invalid_two_factor_code: "Código de autenticação em dois fatores inválido",
    invalid_request: {
      title: "Solicitação inválida",
      description: "A solicitação de alteração de senha é inválida",
    },
    validation: {
      title: "Erro de validação",
      description: "Confira os dados e tente de novo",
    },
    unauthorized: {
      title: "Não autorizado",
      description: "Entre para alterar sua senha",
    },
    server: {
      title: "Erro no servidor",
      description: "Um erro no servidor impediu a atualização da senha",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado ao atualizar a senha",
    },
    network: {
      title: "Erro de rede",
      description: "Falha na conexão de rede",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Você não tem permissão para fazer isso",
    },
    notFound: {
      title: "Usuário não encontrado",
      description: "Não foi possível encontrar a conta",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você vai perder as alterações não salvas",
    },
    conflict: {
      title: "Conflito de dados",
      description: "Ocorreu um conflito ao atualizar a senha",
    },
  },
  success: {
    updated: "Senha atualizada",
    securityTip:
      "Ative a autenticação em dois fatores para proteger melhor sua conta",
    nextSteps: {
      logoutOther:
        "As outras sessões foram encerradas. Use a nova senha na próxima vez que entrar.",
      enable2fa: "Para mais segurança, ative a autenticação em dois fatores",
    },
    title: "Senha atualizada",
    description: "Sua senha foi atualizada",
  },
  update: {
    success: {
      title: "Senha atualizada",
      description: "Sua senha foi atualizada",
    },
    errors: {
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado ao atualizar a senha",
      },
    },
  },
  widget: {
    back: "Voltar",
    submit: "Atualizar senha",
    submitting: "Atualizando...",
  },
};
