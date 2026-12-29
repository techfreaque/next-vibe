import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Manutenção",
  },
  post: {
    title: "Liberar conversas travadas",
    titleShort: "Execuções travadas",
    description:
      "Libera conversas presas no estado 'streaming' quando o processo que gerava a resposta cai. Salva a resposta parcial, marca a interrupção e começa a processar as mensagens na fila. Preserva as execuções ativas em todos os nós.",
    container: {
      title: "Liberar conversas travadas",
      description: "Consulte ou libere conversas travadas",
    },
    fields: {
      localThresholdMinutes: {
        label: "Limite local (min)",
        description:
          "Libere a execução local quando o processo responsável passar esse tempo sem enviar um sinal de atividade",
      },
      remoteThresholdMinutes: {
        label: "Limite remoto (min)",
        description:
          "Libere a execução em outra instância após esse tempo sem receber atualizações",
      },
      batchSize: {
        label: "Máximo de conversas",
        description: "Número máximo de conversas liberadas por execução",
      },
      dryRun: {
        label: "Simulação",
        description: "Liste as conversas travadas sem fazer alterações",
      },
    },
    response: {
      candidates: "Conversas travadas encontradas",
      reaped: "Conversas liberadas",
      lost: "Ignoradas porque voltaram a responder",
      failed: "Com falha",
      queuedStarted: "Mensagens da fila iniciadas",
      threadIds: "IDs das conversas",
      executionTimeMs: "Tempo de execução (ms)",
    },
    success: {
      title: "Verificação concluída",
      description: "Conversas travadas liberadas",
    },
  },
  interrupted: {
    content:
      "Esta resposta foi interrompida antes do fim. O que já estava escrito foi salvo. Tente de novo para continuar.",
    notStarted:
      "Sua mensagem foi salva, mas a resposta nem chegou a começar. Tente de novo para iniciá-la.",
  },
  errors: {
    failed: "Falha ao liberar conversas travadas: {{error}}",
    server: {
      title: "Erro ao verificar conversas travadas",
      description: "Não foi possível liberar as conversas travadas",
    },
  },
  task: {
    name: "Liberar conversas travadas",
    description:
      "A cada 5 minutos, libera conversas que ficaram no estado de geração após a interrupção do processo que escrevia a resposta",
  },
};
