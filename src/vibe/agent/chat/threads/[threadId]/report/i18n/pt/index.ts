import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  message: {
    report: "Denunciar",
    actions: "Ações da mensagem",
    description: "Envie esta mensagem para a moderação.",
    alertSubject:
      "Uma mensagem foi denunciada por possível material de abuso sexual infantil",
    alertBody: "Analise a denúncia na fila de moderação das conversas.",
  },
  category: "Chat",
  tags: {
    moderation: "Moderação",
  },
  post: {
    title: "Denunciar conteúdo",
    titleShort: "Denunciar",
    description:
      "Denuncie uma publicação pública ou conversa compartilhada. Quando houver denúncias suficientes de pessoas diferentes, o conteúdo fica oculto até a revisão de um administrador.",
    reason: {
      label: "Motivo",
      description: "Qual é o problema com este conteúdo?",
    },
    note: {
      label: "Detalhes",
      description: "Se quiser, dê mais contexto à equipe de moderação.",
      placeholder: "O que a equipe de moderação precisa saber?",
    },
    reasons: {
      spam: "Spam",
      illegal: "Conteúdo ilegal",
      abuse: "Assédio",
      csamFlag: "Material de abuso sexual infantil (CSAM)",
      other: "Outro",
    },
    messageId: {
      label: "ID da mensagem",
      description: "Mensagem específica que você quer denunciar (opcional)",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Escolha um motivo",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Você não pode denunciar este conteúdo",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não pode denunciar seu próprio conteúdo",
      },
      notFound: {
        title: "Não encontrado",
        description: "Este conteúdo foi removido ou está indisponível",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível enviar sua denúncia",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações que ainda não salvou",
      },
      conflict: {
        title: "Conteúdo já denunciado",
        description: "Você já denunciou este conteúdo",
      },
      rateLimited: {
        title: "Muitas denúncias",
        description:
          "Você enviou denúncias muito rápido. Tente de novo mais tarde.",
      },
    },
    success: {
      title: "Denúncia enviada",
      description: "Obrigado. Revisamos todas as denúncias.",
    },
    response: {
      reported: { content: "Denunciado" },
      reportCount: { content: "Número de denúncias" },
      hidden: { content: "Oculto" },
    },
    backButton: {
      label: "Voltar",
    },
    button: {
      submit: "Enviar denúncia",
      loading: "Enviando…",
    },
  },
};
