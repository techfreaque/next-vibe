import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Guard do sistema",

  title: "Excluir ambiente do Guard",
  titleShort: "Excluir Guard",
  description: "Exclua ambientes do Guard e libere os recursos associados",
  tag: "gerenciamento do Guard",
  container: {
    title: "Configurar exclusão do Guard",
    description: "Defina os parâmetros para excluir ambientes do Guard",
  },
  fields: {
    projectPath: {
      title: "Caminho do projeto",
      description: "Caminho para a pasta do projeto",
      placeholder: "/home/user/projects/my-project",
    },
    guardId: {
      title: "ID do Guard",
      description: "Identificador único do Guard",
      placeholder: "guard_my_project_abc123",
    },
    force: {
      title: "Forçar exclusão",
      description: "Exclua o Guard mesmo que esteja em execução",
    },
    cleanupFiles: {
      title: "Limpar arquivos",
      description: "Remova todos os arquivos associados ao Guard",
    },
    dryRun: {
      title: "Simulação",
      description: "Veja o que seria excluído sem fazer alterações",
    },
    success: {
      title: "Sucesso",
    },
    output: {
      title: "Saída",
    },
    destroyedGuards: {
      title: "Guards excluídos",
    },
    warnings: {
      title: "Avisos",
    },
    totalDestroyed: {
      title: "Total de exclusões",
    },
    username: {
      title: "Nome de usuário",
    },
    wasRunning: {
      title: "Estava em execução",
    },
    filesRemoved: {
      title: "Arquivos removidos",
    },
    userRemoved: {
      title: "Usuário removido",
    },
  },
  form: {
    title: "Configurar exclusão",
    description: "Defina os parâmetros da exclusão",
  },
  response: {
    title: "Resposta",
    description: "Dados retornados pela exclusão",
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
    internal: {
      title: "Erro interno",
      description: "Ocorreu um erro interno",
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
    destruction_failed: {
      title: "Falha ao excluir o Guard: {{error}}",
      description: "Não foi possível excluir o ambiente do Guard",
    },
    guard_not_found: {
      title: "Nenhum Guard encontrado para o projeto '{{project}}'",
      description:
        "Nenhum ambiente do Guard encontrado para o projeto informado",
    },
  },
  success: {
    title: "Sucesso",
    description: "Operação concluída",
  },
};
