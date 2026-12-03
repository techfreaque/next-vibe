import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Manutenção",
  },
  post: {
    title: "Limpeza de registros de visitantes",
    titleShort: "Limpeza de visitantes",
    description:
      "Exclui registros de visitantes (IP, agente de usuário e dispositivo) e suas sessões após 12 meses de inatividade, desde que nunca tenham tido conta. Preserva inscritos na newsletter, créditos pagos, contatos do CRM e conteúdo publicado.",
    container: {
      title: "Limpeza de registros de visitantes",
      description: "Confira a prévia da limpeza programada",
    },
    fields: {
      batchSize: {
        label: "Limite de exclusões",
        description:
          "Número máximo de registros excluídos por execução. Os demais ficam para a próxima.",
      },
      dryRun: {
        label: "Simulação",
        description:
          "Conte quantos registros podem ser excluídos sem apagar nenhum",
      },
    },
    response: {
      cutoff: "Data de corte",
      leadsScanned: "Registros examinados",
      eligibleLeads: "Registros aptos para exclusão",
      leadsDeleted: "Registros excluídos",
      sessionsDeleted: "Sessões excluídas",
      relatedRowsDeleted: "Registros relacionados excluídos",
      skippedAccountLinked: "Preservados por vínculo com uma conta",
      skippedNotGuest: "Preservados por terem dados além do registro de visita",
      skippedNewsletter: "Preservados por inscrição na newsletter",
      skippedPaidCredits: "Preservados por terem créditos pagos",
      skippedCrm: "Preservados por terem contato no CRM",
      skippedPublished: "Preservados por terem conteúdo publicado",
      skippedRecentActivity: "Preservados por atividade nos últimos 12 meses",
      skippedComponentTooLarge:
        "Preservados por pertencerem a um grupo grande demais",
      skippedChanged: "Preservados por alteração durante a execução",
      deferred: "Adiados para a próxima execução",
      failed: "Falhas",
      scanComplete: "Verificação concluída",
      executionTimeMs: "Tempo de execução (ms)",
    },
    success: {
      title: "Limpeza concluída",
      description: "Verificação de retenção de visitantes concluída",
    },
  },
  errors: {
    scheduledOnly:
      "Só a tarefa agendada de retenção em produção pode excluir registros de visitantes.",
    failed: "A limpeza de registros de visitantes falhou. Erro: {{error}}",
    server: {
      title: "Erro na limpeza",
      description: "Não foi possível limpar os registros de visitantes",
    },
  },
  task: {
    name: "Limpeza de registros de visitantes",
    description:
      "Exclusão diária de registros de visitantes inativos há 12 meses que nunca tiveram conta",
  },
};
