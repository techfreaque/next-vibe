import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Gerenciamento do servidor",
  enum: {
    processStatus: {
      running: "Em execução",
      stopped: "Parado",
      error: "Erro",
    },
    environment: {
      development: "Desenvolvimento",
      production: "Produção",
      testing: "Testes",
      staging: "Homologação",
    },
    mode: {
      development: "Desenvolvimento",
      production: "Produção",
    },
    framework: {
      next: "Next.js",
      tanstack: "TanStack/Vite",
    },
  },
  build: {
    category: "Gerenciamento do servidor",
    tags: {
      build: "Build",
    },
    post: {
      title: "Gerar build do aplicativo",
      description: "Gere o build do aplicativo para publicar em produção",
      form: {
        title: "Configuração do build",
        description: "Defina as opções do build",
      },
      fields: {
        package: {
          title: "Gerar build do pacote",
          description: "Gere o build do pacote antes do aplicativo",
        },
        skipNextCommand: {
          title: "Pular comando do Next.js",
          description: "Não execute o comando de build do Next.js",
        },
        target: {
          title: "Destino do build",
          description:
            "Informe o destino do build, como 'production' ou 'staging'",
        },
        skipGeneration: {
          title: "Pular geração de código",
          description: "Não gere endpoints da API durante o build",
        },
        generate: {
          title: "Gerar código",
          description: "Gere o código durante o build",
        },
        generateEndpoints: {
          title: "Gerar endpoints",
          description: "Gere os arquivos dos endpoints da API durante o build",
        },
        generateSeeds: {
          title: "Gerar seeds",
          description: "Gere os arquivos de dados iniciais durante o build",
        },
        nextBuild: {
          title: "Build do Next.js",
          description: "Execute o build do Next.js",
        },
        migrate: {
          title: "Executar migrações",
          description: "Execute as migrações do banco de dados durante o build",
        },
        seed: {
          title: "Carregar dados iniciais",
          description: "Carregue os dados iniciais no banco durante o build",
        },
        force: {
          title: "Forçar build",
          description: "Continue o build mesmo se ocorrerem erros",
        },
        framework: {
          title: "Framework",
          description: "Framework ou empacotador de front-end usado no build",
        },
        webpack: {
          title: "Usar Webpack",
          description:
            "Use webpack no lugar do Turbopack. Consome menos memória (cerca de 7,5 GB contra 12 GB). Vem ativado por padrão nos builds de produção com Docker.",
        },
        skipEndpoints: {
          title: "Pular geração de endpoints",
          description: "Não gere os arquivos dos endpoints",
        },
        skipSeeds: {
          title: "Pular geração de seeds",
          description: "Não gere os arquivos de dados iniciais",
        },
        skipProdMigrations: {
          title: "Pular migrações de produção",
          description: "Não execute as migrações do banco de produção",
        },
        skipProdSeeding: {
          title: "Pular carga inicial em produção",
          description: "Não carregue dados iniciais no banco de produção",
        },
        runProdDatabase: {
          title: "Executar operações no banco de produção",
          description: "Execute as operações no banco de produção após o build",
        },
        success: {
          title: "Build bem-sucedido",
        },
        output: {
          title: "Saída do build",
        },
        duration: {
          title: "Duração do build (ms)",
        },
        errors: {
          title: "Erros do build",
        },
        steps: {
          title: "Etapas do build",
        },
        label: {
          title: "Etapa",
        },
        ok: {
          title: "Sucesso",
        },
        skipped: {
          title: "Ignorado",
        },
      },
      errors: {
        validation: {
          title: "Falha na validação",
          description: "Os parâmetros do build são inválidos",
        },
        network: {
          title: "Erro de rede",
          description: "A conexão de rede falhou durante o build",
        },
        unauthorized: {
          title: "Não autorizado",
          description: "Entre para gerar o build do aplicativo",
        },
        forbidden: {
          title: "Acesso negado",
          description:
            "Você não tem permissão para gerar o build do aplicativo",
        },
        notFound: {
          title: "Não encontrado",
          description: "Recursos do build não encontrados",
        },
        server: {
          title: "Erro no servidor",
          description: "Ocorreu um erro interno no servidor durante o build",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro desconhecido durante o build",
        },
        conflict: {
          title: "Conflito",
          description: "Foi detectado um conflito no build",
        },
        nextjs_build_failed: {
          title: "Falha no build do Next.js",
          description: "O build do Next.js falhou: {{error}}",
        },
      },
      success: {
        title: "Build concluído",
        description: "Build do aplicativo concluído",
      },
      repository: {
        messages: {
          buildStart: "🚀 Iniciando o build do aplicativo...",
          packageBuildStart: "Gerando o build do pacote...",
          packageBuildSuccess: "✅ Build do pacote concluído",
          packageBuildFailed: "Falha no build do pacote",
          buildPrerequisites: "Executando as etapas preparatórias do build...",
          skipGeneration:
            "Pulando a geração de endpoints da API (--skip-generation)",
          generatingEndpoints: "Gerando endpoints da API...",
          generationSuccess: "✅ Geração de código concluída",
          generationFailed: "Falha na geração de código",
          skipNextBuild:
            "Pulando o build do Next.js. O package.json cuidará dessa etapa.",
          buildingNextjs: "Gerando o build do aplicativo Next.js...",
          nextjsBuildSuccess: "✅ Build do Next.js concluído",
          nextjsBuildFailed: "Falha no build do Next.js",
          skipProdDb:
            "Pulando as operações no banco de produção (--run-prod-database=false)",
          buildFailed: "❌ Falha no build",
          schemaGenerationStart: "Gerando o esquema do banco de dados...",
          schemaGenerationSuccess: "✅ Esquema do banco de dados gerado",
          schemaGenerationFailed: "Falha ao gerar o esquema do banco de dados",
          skipSchemaGeneration:
            "Pulando a geração do esquema do banco (--run-prod-database=false)",
          reportsGenerationStart: "Gerando todos os relatórios...",
          reportsGenerationSuccess: "✅ Todos os relatórios foram gerados",
          reportsGenerationFailed: "Falha ao gerar relatórios",
          prodDbStart: "🚀 Executando operações no banco de produção...",
          prodDbSuccess: "🎉 Operações no banco de produção concluídas",
          prodDbFailed:
            "❌ O build de produção falhou durante as operações no banco de dados",
          prodDbNotReady:
            "💡 Este build ainda não está pronto para publicação em produção",
          deploymentReady:
            "🚀 Seu aplicativo está pronto para publicação em produção!",
          dbConnectionError:
            "Falha na conexão com o banco de dados. Confira se ele está em execução e acessível.",
          dbStartSuggestion:
            "Tente executar 'docker compose -f docker-compose-dev.yml up -d' para iniciar o banco de dados",
          nextBuildHandled: "✅ O comando yarn build fará o build do Next.js",
          failedProdMigrations: "Falha ao executar as migrações de produção",
        },
      },
    },
  },
  dev: {
    category: "Gerenciamento do servidor",

    post: {
      title: "Dev",
      description: "Endpoint de desenvolvimento",
      form: {
        title: "Configuração de desenvolvimento",
        description: "Defina os parâmetros de desenvolvimento",
      },
      response: {
        title: "Resposta",
        description: "Dados de resposta do ambiente de desenvolvimento",
      },
      fields: {
        debug: {
          title: "Modo de depuração",
          description:
            "Ative o modo de depuração para ver uma saída mais detalhada",
        },
        skipDbSetup: {
          title: "Pular configuração do banco",
          description: "Pule as etapas de configuração do banco de dados",
        },
        skipNextCommand: {
          title: "Pular comando do Next.js",
          description: "Não inicie o servidor de desenvolvimento do Next.js",
        },
        skipDbReset: {
          title: "Pular reinicialização do banco",
          description:
            "Não execute a operação de reinicialização do banco de dados",
        },

        port: {
          title: "Porta",
          description: "Número da porta do servidor de desenvolvimento",
        },
        skipGeneratorWatcher: {
          title: "Pular monitor de geração de código",
          description:
            "Não inicie o monitor que aciona a geração automática de código",
        },
        generatorWatcherInterval: {
          title: "Intervalo do gerador",
          description: "Intervalo do monitor de geração, em milissegundos",
        },
        skipTaskRunner: {
          title: "Pular executor de tarefas",
          description: "Não inicie o executor de tarefas",
        },
        skipMigrations: {
          title: "Pular migrações",
          description: "Não execute as migrações do banco de dados",
        },
        skipMigrationGeneration: {
          title: "Pular geração de migrações",
          description: "Não gere migrações automaticamente",
        },
        skipSeeding: {
          title: "Pular carga de dados iniciais",
          description: "Não carregue os dados iniciais no banco",
        },
        framework: {
          title: "Framework",
          description: "Framework ou empacotador de front-end a usar",
        },
        profile: {
          title: "Perfil de desempenho",
          description:
            "Ativa o perfil de desempenho com NEXT_TURBOPACK_TRACING=1 (rastro em .next/dev/trace-turbopack) e NEXT_CPU_PROF=1 (grava .cpuprofile ao encerrar)",
        },
        success: {
          title: "Sucesso",
        },
        output: {
          title: "Saída",
        },
        duration: {
          title: "Duração",
        },
        serverUrl: {
          title: "URL do servidor",
        },
        databaseStatus: {
          title: "Status do banco de dados",
        },
        processes: {
          title: "Processos",
        },
        errors: {
          title: "Erros",
        },
      },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description: "Entre para continuar",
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
          description: "Acesso negado",
        },
        notFound: {
          title: "Não encontrado",
          description: "Recurso não encontrado",
        },
        conflict: {
          title: "Conflito",
          description: "Houve um conflito de dados",
        },
      },
      success: {
        title: "Sucesso",
        description: "Operação concluída",
      },
    },
  },
  health: {
    category: "Gerenciamento do servidor",

    tag: "Integridade",
    get: {
      title: "Verificação de integridade",
      description: "Consulte o status e o diagnóstico do servidor",
      form: {
        title: "Opções da verificação de integridade",
        description: "Defina os parâmetros da verificação de integridade",
      },
      fields: {
        detailed: {
          title: "Relatório detalhado",
          description: "Inclua informações detalhadas do sistema",
        },
        includeDatabase: {
          title: "Incluir banco de dados",
          description: "Inclua as verificações do banco de dados",
        },
        includeTasks: {
          title: "Incluir tarefas",
          description: "Inclua as verificações do executor de tarefas",
        },
        includeSystem: {
          title: "Incluir sistema",
          description: "Inclua informações sobre os recursos do sistema",
        },
      },
      response: {
        status: {
          title: "Status",
          description: "Status geral do servidor",
        },
        timestamp: {
          title: "Data e hora",
          description: "Data e hora da verificação",
        },
        uptime: {
          title: "Tempo em execução",
          description: "Tempo de execução do servidor em segundos",
        },
        environment: {
          title: "Ambiente",
          description: "Informações sobre o ambiente do servidor",
          name: {
            title: "Nome do ambiente",
          },
          nodeEnv: {
            title: "Ambiente do Node",
          },
          platform: {
            title: "Plataforma",
          },
          supportsTaskRunners: {
            title: "Compatível com executores de tarefas",
          },
        },
        database: {
          title: "Status do banco de dados",
          description: "Status da conexão com o banco de dados",
          status: {
            title: "Status da conexão",
          },
          responseTime: {
            title: "Tempo de resposta (ms)",
          },
          error: {
            title: "Mensagem de erro",
          },
        },
        tasks: {
          title: "Status das tarefas",
          description: "Status do executor de tarefas",
          runnerStatus: {
            title: "Status do executor",
          },
          activeTasks: {
            title: "Tarefas ativas",
          },
          totalTasks: {
            title: "Total de tarefas",
          },
          errors: {
            title: "Total de erros",
          },
          lastError: {
            title: "Último erro",
          },
        },
        system: {
          title: "Informações do sistema",
          description: "Informações sobre os recursos do sistema",
          memory: {
            title: "Uso de memória",
            description: "Informações sobre a memória do sistema",
            used: {
              title: "Memória em uso",
            },
            total: {
              title: "Memória total",
            },
            percentage: {
              title: "Uso de memória (%)",
            },
          },
          cpu: {
            title: "Uso de CPU",
            description: "Informações sobre a CPU do sistema",
            usage: {
              title: "Uso de CPU (%)",
            },
            loadAverage: {
              title: "Carga média",
            },
          },
          disk: {
            title: "Uso de disco",
            description: "Informações sobre o disco do sistema",
            available: {
              title: "Espaço disponível",
            },
            total: {
              title: "Espaço total",
            },
            percentage: {
              title: "Uso de disco (%)",
            },
          },
        },
        checks: {
          title: "Verificações de integridade",
          description: "Verificações de cada componente",
          item: {
            title: "Verificação de integridade",
            description: "Resultado de uma verificação",
            name: {
              title: "Nome da verificação",
            },
            status: {
              title: "Status da verificação",
            },
            message: {
              title: "Mensagem da verificação",
            },
            duration: {
              title: "Duração (ms)",
            },
          },
        },
      },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description: "Entre para continuar",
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
          description: "Acesso negado",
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
          description: "Há alterações não salvas",
        },
      },
      success: {
        title: "Sucesso",
        description: "Verificação de integridade concluída",
      },
    },
  },
  start: {
    category: "Gerenciamento do servidor",
    tags: {
      start: "Iniciar",
    },
    post: {
      title: "Iniciar servidor de produção",
      description:
        "Inicie o servidor de produção com as tarefas preparatórias e o Next.js",
      form: {
        title: "Configuração da inicialização",
        description: "Defina os parâmetros de inicialização do servidor",
      },
      response: {
        title: "Resposta",
        description: "Dados de resposta da inicialização",
      },
      fields: {
        skipPre: {
          title: "Pular tarefas preparatórias",
          description:
            "Não execute as tarefas preparatórias antes de iniciar o servidor",
        },
        skipNextCommand: {
          title: "Pular comando do Next.js",
          description: "Não execute o comando de inicialização do Next.js",
        },
        mode: {
          title: "Modo do servidor",
          description:
            "Escolha os subsistemas: all (padrão), web (só Next.js e WS), tasks (só o executor de tarefas)",
          options: {
            all: "Todos (padrão)",
            web: "Só web (Next.js e WebSocket)",
            tasks: "Só tarefas (executor de cron)",
          },
        },
        seed: {
          title: "Carregar dados iniciais",
          description: "Carregue os dados iniciais no banco ao iniciar",
        },
        dbSetup: {
          title: "Configuração do banco de dados",
          description:
            "Configure o banco de dados e execute as migrações ao iniciar",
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
          title: "Perfil de desempenho",
          description:
            "Ativa o perfil de desempenho no servidor Next.js de produção com NEXT_CPU_PROF=1 (grava .cpuprofile ao encerrar)",
        },
        framework: {
          title: "Framework",
          description: "Framework ou empacotador de front-end a iniciar",
        },
        skipTaskRunner: {
          title: "Pular executor de tarefas",
          description: "Não inicie o executor de tarefas",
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
          title: "Não autorizado",
          description: "Entre para continuar",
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
          description: "Acesso negado",
        },
        notFound: {
          title: "Não encontrado",
          description: "Recurso não encontrado",
        },
        conflict: {
          title: "Conflito",
          description: "Houve um conflito de dados",
        },
        tanstackBuildNotFound:
          "Build do TanStack Start não encontrado. Você executou 'vibe build --tanstack'?",
        tanstackServerExited:
          "O servidor TanStack Start encerrou logo após iniciar",
        nextBuildNotFound:
          "Build .next-prod não encontrado. Você executou 'vibe build'?",
        startFailed: "Falha ao iniciar o servidor",
      },
      success: {
        title: "Sucesso",
        description: "Operação concluída",
      },
      repository: {
        messages: {
          startingServer: "🚀 Iniciando o servidor de produção...",
          environment: "✅ Ambiente: ",
          runningPreTasks: "Executando as tarefas preparatórias...",
          runningMigrations: "Executando as migrações do banco de dados...",
          migrationsCompleted: "✅ Migrações do banco de dados concluídas",
          failedMigrations: "Falha ao executar as migrações",
          seedingDatabase: "Carregando os dados iniciais no banco...",
          seedingCompleted: "✅ Dados iniciais carregados no banco",
          failedSeeding: "Falha ao carregar os dados iniciais no banco",
          startingTaskRunner: "Iniciando o executor de tarefas de produção...",
          failedTaskRunner:
            "Falha ao iniciar o executor de tarefas de produção",
          taskRunnerStarted: "✅ Executor de tarefas de produção iniciado com ",
          taskRunnerStartedSuffix: " tarefas",
          taskRunnerSkipped:
            "Executor de tarefas de produção ignorado (opção --skip-task-runner)",
          skipNextStart:
            "Pulando a inicialização do Next.js. O package.json cuidará dessa etapa.",
          serverWillStart: "O package.json iniciará o servidor de produção",
          serverAvailable: "O servidor estará disponível em http://localhost:",
          startupPrepared: "✅ Inicialização do servidor de produção preparada",
          failedStart: "❌ Falha ao iniciar o servidor de produção: ",
          gracefulShutdown:
            "Encerramento ordenado solicitado ao executor de tarefas de produção",
        },
      },
    },
  },
};
