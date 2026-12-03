import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Operações do banco de dados",

  tag: "migração",
  post: {
    title: "Migração do banco de dados",
    titleShort: "Migrar banco",
    description: "Execute migrações do banco de dados",
    form: {
      title: "Configuração da migração",
      description: "Configure as opções de migração do banco de dados",
    },
    response: {
      title: "Resultado da migração",
      description: "Resultados da operação de migração",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de migração inválidos",
      },
      internal: {
        title: "Erro interno",
        description: "A migração falhou",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description:
          "Você precisa se autenticar para executar operações de migração",
      },
      forbidden: {
        title: "Acesso negado",
        description:
          "Você não tem permissão para executar operações de migração",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recursos de migração não encontrados",
      },
      server: {
        title: "Erro no servidor",
        description: "Erro interno do servidor durante a migração",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido durante a migração",
      },
      conflict: {
        title: "Conflito",
        description: "Foi detectado um conflito na migração",
      },
      network: {
        title: "Erro de rede",
        description: "Erro de rede durante a migração",
        detail: "A migração falhou: {{error}}",
        exitCode: "drizzle-kit migrate terminou com o código {{code}}",
      },
    },
    success: {
      title: "Migração concluída",
      description: "A migração do banco de dados terminou",
    },
  },
  fields: {
    generate: {
      title: "Gerar migrações",
      description:
        "Gere arquivos de migração a partir das alterações do schema",
    },
    redo: {
      title: "Refazer última migração",
      description: "Reverta e reaplique a última migração",
    },
    schema: {
      title: "Schema do banco de dados",
      description: "Schema de destino do banco de dados (padrão: public)",
    },
    success: {
      title: "Resultado",
    },
    migrationsRun: {
      title: "Migrações executadas",
    },
    migrationsGenerated: {
      title: "Migrações geradas",
    },
    output: {
      title: "Saída",
    },
    duration: {
      title: "Duração (ms)",
    },
  },
  errors: {
    validation: {
      title: "Erro de validação",
      description: "Parâmetros de migração inválidos",
    },
    internal: {
      title: "Erro interno",
      description: "A migração falhou",
    },
    unauthorized: {
      title: "Acesso não autorizado",
      description:
        "Você precisa se autenticar para executar operações de migração",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Você não tem permissão para executar operações de migração",
    },
    notFound: {
      title: "Não encontrado",
      description: "Recursos de migração não encontrados",
    },
    server: {
      title: "Erro no servidor",
      description: "Erro interno do servidor durante a migração",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro desconhecido durante a migração",
    },
    conflict: {
      title: "Conflito",
      description: "Foi detectado um conflito na migração",
    },
    generationFailed: "Não foi possível gerar as migrações: {{message}}",
    generationFailedWithCode:
      "A geração de migrações falhou com o código {{code}}: {{output}}",
    migrationFailed: "Não foi possível executar as migrações: {{message}}",
  },
  success: {
    title: "Migração concluída",
    description: "A migração do banco de dados terminou",
  },
  status: {
    pending: "Pendente",
    running: "Em execução",
    success: "Sucesso",
    failed: "Falhou",
    rolledBack: "Revertida",
  },
  direction: {
    up: "Aplicar",
    down: "Reverter",
  },
  environment: {
    development: "Desenvolvimento",
    staging: "Homologação",
    production: "Produção",
  },
  messages: {
    dryRun: "SIMULAÇÃO: as migrações seriam executadas",
    generatingMigrations: "Geração de migrações:\n{{output}}\n",
    noMigrationsFolder: "Nenhuma pasta de migrações encontrada",
    noMigrationFiles: "Nenhum arquivo de migração encontrado",
    executedMigrations: "{{count}} migrações executadas com sucesso",
    redoNotImplemented:
      "A função de refazer a migração seria implementada aqui",
    repairCompleted: "Reparo da migração concluído",
    repairDryRun: "Simulação: o reparo da migração seria executado",
    trackingReset: "Histórico de migrações redefinido",
    productionCompleted: "Migrações de produção concluídas",
    productionWithBackup: " (com backup)",
    syncCompleted: "Sincronização das migrações concluída ({{direction}})",
    failedToGenerate: "Não foi possível gerar as migrações: {{error}}",
    failedToExecute: "Não foi possível executar as migrações: {{error}}",
    failedToRedo: "Não foi possível refazer a migração: {{error}}",
  },
};
