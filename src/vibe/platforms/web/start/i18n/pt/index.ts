import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Gerenciamento do servidor",
  enum: {
    framework: {
      next: "Next.js",
      tanstack: "TanStack/Vite",
    },
  },
  tags: {
    start: "Iniciar",
  },
  post: {
    title: "Iniciar servidor de produção",
    titleShort: "Iniciar servidor",
    description:
      "Inicie o servidor de produção com as tarefas de preparação e o Next.js",
    form: {
      title: "Configuração da inicialização",
      description: "Configure os parâmetros de inicialização do servidor",
    },
    response: {
      title: "Resposta",
      description: "Dados retornados pela inicialização",
    },
    fields: {
      skipPre: {
        title: "Pular tarefas de preparação",
        description: "Pule as tarefas de preparação do servidor",
      },
      skipNextCommand: {
        title: "Pular comando do Next.js",
        description: "Pule o comando de inicialização do Next.js",
      },
      mode: {
        title: "Modo do servidor",
        description:
          "Componentes a executar: all (padrão), web (só Next.js e WS), tasks (só o executor de tarefas)",
        options: {
          all: "Todos (padrão)",
          web: "Só web (Next.js e WebSocket)",
          tasks: "Só tarefas (executor de cron)",
        },
      },
      seed: {
        title: "Popular banco de dados",
        description: "Insira os dados iniciais no banco ao iniciar",
      },
      dbSetup: {
        title: "Configurar banco de dados",
        description:
          "Configure o banco de dados e aplique as migrações ao iniciar",
      },
      taskStandby: {
        title: "Reserva para tarefas",
        description:
          "Assume as tarefas agendadas que outro servidor deixou atrasadas. Sem efeito quando o executor de tarefas está ativo",
      },
      taskRunner: {
        title: "Executor de tarefas",
        description: "Inicie o executor de tarefas",
      },
      nextServer: {
        title: "Servidor Next.js",
        description: "Inicie o servidor Next.js",
      },
      port: {
        title: "Porta",
        description: "Número da porta do servidor",
      },
      profile: {
        title: "Perfil de CPU",
        description:
          "Gera um perfil de CPU do servidor Next.js de produção com o --cpu-prof do Bun e grava .cpuprofile ao encerrar.",
      },
      framework: {
        title: "Framework",
        description: "Framework ou empacotador de frontend a iniciar",
      },
      vibeMode: {
        title: "Modo da instância",
        description:
          "Define outro modo para a instância em tempo de execução e altera o pacote compilado. 'agent' = instância local pessoal. 'cloud' = SaaS. 'dev' = instância de desenvolvimento.",
        options: {
          agent: "Agente (instância local pessoal)",
          cloud: "Nuvem (implantação SaaS)",
          dev: "Desenvolvimento (instância para programar)",
        },
      },
      skipTaskRunner: {
        title: "Pular executor de tarefas",
        description: "Pule a inicialização do executor de tarefas",
      },
      success: {
        title: "Sucesso",
      },
      serverStarted: {
        title: "Servidor iniciado",
      },
      output: {
        title: "Saída",
      },
      serverInfo: {
        title: "Informações do servidor",
      },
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
      tanstackBuildNotFound:
        "Não encontramos um build do TanStack Start. Você rodou 'vibe build --tanstack'?",
      tanstackServerExited:
        "O servidor TanStack Start encerrou logo após iniciar",
      nextBuildNotFound:
        "Não encontramos um build em .next-prod. Você rodou 'vibe build'?",
      startFailed: "Não foi possível iniciar o servidor",
    },
    success: {
      title: "Sucesso",
      description: "A operação foi concluída",
    },
    repository: {
      messages: {
        startingServer: "🚀 Iniciando o servidor de produção...",
        environment: "✅ Ambiente: ",
        runningPreTasks: "Executando tarefas de preparação...",
        runningMigrations: "Executando migrações do banco de dados...",
        migrationsCompleted: "✅ Migrações do banco de dados concluídas",
        failedMigrations: "Não foi possível executar as migrações",
        seedingDatabase: "Inserindo dados iniciais no banco...",
        seedingCompleted: "✅ Dados iniciais inseridos no banco",
        failedSeeding: "Não foi possível inserir os dados iniciais",
        startingTaskRunner: "Iniciando o executor de tarefas de produção...",
        failedTaskRunner:
          "Não foi possível iniciar o executor de tarefas de produção",
        taskRunnerStarted: "✅ Executor de tarefas de produção iniciado com ",
        taskRunnerStartedSuffix: " tarefas",
        taskRunnerSkipped:
          "Executor de tarefas de produção ignorado (opção --skip-task-runner)",
        skipNextStart:
          "Pulando a inicialização do Next.js. O package.json cuida disso.",
        serverWillStart: "O package.json vai iniciar o servidor de produção",
        serverAvailable: "O servidor ficará disponível em http://localhost:",
        startupPrepared: "✅ Tudo pronto para iniciar o servidor de produção",
        failedStart: "❌ Não foi possível iniciar o servidor de produção: ",
        gracefulShutdown:
          "Solicitação de encerramento controlado do executor de tarefas de produção",
      },
    },
  },
};
