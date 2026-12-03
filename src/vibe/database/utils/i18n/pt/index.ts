import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Operações do banco de dados",

  dockerOperations: {
    title: "Operações do Docker",
    description: "Execute comandos do Docker e gerencie contêineres",
    category: "Docker",
    tags: {
      docker: "Docker",
      utils: "Utilitários",
      dockeroperations: "Operações do Docker",
    },
    container: {
      title: "Operações do Docker",
      description: "Execute comandos do Docker com tratamento de erros",
    },
    fields: {
      command: {
        label: "Comando do Docker",
        description: "Comando do Docker que você quer executar",
        placeholder: "docker ps",
      },
      options: {
        label: "Opções de execução",
        description: "Configurações para executar o comando",
        placeholder: "Configure o tempo limite e as opções de log",
      },
    },
    response: {
      success: {
        label: "Resultado da execução",
      },
      output: {
        label: "Saída do comando",
      },
      error: {
        label: "Detalhes do erro",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros inválidos para o comando do Docker",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "A autenticação é obrigatória para operar o Docker",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Sem permissão para operar o Docker",
      },
      internal: {
        title: "Erro do Docker",
        description: "O comando do Docker falhou",
      },
      timeout: {
        title: "Tempo limite do comando",
        description: "O comando do Docker ultrapassou o tempo limite",
      },
      executionFailed: {
        title: "Falha na execução",
        description: "O comando do Docker falhou",
      },
      composeDownFailed: {
        title: "Falha no Compose Down",
        description: "O Docker Compose não conseguiu executar down",
      },
      composeUpFailed: {
        title: "Falha no Compose Up",
        description: "O Docker Compose não conseguiu executar up",
      },
    },
    success: {
      title: "Comando do Docker concluído",
      description: "O Docker executou o comando",
    },
    messages: {
      executingCommand: "Executando comando do Docker: {command}",
      timeoutError:
        "O comando do Docker atingiu o tempo limite após {timeout} ms: {command}",
      commandFailed:
        "O comando do Docker falhou com o código {code}: {command}",
      executionFailed:
        "Não foi possível executar o comando do Docker: {command}",
      commandError: "Erro no comando do Docker: {error}",
    },
  },
  title: "Utilitários do banco de dados",
  titleShort: "Utilitários do banco",
  description: "Funções auxiliares para operar o banco de dados",
  tag: "utils",
  includeDetails: {
    title: "Incluir detalhes",
    description: "Inclua informações detalhadas na resposta",
  },
  checkConnections: {
    title: "Verificar conexões",
    description: "Verifique o status das conexões com o banco de dados",
  },
  status: {
    title: "Estado operacional",
  },
  timestamp: {
    title: "Data e hora",
  },
  connections: {
    title: "Status da conexão",
    primary: "Conexão primária",
    replica: "Conexão com a réplica",
  },
  details: {
    title: "Detalhes do banco de dados",
    version: "Versão",
    uptime: "Tempo em execução (segundos)",
    activeConnections: "Conexões ativas",
    maxConnections: "Limite de conexões",
  },
  errors: {
    health_check_failed:
      "Falha ao verificar o estado do banco de dados: {{error}}",
    connection_failed: "Falha na conexão com o banco de dados: {{error}}",
    stats_failed:
      "Não foi possível consultar as estatísticas do banco de dados: {{error}}",
    docker_check_failed:
      "Falha ao verificar a disponibilidade do Docker: {{error}}",
    reset_failed: "Falha ao redefinir o banco de dados",
    manage_failed: "Falha na operação de gerenciamento do banco de dados",
    reset_operation_failed: "Falha na redefinição",
    validation: {
      title: "Erro de validação",
      description: "Parâmetros inválidos para os utilitários do banco de dados",
    },
    unauthorized: {
      title: "Não autorizado",
      description:
        "A autenticação é obrigatória para usar os utilitários do banco de dados",
    },
    internal: {
      title: "Erro interno",
      description: "Falha na operação do utilitário do banco de dados",
    },
  },
  success: {
    title: "Operação concluída",
    description: "Os utilitários do banco de dados concluíram as operações",
  },
  docker: {
    executing_command: "Executando comando do Docker: {{command}}",
    command_timeout:
      "O comando do Docker atingiu o tempo limite após {{timeout}} ms: {{command}}",
    command_failed:
      "O comando do Docker falhou com o código {{code}}: {{command}}",
    execution_failed:
      "Não foi possível executar o comando do Docker: {{command}}",
    command_error: "Erro no comando do Docker: {{error}}",
    stopping_containers: "Parando contêineres do Docker...",
    starting_containers: "Iniciando contêineres do Docker...",
  },
};
