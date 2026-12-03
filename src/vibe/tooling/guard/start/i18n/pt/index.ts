import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Iniciar Guard",
  titleShort: "Iniciar Guard",
  description: "Inicie ambientes do Guard para projetos do VSCode",
  tag: "Iniciar",
  category: "Guard",
  container: {
    title: "Configuração de inicialização",
    description: "Configure os parâmetros de inicialização do Guard",
  },
  fields: {
    projectPath: {
      title: "Caminho do projeto",
      description: "Caminho para o projeto do VSCode",
      placeholder: "/home/user/projects/my-project",
    },
    guardId: {
      title: "ID do Guard",
      description: "ID exclusivo do ambiente do Guard",
      placeholder: "guard_my_project_abc123",
    },
    startAll: {
      title: "Iniciar todos os ambientes",
      description: "Inicie todos os ambientes do Guard disponíveis",
    },
    totalStarted: {
      title: "Total de ambientes iniciados",
    },
    output: {
      title: "Saída",
    },
    startedGuards: {
      columns: {
        username: "Nome de usuário",
        projectPath: "Caminho do projeto",
      },
    },
    summary: {
      title: "Resumo",
    },
    status: {
      title: "Status",
    },
    hasIssues: {
      title: "Há problemas",
    },
  },
  errors: {
    unauthorized: {
      title: "Não autorizado",
      description: "Autenticação obrigatória",
    },
    validation: {
      title: "Erro de validação",
      description: "Parâmetros da solicitação inválidos",
    },
    internal: {
      title: "Erro interno",
      description: "Ocorreu um erro interno no servidor",
    },
    notFound: {
      title: "Não encontrado",
      description: "Ambiente do Guard não encontrado",
    },
    conflict: {
      title: "Conflito",
      description: "O ambiente do Guard já foi iniciado",
    },
    jailSetupFailed:
      "Falha ao configurar o ambiente isolado do Guard: {{detail}}",
    vscodeSetupFailed:
      "Falha ao configurar a integração com o VSCode: {{detail}}",
    startFailed: "Erro interno ao iniciar o Guard: {{detail}}",
    guardIdLookupUnsupported:
      "A consulta por ID do Guard ainda não está disponível. Use o caminho do projeto.",
    notAVscodeProject:
      "O Guard requer um projeto do VSCode. O diretório .vscode está ausente em {{projectPath}}.",
  },
  success: {
    title: "Sucesso",
    description: "Guard iniciado",
  },
};
