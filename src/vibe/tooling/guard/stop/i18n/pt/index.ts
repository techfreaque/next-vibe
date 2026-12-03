import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Guard do sistema",

  title: "Parar Guard",
  titleShort: "Parar Guard",
  description: "Pare ambientes do Guard para projetos do VSCode",
  tag: "guard",

  container: {
    title: "Configuração de encerramento do Guard",
    description: "Configure os parâmetros para parar os ambientes do Guard",
  },

  fields: {
    projectPath: {
      title: "Caminho do projeto",
      description: "Caminho do diretório do projeto",
      placeholder: "/path/to/your/project",
    },
    guardId: {
      title: "ID do Guard",
      description: "ID do ambiente do Guard a parar",
      placeholder: "guard_project_abc123",
    },
    username: {
      title: "Nome de usuário",
    },
    wasRunning: {
      title: "Estava em execução",
    },
    nowRunning: {
      title: "Está em execução",
    },
    pid: {
      title: "ID do processo",
    },
    forceStopped: {
      title: "Encerramento forçado",
    },
    stopAll: {
      title: "Parar todos os ambientes",
      description: "Pare todos os ambientes do Guard em execução",
    },
    force: {
      title: "Forçar encerramento",
      description: "Force o encerramento mesmo que o Guard não responda",
    },
    success: {
      title: "Status da operação",
    },
    output: {
      title: "Saída do comando",
    },
    stoppedGuards: {
      title: "Ambientes do Guard encerrados",
    },
    totalStopped: {
      title: "Total de ambientes encerrados",
    },
  },

  errors: {
    validation: {
      title: "Erro de validação",
      description: "Parâmetros da solicitação inválidos",
    },
    internal: {
      title: "Erro interno",
      description: "Ocorreu um erro interno no servidor",
    },
    unauthorized: {
      title: "Não autorizado",
      description: "Autenticação obrigatória",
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
    missingTarget:
      "Erro de validação. Informe projectPath, guardId ou stopAll.",
    stopFailed: "Erro interno ao parar o Guard: {{detail}}",
  },

  success: {
    title: "Sucesso",
    description: "Encerramento do Guard concluído",
  },
};
