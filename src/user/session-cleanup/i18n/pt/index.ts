import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Usuários",

  post: {
    title: "Limpeza de sessões",
    titleShort: "Limpar sessões",
    description: "Remove sessões e tokens expirados de usuários",
    tag: "Limpeza de sessões",
    container: {
      title: "Limpeza de sessões",
      description: "Configure e execute a limpeza de sessões",
    },
    fields: {
      sessionRetentionDays: {
        label: "Dias de retenção de sessões",
        description: "Número de dias para manter sessões",
      },
      tokenRetentionDays: {
        label: "Dias de retenção de tokens",
        description: "Número de dias para manter tokens",
      },
      batchSize: {
        label: "Tamanho do lote",
        description: "Número de registros processados por lote",
      },
      dryRun: {
        label: "Simulação",
        description: "Executa sem excluir registros de verdade",
      },
    },
    response: {
      sessionsDeleted: "Sessões excluídas",
      tokensDeleted: "Tokens excluídos",
      totalProcessed: "Total processado",
      executionTimeMs: "Tempo de execução (ms)",
    },
    errors: {
      unauthorized: {
        title: "Login necessário",
        description:
          "Você precisa ser administrador para executar a limpeza de sessões",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Permissão negada",
      },
      server: {
        title: "Erro no servidor",
        description: "Erro interno no servidor durante a limpeza",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      validation: {
        title: "Erro de validação",
        description: "Configuração de limpeza inválida",
      },
    },
    success: {
      title: "Limpeza de sessões concluída",
      description: "Sessões e tokens limpos com sucesso",
    },
  },
  task: {
    name: "Limpeza de sessões",
    description:
      "Remove sessões expiradas de usuários para manter a segurança do sistema",
    purpose: "Remove sessões expiradas para manter a segurança e o desempenho",
    impact:
      "Melhora o desempenho e a segurança do sistema ao remover dados antigos de sessão",
    rollback: "Não há reversão aplicável para operações de limpeza",
  },
  errors: {
    default: "Ocorreu um erro durante a limpeza de sessões",
    execution_failed: {
      title: "Falha na limpeza de sessões: {{error}}",
      description: "Não foi possível limpar as sessões expiradas",
    },
    partial_failure: {
      title: "Falha parcial na limpeza de sessões: {{errors}}",
      description: "Algumas sessões não puderam ser removidas",
    },
    unknown_error: {
      title: "Erro desconhecido na limpeza de sessões",
      description: "Ocorreu um erro desconhecido durante a limpeza de sessões",
    },
    invalid_session_retention: {
      title: "Retenção de sessões inválida",
      description: "Período de retenção de sessões inválido",
    },
    invalid_token_retention: {
      title: "Retenção de tokens inválida",
      description: "Período de retenção de tokens inválido",
    },
    invalid_batch_size: {
      title: "Tamanho de lote inválido",
      description: "Tamanho de lote inválido para a limpeza",
    },
    validation_failed: {
      title: "Falha na validação",
      description: "A validação da configuração de limpeza de sessões falhou",
    },
  },
  success: {
    title: "Limpeza de sessões concluída",
    description: "Sessões expiradas limpas com sucesso",
  },
  monitoring: {
    alertTrigger: "A tarefa de limpeza de sessões falhou",
  },
  documentation: {
    overview:
      "Esta tarefa remove sessões expiradas de usuários do sistema para manter a segurança e o desempenho",
  },
};
