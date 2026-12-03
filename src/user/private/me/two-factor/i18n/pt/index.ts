import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Perfil do usuário",
  title: "Autenticação em dois fatores",
  titleShort: "Dois fatores",
  description:
    "Proteja sua conta com um código de uso único de um app autenticador. Configure ou desative a autenticação em dois fatores, ou gere novos códigos de recuperação.",
  tag: "two-factor",
  enums: {
    action: {
      status: "Status",
      setup: "Começar configuração",
      enable: "Confirmar e ativar",
      disable: "Desativar",
      regenerate: "Gerar novos códigos de recuperação",
    },
  },
  fields: {
    action: {
      label: "Ação",
      description:
        "status, setup, enable, disable ou regenerate. Use setup para obter uma chave secreta e enable para confirmá-la com um código.",
    },
    code: {
      label: "Código de autenticação",
      description:
        "Código de 6 dígitos do app autenticador ou um código de recuperação.",
      placeholder: "123456",
    },
    password: {
      label: "Senha",
      description:
        "Senha da sua conta (pode substituir o código para desativar).",
      placeholder: "Sua senha",
    },
  },
  response: {
    enabled: "Autenticação em dois fatores ativada",
    message: "Status",
    recoveryCodesRemaining: "Códigos de recuperação restantes",
    otpauthUri: "URI do autenticador",
    secret: "Chave secreta",
    qrDataUri: "Código QR",
    recoveryCodes: "Códigos de recuperação",
  },
  widget: {
    back: "Voltar",
    statusOn: "Ativada",
    statusOff: "Desativada",
    offIntro:
      "Adicione uma etapa para entrar. Mesmo com a sua senha, só dá para acessar a conta com o código do seu celular.",
    startSetup: "Configurar autenticação em dois fatores",
    setupStep1:
      "1. Escaneie este código QR com um app autenticador (Google Authenticator, Aegis, 1Password, Authy).",
    setupStep2: "Não consegue escanear? Digite esta chave no app:",
    setupStep3:
      "2. Digite o código de 6 dígitos que aparece no app para confirmar.",
    confirm: "Confirmar e ativar",
    confirming: "Confirmando...",
    cancelSetup: "Cancelar",
    onIntro:
      "Para entrar, você precisa de um código do app autenticador. Códigos de recuperação restantes: {{count}}.",
    recoveryTitle: "Guarde seus códigos de recuperação",
    recoveryHint:
      "Se você perder o celular, pode usar cada código uma única vez. Eles só aparecem agora. Guarde em um lugar seguro.",
    recoveryCopy: "Copiar códigos",
    recoveryCopied: "Códigos copiados",
    recoveryDone: "Já guardei os códigos",
    manageTitle: "Gerenciar",
    manageHint:
      "Para alterar as configurações, digite um código válido do app autenticador ou um código de recuperação.",
    regenerate: "Gerar novos códigos de recuperação",
    disable: "Desativar autenticação em dois fatores",
    disablePasswordHint: "Você também pode confirmar com sua senha:",
    working: "Processando...",
  },
  errors: {
    notConfigured:
      "A autenticação em dois fatores precisa da chave JWT_SECRET_KEY no servidor. A chave ainda não foi configurada.",
    alreadyEnabled:
      "A autenticação em dois fatores já está ativa. Desative para configurar de novo.",
    notEnabled: "A autenticação em dois fatores está desativada.",
    noPendingSetup: "Nenhuma configuração em andamento. Comece a configuração.",
    codeRequired: "Digite o código de 6 dígitos.",
    invalidCode:
      "Código inválido. Confira o horário do celular e tente de novo.",
    credentialRequired:
      "Digite um código válido do app, um código de recuperação ou sua senha.",
    invalidPassword: "Senha incorreta.",
    tooManyAttempts:
      "Muitas tentativas incorretas. Aguarde alguns minutos e tente de novo.",
    userNotFound: "Conta não encontrada.",
    failed: "Não foi possível atualizar a autenticação em dois fatores.",
    validation: {
      title: "Erro de validação",
      description: "Confira os dados e tente de novo",
    },
    unauthorized: {
      title: "Não autorizado",
      description: "Entre para gerenciar a autenticação em dois fatores",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível atualizar a autenticação em dois fatores",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado",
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
      title: "Não encontrado",
      description: "Não foi possível encontrar a conta",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações não salvas",
    },
    conflict: {
      title: "Conflito",
      description: "Ocorreu um conflito",
    },
  },
  success: {
    title: "Autenticação em dois fatores atualizada",
    description:
      "Suas configurações de autenticação em dois fatores foram salvas",
    status: "Status da autenticação em dois fatores carregado.",
    setupStarted: "Escaneie o código QR e confirme com um código para ativar.",
    enabled:
      "A autenticação em dois fatores está ativa. Guarde seus códigos de recuperação agora. Eles só aparecem uma vez.",
    disabled: "A autenticação em dois fatores está desativada.",
    regenerated:
      "Geramos novos códigos de recuperação. Os antigos perderam a validade.",
  },
};
