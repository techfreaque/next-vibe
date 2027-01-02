import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "IA",
  tags: {
    streaming: "Streaming",
  },
  post: {
    title: "Interromper resposta da IA",
    titleShort: "Interromper resposta",
    description: "Interrompa uma resposta que a IA ainda está gerando",
    container: {
      title: "Interromper resposta",
      description: "Interrompa a resposta em andamento de uma conversa",
    },
    form: {
      title: "Interromper resposta",
      description:
        "Informe o ID da conversa cuja resposta você quer interromper",
    },
    threadId: {
      label: "ID da conversa",
      description: "ID da conversa com a resposta a interromper",
    },
    messageId: {
      label: "ID da mensagem",
      description:
        "A mensagem cuja resposta deve parar, mesmo que ainda não tenha começado",
    },
    runId: {
      label: "ID da resposta",
      description:
        "Interrompe só esta resposta. Uma resposta mais recente na mesma conversa continua",
    },
    pageLeft: {
      label: "Página abandonada",
      description:
        "A página de um chat anônimo está fechando: interrompe a resposta se nenhuma página mostrar o chat de novo em seguida",
    },
    withdraw: {
      label: "Retirar",
      description:
        "Retira a mensagem: se ela chegar depois, não é salva nem respondida. As respostas em andamento continuam",
    },
    response: {
      title: "Resultado da interrupção",
      description: "Resultado da tentativa de interromper a resposta",
      cancelled:
        "Indica se uma resposta em andamento foi encontrada e interrompida",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Dados inválidos na solicitação de interrupção",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Entre para interromper respostas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você só pode interromper respostas das suas conversas",
      },
      notFound: {
        title: "Não encontrado",
        description: "Conversa não encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível interromper a resposta",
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
        description: "Houve um conflito ao interromper a resposta",
      },
    },
    success: {
      title: "Resposta interrompida",
      description: "A geração da resposta da IA foi interrompida",
    },
  },
};
