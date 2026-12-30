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
    serverLost:
      "O servidor parou durante a resposta. Tenta novamente para reiniciar a resposta.",
    lostRepeatedly:
      "O servidor parou várias vezes seguidas durante esta resposta, por isso ela termina aqui. O texto acima fica guardado. Tenta novamente.",
    toolNotFinished:
      "O servidor reiniciou antes de isto terminar. Nada foi alterado, por isso a chamada pode simplesmente ser repetida.",
    toolOutcomeUnknown:
      "O servidor reiniciou enquanto isto decorria e não se sabe se chegou a acontecer. Confirma primeiro antes de repetir.",
    subAgentCut:
      "O servidor reiniciou enquanto este subagente trabalhava. O que já fez está no chat {{threadId}}: chama ai-run com appendThreadId {{threadId}} para ele continuar.",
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
