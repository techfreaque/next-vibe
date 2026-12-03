import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Sistema",
  tags: {
    remoteSync: "Sincronização remota",
  },
  remoteEventBridge: {
    post: {
      title: "Ponte de eventos remotos",
      titleShort: "Ponte de eventos",
      description:
        "Recebe eventos de instâncias remotas e os encaminha ao manipulador onRemoteEvent da rota de destino. Instâncias direct-http chamam a ponte por HTTP. Conexões reverse-WS usam onRemoteEvent.",
      eventName: {
        label: "Nome do evento",
        description: "Tipo de evento do protocolo que a ponte deve processar",
      },
      leadId: {
        label: "ID do lead",
        description:
          "Identificador da instância remetente entre as instâncias conectadas",
      },
      originInstanceId: {
        label: "Instância de origem",
        description:
          "Instância que emitiu o evento, usada para evitar que ele volte à origem",
      },
      payload: {
        label: "Payload",
        description:
          "Dados brutos do evento encaminhados pela instância remota",
      },
      received: {
        label: "Recebido",
        description: "Indica se a ponte aceitou e processou o evento",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Payload do evento inválido",
        },
        unauthorized: {
          title: "Não autorizado",
          description: "É preciso entrar na conta",
        },
        internal: {
          title: "Erro de processamento",
          description: "Ocorreu um erro ao processar o evento",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para enviar eventos",
        },
        notFound: {
          title: "Não encontrado",
          description: "Destino não encontrado",
        },
        network: {
          title: "Erro de rede",
          description:
            "Não foi possível acessar o endpoint da ponte de eventos",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        unsaved: {
          title: "Alterações não salvas",
          description: "Há alterações que ainda não foram salvas",
        },
        conflict: {
          title: "Conflito",
          description: "Conflito de eventos detectado",
        },
      },
      success: {
        title: "Evento recebido",
        description: "Evento remoto processado",
      },
    },
  },
};
