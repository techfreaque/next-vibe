import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Guard",
  post: {
    title: "Status do Guard",
    titleShort: "Status do Guard",
    description: "Consulte o status do ambiente do Guard",
    tag: "Status",
    container: {
      title: "Configurar consulta ao Guard",
      description: "Defina os parâmetros da consulta de status",
    },
    fields: {
      projectPath: {
        title: "Caminho do projeto",
        description: "Caminho para o projeto do Guard",
        placeholder: "/path/to/project",
      },
      guardId: {
        title: "ID do Guard",
        description: "Identificador único do Guard",
        placeholder: "guard-123",
      },
      username: {
        title: "Nome de usuário",
      },
      status: {
        title: "Status",
      },
      createdAt: {
        title: "Data de criação",
      },
      securityLevel: {
        title: "Nível de segurança",
      },
      isolationMethod: {
        title: "Método de isolamento",
      },
      isRunning: {
        title: "Em execução",
      },
      userHome: {
        title: "Pasta pessoal do usuário",
      },
      listAll: {
        title: "Listar todos os Guards",
        description: "Liste todos os ambientes do Guard",
      },
      success: {
        title: "Sucesso",
      },
      output: {
        title: "Saída",
      },
      guards: {
        title: "Guards",
      },
      totalGuards: {
        title: "Total de Guards",
      },
      activeGuards: {
        title: "Guards ativos",
      },
    },
    form: {
      title: "Configurar consulta de status",
      description: "Defina os parâmetros da consulta de status",
    },
    response: {
      title: "Resposta",
      description: "Dados retornados pela consulta",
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
      internal: {
        title: "Erro interno",
        description: "Ocorreu um erro interno no servidor",
      },
      statusFailed: "Erro interno ao consultar o status do Guard: {{detail}}",
    },
    success: {
      title: "Sucesso",
      description: "Operação concluída",
    },
  },
};
