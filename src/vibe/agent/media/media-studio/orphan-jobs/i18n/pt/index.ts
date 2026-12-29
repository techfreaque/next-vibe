import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Manutenção",
  },
  post: {
    title: "Limpador de órfãos do Studio",
    titleShort: "Órfãos do Studio",
    description:
      'Encerra vídeos, músicas e sons do Studio que ficaram "em andamento" depois que o processo do servidor caiu. Pergunta primeiro ao fornecedor: um trabalho pronto é entregue de graça, um morto termina como falho. Nunca cobra.',
    container: {
      title: "Limpador de órfãos do Studio",
      description: "Veja ou encerre execuções travadas do Studio",
    },
    fields: {
      thresholdMinutes: {
        label: "Limite (min)",
        description:
          "Só linhas mais antigas; nunca abaixo da consulta ao vivo mais longa",
      },
      providerRunningCapMinutes: {
        label: "Limite de consulta de áudio (min)",
        description:
          "Continua a verificar músicas e efeitos sonoros até este limite de idade se o fornecedor ainda os indicar como em andamento.",
      },
      batchSize: {
        label: "Máx. de linhas",
        description: "Limite de linhas encerradas por execução",
      },
      dryRun: {
        label: "Simulação",
        description: "Só lista as linhas travadas, sem mudar nada",
      },
    },
    response: {
      candidates: "Linhas travadas",
      recovered: "Recuperadas de graça",
      waiting: "A aguardar confirmação do fornecedor",
      failed: "Marcadas como falhas",
      generationIds: "IDs de geração",
      executionTimeMs: "Tempo de execução (ms)",
    },
    success: {
      title: "Varredura concluída",
      description: "Execuções travadas do Studio encerradas",
    },
  },
  errors: {
    server: {
      title: "Erro na varredura",
      description: "A varredura de órfãos do Studio falhou",
    },
  },
  task: {
    name: "Limpador de órfãos do Studio",
    description:
      "A cada minuto: conclui mídias de chats cujo processo terminou e encerra execuções do Studio travadas",
  },
};
