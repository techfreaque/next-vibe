import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Instalar {{appName}}",
    description:
      "Acompanhe o progresso da instalação local, veja quais etapas faltam e, se quiser, conecte um repositório no GitHub antes de continuar.",
  },
  enums: {
    stepStatus: {
      done: "Pronto",
      inProgress: "Em execução",
      pending: "Aguardando",
      skipped: "Ignorado",
      error: "Pontos de atenção",
    },
    action: {
      refresh: "Verificar status novamente",
      githubAuthStart: "Entrar com GitHub",
      githubAuthCheck: "Verificar se você entrou no GitHub",
      githubCreatePrivateRepo: "Criar repositório privado",
      githubSkip: "Pular configuração do GitHub",
      githubReset: "Configurar GitHub",
    },
    checkoutMode: {
      cloned: "Novo clone",
      existing: "Cópia local existente mantida",
      unknown: "Cópia local",
    },
  },
  get: {
    title: "Status da instalação",
    titleShort: "Instalador",
    description:
      "Confira o progresso da instalação local, o estado da cópia local e a configuração opcional de um repositório no GitHub.",
    tags: {
      installer: "Instalador",
    },
    success: {
      title: "Status carregado",
      description: "O status da instalação local foi carregado.",
    },
    response: {
      installDir: { title: "Pasta de instalação" },
      os: { title: "Sistema operacional" },
      arch: { title: "Arquitetura" },
      checkoutMode: { title: "Tipo de cópia local" },
      branch: { title: "Branch do Git" },
      originUrl: { title: "Remoto origin" },
      upstreamUrl: { title: "Remoto upstream" },
      port: { title: "Porta local" },
      stateFilePath: { title: "Arquivo de estado" },
      updatedAt: { title: "Última atualização" },
      lastError: { title: "Último erro" },
      steps: { title: "Etapas da instalação" },
      github: { title: "Status do GitHub" },
      setup: { title: "Status da configuração" },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "A solicitação de status da instalação é inválida.",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Autenticação obrigatória.",
      },
      forbidden: {
        title: "Somente na instalação local",
        description:
          "O instalador só está disponível na primeira execução de uma instância local.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Estado da instalação não encontrado.",
      },
      network: {
        title: "Erro de rede",
        description: "A solicitação falhou por um problema de conexão.",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível consultar o status da instalação local.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado.",
      },
      unsavedChanges: {
        title: "Conflito",
        description: "O estado mudou durante a leitura.",
      },
      conflict: {
        title: "Conflito",
        description: "Conflito no estado da instalação.",
      },
    },
  },
  post: {
    title: "Executar ação do instalador",
    titleShort: "Ação do instalador",
    description:
      "Refaça as verificações locais ou configure um repositório privado no GitHub, se quiser.",
    tags: {
      installer: "Instalador",
    },
    request: {
      action: {
        label: "Ação",
        description: "Ação que o instalador deve executar.",
      },
      repoName: {
        label: "Nome do repositório privado",
        description: "Nome do repositório na sua conta do GitHub.",
        placeholder: "next-vibe-private",
      },
    },
    response: {
      actionMessage: { title: "Resultado da ação" },
    },
    success: {
      title: "Ação concluída",
      description: "O instalador concluiu a ação.",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Ação ou nome de repositório inválido.",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Autenticação obrigatória.",
      },
      forbidden: {
        title: "Somente na instalação local",
        description:
          "As ações do instalador só estão disponíveis na primeira execução de uma instância local.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Uma ferramenta local obrigatória não foi encontrada.",
      },
      network: {
        title: "Erro de rede",
        description:
          "Não foi possível conectar ao GitHub. Confira sua conexão e tente novamente.",
      },
      server: {
        title: "Erro no servidor",
        description: "A ação do instalador falhou.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado.",
      },
      unsavedChanges: {
        title: "Conflito",
        description: "O estado mudou durante a ação.",
      },
      conflict: {
        title: "O repositório já existe",
        description: "Ocorreu um conflito com um repositório do GitHub.",
      },
    },
  },
  errors: {
    localOnly:
      "O instalador só está disponível na primeira execução de uma instância local.",
    invalidRepoName:
      "Use letras, números, pontos, hífens ou sublinhados (até 100 caracteres).",
    ghNotInstalled:
      "A CLI do GitHub (gh) ainda precisa ser instalada neste computador. Siga os passos manuais abaixo ou pule esta etapa.",
    ghAuthStartFailed:
      "Não foi possível iniciar a autenticação do GitHub por código. Execute 'gh auth login --web' no terminal ou siga os passos manuais.",
    ghNotSignedIn: "Entre no GitHub e tente novamente.",
    ghCreateFailed:
      "Não foi possível criar o repositório privado no GitHub ou enviar o código para ele. Confira suas permissões no GitHub e tente novamente.",
  },
  actions: {
    refreshed: "Verificações do ambiente atualizadas.",
    githubAuthPending:
      "Digite o código de uso único no GitHub e clique em Verificar se você entrou no GitHub.",
    githubAuthReady: "Você entrou no GitHub como {{username}}.",
    githubAuthWaiting: "Aguardando você entrar no GitHub pelo navegador.",
    githubRepoCreated: "Repositório privado conectado e código enviado.",
    githubSkipped:
      "Você pulou a configuração do GitHub. Pode conectar um repositório depois.",
    githubReset: "A configuração do GitHub foi reaberta.",
  },
  widget: {
    progressOf: "{{done}} de {{total}} etapas concluídas",
    title: "Sua instalação local está pronta.",
    titleIncomplete: "Conclua a instalação local",
    subtitle:
      "Seu computador já está rodando o next-vibe. Se quiser, conecte um repositório privado no GitHub e depois abra o assistente de configuração.",
    subtitleIncomplete:
      "Confira as etapas abaixo, resolva os itens em destaque e avance para o assistente de configuração.",
    checkoutLabel: "Pasta",
    stateFileLabel: "Arquivo de estado",
    recheck: "Verificar novamente",
    rechecking: "Verificando...",
    copy: "Copiar",
    copied: "Copiado",
    steps: {
      git: {
        title: "Git",
        missingDetail: "O Git não está no PATH.",
        missingRecovery:
          "Instale o Git, abra um novo terminal e execute o instalador novamente.",
      },
      bun: {
        title: "Ambiente de execução Bun",
        missingDetail: "O Bun não está no PATH.",
        missingRecovery:
          "Instale o Bun de https://bun.sh e execute o instalador novamente.",
      },
      clone: {
        title: "Cópia local do next-vibe",
        clonedDetail: "Clonado em {{dir}}",
        existingDetail: "A cópia local existente foi mantida em {{dir}}",
        unknownDetail: "Em execução a partir de {{dir}}",
      },
      dependencies: {
        title: "Dependências e CLI",
        readyDetail: "Pacotes instalados. A CLI do vibe está pronta.",
        missingDetail: "A pasta node_modules está incompleta.",
        missingRecovery: "Execute 'bun install' na pasta da sua cópia local.",
      },
      github: {
        title: "Repositório privado no GitHub",
        optionalTag: "Opcional",
        connectedDetail: "O remoto origin aponta para {{url}}",
        skippedDetail:
          "Você pulou esta etapa. As atualizações continuam vindo do next-vibe.",
        pendingDetail:
          "Se quiser, mantenha sua própria cópia privada no GitHub.",
      },
      server: {
        title: "Servidor local",
        readyDetail: "Em execução em http://localhost:{{port}}",
      },
    },
    githubCard: {
      title: "Repositório privado no GitHub",
      badge: "Opcional",
      body: "Crie um repositório privado no GitHub para manter seu código e suas alterações em sigilo. As atualizações continuam vindo do next-vibe.",
      connectedTitle: "Repositório privado conectado",
      connectedOpen: "Abrir no GitHub",
      skippedNotice:
        "Você pulou a configuração do GitHub. Pode conectar um repositório privado quando quiser.",
      reopenButton: "Configurar GitHub",
      skipButton: "Pular por enquanto",
      signedInAs: "Você entrou no GitHub como {{username}}",
      repoNameLabel: "Nome do repositório privado",
      repoNameHelp:
        "O instalador cria um repositório privado na sua conta do GitHub. O remoto upstream continua vinculado ao next-vibe.",
      createButton: "Criar repositório privado",
      creatingButton: "Criando repositório e enviando código...",
      signInButton: "Entrar com GitHub",
      startingSignIn: "Iniciando autenticação...",
      deviceTitle: "Autorizar acesso no GitHub",
      deviceBody:
        "Copie o código de uso único abaixo, abra a página de ativação do GitHub e autorize o acesso. Esta página não guarda tokens.",
      deviceOpenLink: "Abrir página de ativação do GitHub",
      deviceCheckButton: "Já entrei. Verificar novamente",
      manualTitle: "Configuração manual sem a CLI do GitHub",
      manualBody:
        "A CLI do GitHub (gh) ainda precisa ser instalada. Crie um repositório privado vazio no GitHub e execute estes três comandos na pasta da sua cópia local.",
      manualNewRepoLink: "Criar repositório privado no GitHub",
      manualShowCommands: "Mostrar comandos do Git",
      manualHideCommands: "Ocultar comandos do Git",
    },
    handover: {
      continueToSetup: "Abrir assistente de configuração",
      openApp: "Abrir app",
      hint: "Agora configure o acesso de administrador e conecte sua conta do unbottled.ai ou suas chaves de API.",
      completeHint: "A configuração inicial desta instância já está concluída.",
    },
  },
};
