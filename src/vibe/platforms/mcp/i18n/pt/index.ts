import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tools: {
    category: "Ferramentas MCP",
    tags: {
      mcp: "MCP",
    },
    get: {
      title: "Listar ferramentas MCP",
      description:
        "Liste todas as ferramentas MCP disponíveis para o usuário atual",
      fields: {
        name: "Nome da ferramenta",
        description: "Descrição",
        inputSchema: "Esquema de entrada",
      },
      response: {
        title: "Lista de ferramentas MCP",
        description: "Ferramentas MCP disponíveis",
      },
      errors: {
        validation: {
          title: "Falha na validação",
          description: "Parâmetros da solicitação inválidos",
        },
        network: {
          title: "Erro de rede",
          description: "Não foi possível conectar ao servidor",
        },
        unauthorized: {
          title: "Acesso não autorizado",
          description: "Autenticação obrigatória",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para acessar este recurso",
        },
        notFound: {
          title: "Não encontrado",
          description: "Recurso não encontrado",
        },
        server: {
          title: "Erro no servidor",
          description: "Ocorreu um erro interno no servidor",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
        conflict: {
          title: "Conflito",
          description: "Foi detectado um conflito de recursos",
        },
      },
      success: {
        title: "Sucesso",
        description: "Ferramentas carregadas",
      },
    },
  },
  execute: {
    category: "Execução via MCP",
    tags: {
      mcp: "MCP",
    },
    post: {
      title: "Executar ferramenta MCP",
      titleShort: "Servidor MCP",
      description:
        "Execute uma ferramenta MCP pelo nome e informe os argumentos",
      fields: {
        title: "Parâmetros de execução da ferramenta",
        description: "Parâmetros para executar a ferramenta",
        name: {
          title: "Nome da ferramenta",
          description:
            "Nome da ferramenta a executar, por exemplo, core:system:db:ping",
          placeholder: "core:system:db:ping",
        },
        arguments: {
          title: "Argumentos",
          description: "Argumentos da ferramenta como pares de chave e valor",
          placeholder: "{}",
        },
      },
      response: {
        title: "Resultado da execução",
        description: "Resultado da execução da ferramenta",
        result: {
          content: {
            type: "Tipo de conteúdo",
            text: "Conteúdo",
          },
          isError: "Indica erro",
        },
      },
      errors: {
        validation: {
          title: "Falha na validação",
          description: "Nome ou argumentos da ferramenta inválidos",
        },
        network: {
          title: "Erro de rede",
          description: "Não foi possível conectar ao servidor",
        },
        unauthorized: {
          title: "Acesso não autorizado",
          description: "Autenticação obrigatória",
        },
        forbidden: {
          title: "Acesso negado",
          description:
            "Você precisa de permissão para executar esta ferramenta",
        },
        notFound: {
          title: "Ferramenta não encontrada",
          description: "A ferramenta informada não existe",
        },
        server: {
          title: "Erro no servidor",
          description: "A ferramenta falhou na execução",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
        conflict: {
          title: "Conflito",
          description: "Foi detectado um conflito de recursos",
        },
      },
      success: {
        title: "Sucesso",
        description: "A ferramenta concluiu a execução",
      },
    },
  },
  serve: {
    category: "Servidor MCP",
    tags: {
      mcp: "MCP",
    },
    post: {
      title: "Iniciar servidor MCP",
      titleShort: "Servidor MCP",
      description: "Inicie o servidor do Model Context Protocol",
      response: {
        title: "Status do servidor MCP",
        description: "Status do servidor MCP",
      },
      errors: {
        validation: {
          title: "Falha na validação",
          description: "Parâmetros da solicitação inválidos",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível iniciar o servidor MCP",
        },
        unauthorized: {
          title: "Acesso não autorizado",
          description: "Autenticação obrigatória",
        },
      },
      success: {
        title: "Sucesso",
        description: "O servidor MCP está em execução",
      },
    },
  },
  registry: {
    toolNotFound: "Ferramenta não encontrada",
    endpointNotFound: "Endpoint não encontrado",
    permissionDenied: "Permissão negada",
    toolExecutionFailed: "A ferramenta falhou na execução",
  },
};
