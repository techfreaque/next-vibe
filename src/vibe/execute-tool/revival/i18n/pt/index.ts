import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    unexpectedError: "Ocorreu um erro inesperado: {{error}}. Tente de novo.",
    modelNotResolved:
      "Não foi possível determinar o modelo desta conversa. O fluxo não pode ser retomado.",
  },
  post: {
    title: "Retomar conversa",
    titleShort: "Retomar",
    description:
      "Continua uma conversa depois que uma tarefa assíncrona termina (callbackMode=wait ou wakeUp). TaskCompletion.handle agenda uma tarefa única no cron, e o pulso do cron a executa na instância certa.",
    fields: {
      threadId: {
        title: "ID da conversa",
        description: "UUID da conversa que será retomada.",
      },
      favoriteId: {
        title: "ID do favorito",
        description:
          "Favorito salvo do qual serão carregados o modelo e a habilidade.",
      },
      modelId: {
        title: "ID do modelo",
        description: "Modelo de IA que será usado na retomada.",
      },
      skillId: {
        title: "ID da habilidade",
        description: "Habilidade ou persona que será usada na retomada.",
      },
      callbackMode: {
        title: "Modo de callback",
        description:
          "Use wait ou wakeUp para definir como a conversa será retomada.",
      },
      wakeUpToolMessageId: {
        title: "ID da mensagem da ferramenta",
        description:
          "ID da mensagem original de chamada da ferramenta, já preenchida com o resultado.",
      },
      wakeUpTaskId: {
        title: "ID da tarefa wakeUp",
        description:
          "Tarefa cron wakeUp que deu origem à execução e é excluída após a retomada.",
      },
      resumeTaskId: {
        title: "ID da tarefa de retomada",
        description: "Esta tarefa cron é excluída após a retomada.",
      },
      resumed: {
        title: "Retomada",
        description: "Indica se a conversa foi retomada.",
      },
      lastAiMessageId: {
        title: "ID da última mensagem da IA",
        description: "UUID da última mensagem gerada pelo assistente.",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros inválidos. threadId deve ser um UUID válido.",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "É preciso entrar na conta.",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso negado.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Conversa ou modelo não encontrado.",
      },
      internal: {
        title: "Erro no servidor",
        description: "Erro interno ao retomar o fluxo.",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado.",
      },
      unsaved: {
        title: "Alterações não salvas",
        description: "Conflito com alterações pendentes.",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito.",
      },
    },
    success: {
      title: "Conversa retomada",
      description: "A conversa com a IA foi retomada.",
    },
  },
};
