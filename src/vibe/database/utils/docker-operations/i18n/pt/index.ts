import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Operações do Docker",
  titleShort: "Banco de dados no Docker",
  description: "Execute comandos do Docker e gerencie contêineres",
  category: "Docker",
  tags: {
    docker: "Docker",
    utils: "Utilitários",
    dockeroperations: "Operações do Docker",
  },
  container: {
    title: "Operações do Docker",
    description: "Execute comandos do Docker e veja os detalhes se algo falhar",
  },
  fields: {
    command: {
      label: "Comando do Docker",
      description: "Comando do Docker a executar",
      placeholder: "docker ps",
    },
    options: {
      label: "Opções de execução",
      description: "Opções para configurar a execução do comando",
      placeholder: "Configure o tempo limite e as opções de log",
    },
  },
  response: {
    success: {
      label: "Status do comando",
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
      description: "Parâmetros inválidos no comando do Docker",
    },
    unauthorized: {
      title: "Não autorizado",
      description: "Entre na sua conta para acessar as operações do Docker",
    },
    forbidden: {
      title: "Acesso negado",
      description:
        "Você não tem as permissões necessárias para operar o Docker",
    },
    internal: {
      title: "Erro do Docker",
      description: "Não foi possível executar o comando do Docker",
    },
    timeout: {
      title: "Tempo limite do comando excedido",
      description: "O comando do Docker excedeu o tempo limite",
    },
    executionFailed: {
      title: "Falha na execução. Detalhes: {{error}}",
      description: "Não foi possível executar o comando do Docker",
    },
    composeDownFailed: {
      title: "Falha no Compose down. Detalhes: {{error}}",
      description: "A operação Docker Compose down falhou",
    },
    composeUpFailed: {
      title: "Falha no Compose up. Detalhes: {{error}}",
      description: "A operação Docker Compose up falhou",
    },
  },
  success: {
    title: "Comando do Docker concluído",
    description: "O comando do Docker terminou sem erros",
  },
  messages: {
    executingCommand: "Executando o comando do Docker {command}",
    timeoutError:
      "O comando do Docker {command} excedeu o limite de {timeout} ms",
    commandFailed: "O comando do Docker {command} falhou com o código {code}",
    executionFailed: "Não foi possível executar o comando do Docker {command}",
    commandError: "Erro no comando do Docker. Detalhes: {error}",
  },
};
