import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "IA",
  tags: {
    streaming: "Streaming",
  },
  get: {
    title: "Retomar turno anônimo",
    titleShort: "Retomar turno",
    description:
      "Recuperar mensagens pendentes do turno anônimo concluídas enquanto desconectado",
    container: {
      title: "Entrega pendente",
      description: "Verificar se há um turno anônimo pendente nesta conversa",
    },
    threadId: {
      label: "ID da conversa",
      description: "ID da conversa anônima a retomar",
    },
    onlySettled: {
      label: "Só a resposta concluída",
      description:
        "Enquanto a resposta ainda está em curso, devolve só o estado, sem as mensagens",
    },
    response: {
      deliveryId: "ID da entrega",
      streamingState: "Estado do stream",
      messages: "Mensagens entregues",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Dados inválidos na solicitação de retomada",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação necessária para retomar o turno",
      },
      forbidden: {
        title: "Proibido",
        description: "Você só pode retomar suas próprias conversas anônimas",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhuma entrega pendente encontrada",
      },
      server: {
        title: "Erro do servidor",
        description: "Falha ao recuperar a entrega pendente",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao retomar",
      },
    },
    success: {
      title: "Entrega recuperada",
      description: "Estado do turno anônimo pendente recuperado",
    },
  },
  post: {
    title: "Confirmar entrega anônima",
    titleShort: "Confirmar entrega",
    description:
      "Confirmar o recebimento de um turno anônimo entregue e removê-lo do servidor",
    container: {
      title: "Confirmar entrega",
      description: "Remover um turno anônimo entregue após salvamento local",
    },
    threadId: {
      label: "ID da conversa",
      description: "ID da conversa anônima",
    },
    deliveryId: {
      label: "ID da entrega",
      description: "ID de entrega opcional para confirmar",
    },
    response: {
      acknowledged: "Se uma entrega pendente foi removida",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Dados de confirmação inválidos",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação necessária para confirmar a entrega",
      },
      forbidden: {
        title: "Proibido",
        description: "Você só pode confirmar suas próprias entregas anônimas",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhuma entrega pendente encontrada",
      },
      server: {
        title: "Erro do servidor",
        description: "Falha ao confirmar a entrega",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao confirmar",
      },
    },
    success: {
      title: "Entrega confirmada",
      description: "Recebimento do turno anônimo confirmado",
    },
  },
};
