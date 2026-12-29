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
    build: "Build",
  },
  widget: {
    complete: "Build concluído",
    failed: "O build falhou",
    run: "Iniciar build",
    runAgain: "Iniciar novamente",
    errors: "Erros:",
    skipped: "ignorado",
  },
  post: {
    title: "Gerar build do aplicativo",
    titleShort: "Gerar build",
    description: "Gere o build do aplicativo para implantar em produção",
    form: {
      title: "Configuração do build",
      description: "Defina as opções de build",
    },
    fields: {
      package: {
        title: "Gerar build do pacote",
        description: "Gere o build do pacote antes do build do aplicativo",
      },
      skipNextCommand: {
        title: "Pular comando do Next.js",
        description: "Pule o comando de build do Next.js",
      },
      target: {
        title: "Ambiente de destino do build",
        description:
          "Defina o destino do build (por exemplo, 'production' ou 'staging')",
      },
      skipGeneration: {
        title: "Pular geração de código",
        description: "Pule a geração de endpoints da API durante o build",
      },
      generate: {
        title: "Gerar código",
        description: "Gere o código durante o build",
      },
      generateEndpoints: {
        title: "Gerar endpoints",
        description: "Gere os arquivos de endpoints da API durante o build",
      },
      generateSeeds: {
        title: "Gerar arquivos de seed",
        description: "Gere os arquivos de seed do banco durante o build",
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
        description: "Framework ou empacotador de front-end a usar no build",
      },
      webpack: {
        title: "Usar Webpack",
        description:
          "Use webpack no lugar do Turbopack para reduzir o consumo de memória (~7.5 GB contra ~12 GB). Ativado por padrão nos builds Docker de produção.",
      },
      vibeMode: {
        title: "Modo da instância",
        description:
          "Incorpora o modo da instância ao bundle do Next.js. 'agent' identifica a instância pessoal local. 'cloud' identifica a implantação SaaS. 'dev' identifica a instância de desenvolvimento e é o padrão. Substitui NEXT_PUBLIC_VIBE_MODE no .env.",
        options: {
          agent: "Agent (instância pessoal local)",
          cloud: "Cloud (implantação SaaS)",
          dev: "Dev (instância de desenvolvimento, padrão)",
        },
      },
      skipEndpoints: {
        title: "Pular geração de endpoints",
        description: "Pule a geração dos arquivos de endpoints",
      },
      skipSeeds: {
        title: "Pular geração de arquivos de seed",
        description: "Pule a geração dos arquivos de seed do banco",
      },
      skipProdMigrations: {
        title: "Pular migrações de produção",
        description: "Pule as migrações do banco de dados de produção",
      },
      skipProdSeeding: {
        title: "Pular carga inicial de produção",
        description: "Pule a carga de dados iniciais no banco de produção",
      },
      runProdDatabase: {
        title: "Executar operações no banco de produção",
        description: "Execute as operações no banco de produção após o build",
      },
      success: {
        title: "Resultado do build",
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
        title: "Ignorada",
      },
    },
    errors: {
      validation: {
        title: "Falha na validação",
        description: "Os parâmetros de build informados são inválidos",
      },
      network: {
        title: "Erro de rede",
        description: "Falha na conexão de rede durante o build",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre na conta para gerar o build do aplicativo",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para gerar o build do aplicativo",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recursos necessários para o build não encontrados",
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
        description: "Conflito detectado no build",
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
        packageBuildFailed: "Falha no build do pacote: {{error}}",
        buildPrerequisites: "Executando as etapas preparatórias do build...",
        skipGeneration:
          "Pulando a geração de endpoints da API (--skip-generation)",
        generatingEndpoints: "Gerando endpoints da API...",
        generationSuccess: "✅ Geração de código concluída",
        generationFailed: "Falha na geração de código",
        generationFailedDetail: "Falha na geração de código: {{error}}",
        tanstackBuildStart: "Gerando o build do TanStack Start (SSR)...",
        tanstackBuildSuccess: "✅ Build do TanStack Start (SSR) concluído",
        tanstackBuildFailed: "Falha no build do TanStack Start",
        tanstackBuildFailedDetail:
          "Falha no build do TanStack Start: {{error}}",
        skipNextBuild:
          "Pulando o build do Next.js. O package.json vai executá-lo",
        buildingNextjs: "Gerando o build do aplicativo Next.js...",
        nextjsBuildSuccess: "✅ Build do Next.js concluído",
        nextjsBuildFailed: "Falha no build do Next.js: {{error}}",
        nextjsBuildOom:
          "O sistema operacional encerrou o build do Next.js, provavelmente por falta de memória. Sinal: {{signal}}",
        nextjsBuildExitCode:
          "O build do Next.js encerrou com o código {{code}}",
        skipProdDb:
          "Pulando as operações no banco de produção (--run-prod-database=false)",
        buildFailed: "❌ Falha no build: {{error}}",
        unknownError: "erro desconhecido",
        schemaGenerationStart: "Gerando o esquema do banco de dados...",
        schemaGenerationSuccess: "✅ Geração do esquema do banco concluída",
        schemaGenerationFailed: "Falha ao gerar o esquema do banco de dados",
        skipSchemaGeneration:
          "Pulando a geração do esquema do banco de dados (--run-prod-database=false)",
        reportsGenerationStart: "Gerando todos os relatórios...",
        reportsGenerationSuccess: "✅ Todos os relatórios foram gerados",
        reportsGenerationFailed: "Falha ao gerar os relatórios",
        prodDbStart: "🚀 Executando operações no banco de produção...",
        prodDbSuccess: "🎉 Operações no banco de produção concluídas",
        prodDbFailed:
          "❌ O build de produção falhou durante as operações no banco: {{error}}. Tente executar 'docker compose -f docker-compose-dev.yml up -d' para iniciar o banco de dados.",
        prodDbConnectionFailed:
          "❌ O build de produção falhou porque não foi possível conectar ao banco ({{error}}). Confira se ele está em execução e tente iniciá-lo com 'docker compose -f docker-compose-dev.yml up -d'.",
        prodDbNotReady:
          "💡 Este build ainda não pode ser implantado em produção",
        deploymentReady:
          "🚀 Seu aplicativo está pronto para implantação em produção!",
        nextBuildHandled:
          "✅ O comando yarn build vai executar o build do Next.js",
        failedProdMigrations: "Falha ao executar as migrações de produção",
      },
    },
  },
};
