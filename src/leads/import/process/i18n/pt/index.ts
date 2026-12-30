import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  import: {
    process: {
      tag: "Processamento de importação",
      post: {
        title: "Processar tarefas de importação",
        titleShort: "Processar importação",
        description: "Processe as tarefas pendentes de importação de CSV",
        container: {
          title: "Configuração do processamento de importações",
          description: "Defina os parâmetros de processamento das importações",
        },
        fields: {
          maxJobsPerRun: {
            label: "Limite de tarefas por execução",
            description: "Número máximo de tarefas a processar por execução",
          },
          maxRetriesPerJob: {
            label: "Limite de novas tentativas por tarefa",
            description: "Número máximo de novas tentativas por tarefa",
          },
          dryRun: {
            label: "Simulação",
            description: "Execute sem aplicar alterações",
          },
          selfTaskId: {
            label: "ID da própria tarefa",
            description:
              "ID interno que a tarefa usa para se remover após o processamento",
          },
        },
        response: {
          jobsProcessed: "Tarefas processadas",
          totalRowsProcessed: "Total de linhas processadas",
          successfulImports: "Importações concluídas",
          failedImports: "Importações com falha",
        },
        errors: {
          unauthorized: {
            title: "Autenticação necessária",
            description: "Autenticação necessária",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Acesso negado",
          },
          server: {
            title: "Erro no servidor",
            description: "Erro ao processar as importações",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro desconhecido",
          },
          validation: {
            title: "Erro de validação",
            description: "Parâmetros da solicitação inválidos",
          },
        },
        success: {
          title: "Processamento das importações concluído",
          description: "O processamento das tarefas de importação terminou",
        },
      },
    },
  },
};
