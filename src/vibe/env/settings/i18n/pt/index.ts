import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Sistema",

  errors: {
    readFailed: "Não foi possível ler as configurações do sistema",
    writeFailed: "Não foi possível gravar as configurações no arquivo .env",
    readOnly: "A configuração é somente leitura neste ambiente",
    defaultPasswordDetected: "Senha padrão de administrador detectada",
    passwordNotConfigured: "Senha de administrador não configurada",
  },

  messages: {
    settingsUpdated: "Configurações atualizadas",
    unbottledConnected:
      "Conectado a {{url}}. As chamadas de IA agora usam seus créditos da unbottled.ai.",
  },

  get: {
    title: "Configurações do sistema",
    titleShort: "Configurações",
    description:
      "Veja e gerencie a configuração de ambiente agrupada por módulo",
    tags: {
      settings: "Configurações",
    },
    response: {
      modules: {
        title: "Módulos de configuração",
      },
      isWritable: {
        title: "Gravável",
      },
      isDevMode: {
        title: "Modo dev",
      },
      needsOnboarding: {
        title: "Precisa de configuração inicial",
      },
      onboardingIssues: {
        title: "Pendências da configuração inicial",
      },
      wizardSteps: {
        title: "Etapas do assistente de configuração",
      },
    },
    success: {
      title: "Configurações carregadas",
      description: "Configurações de ambiente carregadas com sucesso",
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
      forbidden: {
        title: "Acesso negado",
        description: "Acesso de administrador obrigatório",
      },
      notFound: {
        title: "Não encontrado",
        description: "Configurações não encontradas",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível carregar as configurações",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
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
  },

  patch: {
    title: "Atualizar configurações",
    titleShort: "Atualizar configurações",
    description: "Atualize os valores de ambiente no arquivo .env",
    tags: {
      settings: "Configurações",
    },
    fields: {
      settings: {
        label: "Configurações",
        description: "Pares chave-valor para atualizar",
      },
    },
    response: {
      updated: {
        title: "Chaves atualizadas",
      },
      needsRestart: {
        title: "Requer reinício",
      },
      resultMessage: {
        title: "Configurações atualizadas",
      },
    },
    success: {
      title: "Configurações salvas",
      description: "Configurações de ambiente atualizadas com sucesso",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Valores de configuração inválidos",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso de administrador obrigatório",
      },
      notFound: {
        title: "Não encontrado",
        description: "Configurações não encontradas",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível salvar as configurações",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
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
  },

  widget: {
    title: "Configuração do sistema",
    subtitle: "Variáveis de ambiente agrupadas por módulo",
    readOnlyBanner:
      "A configuração é somente leitura. Edite o arquivo .env diretamente ou use o CLI.",
    onboardingBanner:
      "Configuração necessária: preencha os campos destacados para começar.",
    defaultPasswordWarning:
      "Senha padrão de administrador detectada! Troque imediatamente.",
    cancel: "Cancelar",
    save: "Salvar alterações",
    saving: "Salvando...",
    apply: "Aplicar e reiniciar",
    applying: "Aplicando...",
    saved: "Configurações salvas com sucesso",
    restartRequired:
      "Configurações salvas. É preciso reiniciar para aplicar as alterações.",
    devRestartHint:
      "Reinicie o servidor dev (Ctrl+C e depois rode vibe dev) para aplicar as alterações.",
    notSet: "não definido",
    configured: "Configurado",
    partial: "Parcial",
    notConfigured: "Não configurado",
    required: "Obrigatório",
    selectPlaceholder: "Selecione...",
    boolTrue: "ativo",
    boolFalse: "inativo",
    logPathDisabled: "registro em arquivo desativado",
    openSetup: "Abrir configuração",
    restartWizard: "Assistente de configuração",
    exportProd: "Exportar para produção",
    generate: "Gerar",
    editConfirmHint: "[Enter] confirmar  [Esc] cancelar",
    editSettings: "Editar configurações",
    exit: "Sair",
    loading: "Carregando configurações...",
    moduleLabels: {
      env: "Principal",
      agent: "Provedores de IA",
      leadsCampaigns: "Campanhas de leads",
      messenger: "Messenger / SMTP",
      imap: "IMAP",
      payment: "Pagamentos",
      sms: "SMS",
      serverSystem: "Servidor / Plataforma",
    },
  },

  wizard: {
    title: "Boas-vindas à configuração do Vibe",
    subtitle: "Três passos rápidos e você já começa a conversar.",
    alreadyConfigured: "Já configurado",
    stepOf: "Etapa {{step}} de {{total}}",
    next: "Avançar",
    continue: "Continuar",
    back: "Voltar",
    skip: "Pular esta etapa",
    finish: "Concluir configuração",
    restart: "Reiniciar assistente",
    done: "Configuração concluída",
    doneSubtitle:
      "Sua instância está pronta. Você pode mudar qualquer ajuste depois em Ver todas as configurações.",
    goToSettings: "Ir para todas as configurações",
    startChatting: "Começar a conversar",
    viewAllSettings: "Ver todas as configurações",
    encryptionNote:
      "Salvo com criptografia. Ninguém consegue ler em texto simples.",
    autoGeneratedNote: "Gerado para você. Mantenha ou cole o seu.",
    steps: {
      admin: "Conta de admin",
      database: "Banco de dados",
      security: "Chaves de segurança",
      ai: "Provedor de IA",
    },
    ai: {
      claudeCodeTitle: "Claude Code (detectado nesta máquina)",
      claudeCodeDescription:
        "Usa sua sessão local do Claude CLI. Não precisa de chave de API.",
      claudeDetected:
        "Claude CLI encontrado. Confirme que você entrou com `claude login`.",
      claudeNotDetected:
        "Claude CLI não encontrado. Instale em claude.ai/code e rode `claude login`, ou escolha outra opção nesta página.",
      claudeInstallHint:
        "Opcional. Sua conta unbottled.ai ou uma chave da OpenRouter funcionam tão bem quanto.",
      openRouterTitle: "Chave de API da OpenRouter",
      openRouterDescription:
        "Centenas de modelos com uma única chave. Funciona sozinha ou junto com o Claude Code.",
      openRouterHint:
        "Gere uma chave em openrouter.ai/keys. Modelos gratuitos não pedem cartão de crédito.",
      recommended: "Recomendado",
      unbottledTitle: "Sua conta unbottled.ai",
      unbottledDescription:
        "Entre uma vez e esta instância libera todos os modelos da unbottled.ai. As conversas ficam no seu banco de dados e o uso dos modelos desconta dos seus créditos. Exige um plano pago ou pacote de créditos.",
      unbottledNoAccount:
        "Ainda não tem conta? Crie uma em unbottled.ai e depois entre aqui.",
      unbottledConnected: "Conectado a {{url}}",
      unbottledDisconnected: "Desconectado",
      unbottledSignIn: "Entrar",
      unbottledSigningIn: "Entrando...",
      unbottledDisconnect: "Desconectar",
      unbottledEmail: "E-mail",
      unbottledPassword: "Senha",
      unbottledRemoteUrl: "URL na nuvem",
      unbottledLoginFailed: "Falha ao entrar. Confira seu e-mail e sua senha.",
      unbottledConnectionError:
        "Não foi possível conectar ao servidor. Confira a URL.",
      orDivider: "Ou conecte seu próprio provedor",
    },
  },

  post: {
    title: "Entrar na unbottled.ai",
    titleShort: "Acesso unbottled.ai",
    description:
      "Acesso por proxy no servidor. Suas credenciais nunca saem do seu servidor.",
    tags: { settings: "Acesso unbottled.ai" },
    fields: {
      email: {
        label: "E-mail",
        description: "E-mail da conta unbottled.ai",
        placeholder: "voce@example.com",
      },
      password: {
        label: "Senha",
        description: "Senha da conta unbottled.ai",
        placeholder: "Senha",
      },
      remoteUrl: {
        label: "URL remota",
        description: "URL da instância unbottled.ai",
        placeholder: "https://unbottled.ai",
      },
      credential: {
        label: "Credencial",
        description: "Credencial codificada",
      },
      syncScope: {
        label: "Escopo de sincronização",
        description: "Quais dados são sincronizados por esta conexão.",
      },
    },
    response: { resultMessage: { title: "Status" } },
    success: { title: "Conectado", description: "Credencial obtida" },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira o e-mail, a senha e a URL",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso de administrador obrigatório",
      },
      notFound: { title: "Não encontrado", description: "Não encontrado" },
      network: {
        title: "Falha de conexão",
        description: "Não foi possível alcançar a instância remota",
      },
      server: {
        title: "Falha ao entrar",
        description: "E-mail ou senha incorretos",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: { title: "Conflito", description: "Ocorreu um conflito" },
    },
  },

  export: {
    title: "Exportar para produção",
    subtitle:
      "Gere um arquivo .env pronto para publicar no seu servidor. Os valores sensíveis aparecem em texto simples; guarde este arquivo em local seguro.",
    copyButton: "Copiar para a área de transferência",
    copied: "Copiado!",
    downloadButton: "Baixar .env.prod",
    instructions:
      "Copie este arquivo para o seu servidor:\n  scp .env.prod user@yourserver:/app/.env\nOu cole manualmente:\n  ssh user@yourserver && nano /app/.env",
    checklist: "Checklist de publicação",
    close: "Fechar",
  },
};
