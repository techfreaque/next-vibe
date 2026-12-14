import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    realtime: "Tempo real",
  },
  wsTicket: {
    post: {
      title: "Ticket de WebSocket",
      titleShort: "Ticket WS",
      description:
        "Emite um ticket de uso único, válido por 60 segundos, que permite a este navegador abrir a conexão em tempo real quando o pedido não leva cookies.",
      reason: {
        label: "Motivo",
        description: "Por que a página pede um ticket",
      },
      ticket: {
        label: "Ticket",
        description: "Credencial de uso único para a URL do socket",
      },
      expiresInSeconds: {
        label: "Válido (segundos)",
        description: "Segundos até o ticket expirar",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "O pedido é inválido",
        },
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação necessária",
        },
        internal: {
          title: "Erro de ticket",
          description: "Não foi possível emitir o ticket",
        },
        forbidden: {
          title: "Proibido",
          description: "Você não pode pedir um ticket",
        },
        notFound: {
          title: "Não encontrado",
          description: "Não encontrado",
        },
        network: {
          title: "Erro de rede",
          description: "Não foi possível alcançar o endpoint de tickets",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        unsaved: {
          title: "Alterações não salvas",
          description: "Há alterações não salvas",
        },
        conflict: {
          title: "Conflito",
          description: "Conflito detectado",
        },
      },
      success: {
        title: "Ticket emitido",
        description: "O ticket do socket está pronto para uma conexão",
      },
    },
  },
};
