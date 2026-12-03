import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Manutenção",
  },
  post: {
    title: "Limpar mídia de visitantes",
    titleShort: "Limpar mídia de visitantes",
    description:
      "Exclui, após o prazo de retenção, mídias geradas em conversas anônimas ou no uso avulso de ferramentas. Vale só para visitantes que nunca criaram conta nem entraram no sistema. Preserva conversas salvas e arquivos de contas.",
    container: {
      title: "Limpar mídia de visitantes",
      description: "Confira o que entra na limpeza programada",
    },
    fields: {
      batchSize: {
        label: "Máximo de exclusões",
        description:
          "Limite de arquivos excluídos por execução. Os demais ficam para a próxima.",
      },
      dryRun: {
        label: "Simulação",
        description: "Conte os arquivos elegíveis e seus bytes sem excluí-los",
      },
    },
    response: {
      cutoff: "Data limite",
      namespacesScanned: "Espaços de nomes verificados",
      storedThreadNamespaces: "Conversas salvas ignoradas",
      filesScanned: "Arquivos verificados",
      eligibleFiles: "Arquivos elegíveis",
      eligibleBytes: "Bytes elegíveis",
      filesDeleted: "Arquivos excluídos",
      bytesDeleted: "Bytes excluídos",
      skippedTooNew: "Preservados por estarem no prazo de retenção",
      skippedUserOwned: "Preservados por pertencerem a uma conta",
      skippedUnowned: "Preservados por não terem proprietário",
      skippedAccountLead:
        "Preservados por pertencerem a leads vinculados a uma conta",
      deferred: "Adiados para a próxima execução",
      failed: "Com falha",
      rowsDeleted: "Registros excluídos do Studio",
      scanComplete: "Verificação concluída",
      executionTimeMs: "Tempo de execução (ms)",
    },
    success: {
      title: "Limpeza concluída",
      description: "Verificação de mídias de visitantes concluída",
    },
  },
  errors: {
    scheduledOnly:
      "Só a tarefa cron de mídia de visitantes em produção pode excluir arquivos.",
    failed: "Falha na limpeza de mídia de visitantes: {{error}}",
    server: {
      title: "Erro na limpeza",
      description: "Não foi possível limpar as mídias de visitantes",
    },
  },
  task: {
    name: "Limpar mídia de visitantes",
    description:
      "Exclusão diária de mídias de visitantes cujo prazo de retenção expirou, geradas em conversas anônimas ou no uso avulso de ferramentas",
  },
};
