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
    rebuild: "Recompilação",
  },
  post: {
    title: "Recompilar e reiniciar",
    titleShort: "Recompilar",
    description:
      "Recompile o app e reinicie o servidor Next.js em execução. São 6 etapas, nesta ordem: 1) geração de código, 2) vibe check (verificação de qualidade do código), 3) build de produção do Next.js, 4) migrações do banco de dados, 5) carga de dados iniciais, 6) reinício via SIGUSR1. Qualquer erro no vibe check bloqueia o build. Use 'vibe check' ou a ferramenta MCP check para ver os detalhes. ATENÇÃO: a resposta HTTP pode ser interrompida se o servidor reiniciar antes de concluí-la.",
    form: {
      title: "Recompilar e reiniciar",
      description: "Recompile o app e reinicie o servidor.",
    },
    fields: {
      framework: {
        title: "Framework",
        description: "Framework que você quer compilar e reiniciar",
      },
      webpack: {
        title: "Webpack",
        description: "Use webpack no lugar do Turbopack (padrão: true).",
      },
      success: {
        title: "Resultado",
      },
      errors: {
        title: "Erros",
      },
      duration: {
        title: "Duração",
      },
      steps: {
        title: "Etapas",
      },
    },
    steps: {
      codegen: "Geração de código",
      vibeCheck: "Vibe check",
      nextBuild: "Build do Next.js",
      migrate: "Migrações",
      seed: "Carga de dados iniciais",
      restart: "Reinício",
      codegenFailed: "Falha na geração de código: {{error}}",
      vibeCheckFailed:
        "Vibe check: {{errors}} erros e {{warnings}} avisos. Use 'vibe check' ou a ferramenta MCP check para ver os detalhes.",
      vibeCheckError: "O vibe check falhou: {{error}}",
      buildFailed: "O build do Next.js falhou: {{error}}",
      buildOom:
        "O sistema operacional encerrou o build do Next.js, provavelmente por falta de memória. Sinal: {{signal}}",
      buildExitCode: "O build do Next.js terminou com o código {{code}}",
      migrationFailed: "A migração falhou: {{error}}",
      seedingFailed: "A carga de dados iniciais falhou: {{error}}",
      restartFailed: "Falha ao reiniciar o servidor: {{error}}",
      unknownError: "erro desconhecido",
      noPidFile:
        "Arquivo .vibe-pid não encontrado. O comando vibe start está em execução?",
      invalidPid: "PID inválido em .vibe-pid: {{pid}}",
      processNotRunning: "O processo {{pid}} não está em execução.",
      signalFailed: "Falha ao enviar SIGUSR1: {{error}}",
    },
    errors: {
      validation: {
        title: "Falha na validação",
        description: "Os parâmetros de recompilação são inválidos.",
      },
      network: {
        title: "Erro de rede",
        description: "A conexão de rede falhou durante a recompilação.",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre para recompilar o app.",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para recompilar o app.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos os recursos para recompilar.",
      },
      server: {
        title: "Erro no servidor",
        description:
          "O servidor encontrou um erro interno durante a recompilação.",
        buildFailed: "O build falhou: {{error}}",
        migrationsFailed: "As migrações falharam: {{error}}",
        rebuildFailed: "A recompilação falhou: {{error}}",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido durante a recompilação.",
      },
      conflict: {
        title: "Conflito",
        description: "Já há uma recompilação em andamento.",
      },
    },
    success: {
      title: "Recompilação concluída",
      description: "O app foi recompilado e o servidor reiniciou.",
    },
    widget: {
      rebuildComplete: "Recompilação concluída",
      rebuildFailed: "Falha na recompilação",
      errors: "Erros:",
      runRebuild: "Recompilar",
      runAgain: "Executar de novo",
      skipped: "etapa pulada",
    },
  },
};
