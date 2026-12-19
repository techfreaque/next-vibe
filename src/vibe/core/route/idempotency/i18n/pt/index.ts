import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  cleanup: {
    tag: "Manutenção",
    post: {
      title: "Limpeza de bloqueios de idempotência",
      titleShort: "Limpeza de bloqueios",
      description:
        "Apaga em lotes pequenos os bloqueios de idempotência com mais de 24 horas",
      container: {
        title: "Resultado da limpeza",
        description: "Bloqueios expirados apagados nesta execução",
      },
      response: {
        deleted: "Bloqueios apagados",
        batches: "Lotes",
        retentionHours: "Retenção (horas)",
      },
      success: {
        title: "Bloqueios limpos",
        description: "Os bloqueios de idempotência expirados foram apagados",
      },
    },
    errors: {
      server: {
        title: "A limpeza falhou",
        description:
          "Não foi possível apagar os bloqueios de idempotência expirados. A próxima execução tenta de novo.",
      },
    },
    name: "Limpeza de bloqueios de idempotência",
    description: "Remoção a cada hora dos bloqueios de idempotência expirados",
  },
};
