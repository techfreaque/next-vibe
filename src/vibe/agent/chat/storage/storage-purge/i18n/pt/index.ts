import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Manutenção",
  },
  post: {
    title: "Limpeza de arquivos armazenados",
    titleShort: "Limpeza de arquivos armazenados",
    description:
      "Exclui arquivos de contas apagadas e visitantes com sessão expirada. A rotina só processa o que estiver na fila de exclusão.",
    container: {
      title: "Limpeza de arquivos armazenados",
      description: "Simule ou execute a limpeza dos itens da fila",
    },
    fields: {
      auditOwnerIndex: {
        label: "Verificar o índice de proprietários",
        description:
          "Buscar no armazenamento arquivos que o índice de proprietários deixou passar na fila de exclusão",
      },
      dryRun: {
        label: "Simulação",
        description: "Conta os arquivos selecionados sem excluí-los",
      },
    },
    response: {
      pendingJobs: "Tarefas pendentes",
      completedJobs: "Tarefas concluídas",
      namespacesScanned: "Namespaces verificados",
      filesMatched: "Arquivos selecionados",
      bytesMatched: "Bytes selecionados",
      filesDeleted: "Arquivos excluídos",
      bytesDeleted: "Bytes excluídos",
      failed: "Falhas",
      scanComplete: "Verificação concluída",
      executionTimeMs: "Tempo de execução (ms)",
    },
    success: {
      title: "Limpeza concluída",
      description: "A rotina de limpeza de arquivos terminou",
    },
  },
  errors: {
    failed: "Falha na limpeza de arquivos: {{error}}",
    server: {
      title: "Erro na limpeza",
      description: "Falha na limpeza de arquivos",
    },
  },
  task: {
    auditName: "Verificação da exclusão de arquivos",
    auditDescription:
      "Verificar se o índice de proprietários deixou passar arquivos na fila de exclusão",
    name: "Limpeza de arquivos armazenados",
    description:
      "A cada 15 minutos, remove arquivos armazenados de contas apagadas e visitantes com sessão expirada",
  },
};
