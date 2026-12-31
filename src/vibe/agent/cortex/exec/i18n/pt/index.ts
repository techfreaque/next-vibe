import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Executar comando",
    titleShort: "Executar comando",
    description:
      "Execute um comando do shell em uma máquina. Aceita apenas caminhos /ssh/. O terminal mantém o diretório de trabalho entre chamadas. Novas sessões começam no diretório de montagem padrão, se houver um configurado. Use o caminho /ssh/ completo retornado por cortex-list. Para retomar uma sessão do terminal, copie terminalId de cortex-exec ou cortex-terminals. Sem terminalId, será usado o terminal padrão.",
    dynamicTitle: "{{path}}: {{command}}",
    status: {
      loading: "Executando...",
      done: "Concluído",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Máquina",
        description:
          'Caminho da máquina SSH. Comece com /ssh/. Use cortex-list(path="/ssh") para encontrar as máquinas e seus pontos de montagem.',
      },
      command: {
        label: "Comando",
        description: "Comando do shell a executar",
        placeholder: "echo hello",
      },
      workingDir: {
        label: "Diretório de trabalho",
        description:
          "Defina outro diretório de trabalho (cwd) para este comando. Se deixar em branco, o comando usa o diretório atual do terminal.",
        placeholder: "/home/user/project",
      },
      terminalId: {
        label: "ID do terminal",
        description:
          "Reutilize uma sessão específica do terminal. Se deixar em branco, o comando usa o terminal padrão da conexão.",
      },
      timeoutMs: {
        label: "Tempo limite (ms)",
        description:
          "Tempo máximo de execução. Padrão de 30000 ms, limite de 300000 ms.",
        placeholder: "30000",
      },
    },
    submitButton: {
      label: "Executar",
      loadingText: "Executando...",
    },
    response: {
      output: { content: "Saída" },
      exitCode: { title: "Código de saída" },
      cwd: { content: "Diretório de trabalho" },
      terminalId: { content: "ID do terminal" },
      backend: { title: "Backend" },
      truncated: { title: "Truncado" },
    },
    errors: {
      validation: {
        title: "Dados inválidos",
        description: "Confira o caminho e o comando",
      },
      network: {
        title: "Sem conexão",
        description: "Não foi possível acessar o servidor",
      },
      unauthorized: {
        title: "Entre na sua conta",
        description: "Entre primeiro",
      },
      forbidden: {
        title: "Sem acesso",
        description: "Você não tem permissão para acessar esta máquina",
      },
      notFound: {
        title: "Máquina não encontrada",
        description: "Nenhuma conexão SSH ou instância remota neste caminho",
      },
      server: { title: "Falha na execução", description: "O comando falhou" },
      unknown: { title: "Erro", description: "Algo deu errado" },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve ou descarte as alterações primeiro",
      },
      conflict: {
        title: "Conflito de sessão",
        description: "A sessão do terminal está ocupada",
      },
    },
    success: {
      title: "Comando concluído",
      description: "O comando foi executado",
    },
  },
  errors: {
    invalidWorkingDir:
      "O diretório de trabalho deve ser um caminho absoluto sem '..'",
    commandTimedOut: "O comando excedeu o tempo limite",
    invalidPath: "O caminho deve começar com /ssh/",
    noConnection: "Nenhuma conexão encontrada neste caminho",
    noConnectionHosted:
      "Não há nenhuma conexão neste caminho. O computador onde este servidor funciona está fechado aqui: só dá para usar conexões SSH salvas.",
    localMachineClosed:
      "Esta instalação não dá acesso ao computador onde funciona, por isso nenhuma execução trabalha lá numa pasta de projeto. O operador pode permitir com SSH_LOCAL_MACHINE=true.",
    connectionNotFound: "Conexão não encontrada",
    encryptionFailed:
      "A criptografia falhou. A chave JWT_SECRET_KEY pode ser inválida",
    connectTimeout: "A conexão excedeu o tempo limite",
    sshAuthFailed: "A autenticação SSH falhou",
    sshConnectionFailed: "A conexão SSH falhou",
    fingerprintMismatch:
      "A impressão digital do host mudou, o que indica um possível risco de segurança. Exclua a conexão e adicione-a novamente.",
    terminalNotFound:
      "Não há terminal aberto com este terminalId. Deixe terminalId de fora para usar o terminal padrão ou veja os abertos com cortex-terminals.",
    projectOnly:
      "Esta execução trabalha em {{folder}} neste computador e fica por lá. Instâncias conectadas, outras máquinas, tarefas agendadas e terminais com mais permissões estão fechados para ela.",
    sandboxUnavailable:
      "Este computador não tem uma sandbox funcionando (bubblewrap no Linux), então nenhum comando roda na pasta do projeto. Instale o bubblewrap ou dê acesso total à execução.",
    remoteNotSupported:
      'Daqui, o cortex-exec não abre um shell na instância conectada "{{instanceId}}". Execute o comando nessa instância: execute-tool com instanceId "{{instanceId}}", toolName "cortex-exec" e um caminho que o cortex-list mostre lá em /ssh.',
  },
  log: {
    execComplete: "Comando executado",
    openedLocal: "Terminal local aberto",
    failedLocal: "Não foi possível abrir o terminal local",
    openedSsh: "Terminal SSH aberto",
    failedFingerprint: "Não foi possível salvar a impressão digital",
    failedPty: "Não foi possível abrir o PTY via SSH",
    escalated: "O comando demorado passou a rodar como tarefa em segundo plano",
  },
  widget: {
    title: "Terminal",
    back: "Voltar",
    machineLabel: "Máquina",
    machinePlaceholder: "/ssh/local-machine",
    placeholder: "Digite um comando...",
    runButton: "Executar",
    running: "Executando...",
    clearButton: "Limpar",
    ctrlEnterHint: "Ctrl+Enter para executar",
    exitCodeLabel: "Código de saída",
    backendLabel: "Backend",
    cwdLabel: "Diretório de trabalho",
    terminalLabel: "Terminal",
    truncatedWarning: "Saída truncada",
    emptyOutput: "Sem saída",
    outputLabel: "A saída aparece aqui",
    outputTitle: "Saída",
    historyTitle: "Histórico",
    noHistory: "Nenhum comando até agora",
    manageConnections: "Conexões",
    viewTerminals: "Terminais",
    successStatus: "Sucesso",
    failedStatus: "Falhou",
    picker: {
      browse: "Explorar",
      cancel: "Cancelar",
      machinesTitle: "Escolha uma máquina",
      machines: "Máquinas",
      loading: "Carregando...",
      noMachines: "Nenhuma máquina configurada",
      defaultBadge: "Padrão",
      useDir: "Usar este diretório",
      emptyDir: "Diretório vazio",
    },
  },
};
