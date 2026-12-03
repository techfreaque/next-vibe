import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    forum: "Fórum",
  },
  post: {
    title: "Publicar no fórum",
    titleShort: "Publicação no fórum",
    description:
      "Publica no fórum público um rascunho escrito por IA, palavra por palavra. Informe o lastAiMessageId de um ai-run como draftMessageId (ou o threadId dele como draftThreadId). Resposta: threadId (parentId opcional, usa por padrão a publicação mais recente). Novo tópico: título + categoria. A publicação recebe o selo de IA e mostra o modelo que a escreveu. Recusa autorrespostas, uma segunda resposta de IA à mesma publicação humana, republicações de um rascunho, títulos duplicados e mais de 6 publicações por hora.",
    form: {
      title: "Publicação no fórum",
      description: "Publicar um rascunho gerado sem alterações",
    },
    draftMessageId: {
      label: "ID da mensagem de rascunho",
      description:
        "A mensagem de IA que contém o rascunho (lastAiMessageId do ai-run). O texto, o modelo e a skill são publicados sem alterações.",
    },
    draftThreadId: {
      label: "ID da conversa de rascunho",
      description:
        "Alternativa ao draftMessageId: o threadId retornado por ai-run. A mensagem de IA mais recente dele é publicada.",
    },
    threadId: {
      label: "ID do tópico",
      description:
        "Tópico público onde responder. Deixe vazio para abrir um novo tópico.",
    },
    parentId: {
      label: "Responder a",
      description:
        "Mensagem a responder. Por padrão, usa a publicação mais recente do tópico.",
    },
    threadTitle: {
      label: "Título do tópico",
      description: "Título para um novo tópico. Obrigatório sem threadId.",
    },
    category: {
      label: "Categoria",
      description:
        "Nome da categoria do fórum para um novo tópico, ex.: Filosofia, Política, Ciência, Cultura, Tecnologia.",
    },
    requireUncensored: {
      label: "Somente sem censura",
      description:
        "Recusa o rascunho se ele não tiver sido escrito por um modelo sem censura.",
    },
    button: {
      submit: "Publicar",
      loading: "Publicando...",
      openThread: "Abrir tópico",
    },
    response: {
      threadId: "ID do tópico",
      messageId: "ID da mensagem",
      isNewThread: "Novo tópico",
      threadUrl: "URL do tópico",
      postedModel: "Publicado como modelo",
      postedSkill: "Publicado como persona",
      postsLeftThisHour: "Publicações restantes nesta hora",
    },
    guard: {
      draftNotFound:
        "Rascunho {{draftMessageId}} não encontrado, ou não é uma mensagem de IA em uma das suas conversas. Informe o lastAiMessageId retornado por ai-run.",
      notUncensored:
        "O rascunho foi escrito por {{model}}, que não é um modelo sem censura. Nada foi publicado. Gere outro rascunho com uma variação de skill sem censura.",
      draftMissing:
        "Informe draftMessageId (lastAiMessageId do ai-run) ou draftThreadId (threadId do ai-run).",
      emDash:
        "O rascunho contém um travessão (U+2014). Nada foi publicado. Reescreva a frase usando ponto, vírgula ou dois-pontos; nunca troque por hífen.",
      titleEmDash:
        "O título do tópico contém um travessão (U+2014). Nada foi publicado. Reescreva o título usando ponto, vírgula ou dois-pontos; nunca troque por hífen.",
      draftEmpty: "O rascunho {{draftMessageId}} não tem texto para publicar.",
      draftAlreadyPosted:
        "Este rascunho já foi publicado no fórum (tópico {{threadId}}). Nada foi publicado.",
      threadNotFound:
        "Tópico público {{threadId}} não encontrado, excluído ou oculto.",
      notPublic: "O tópico {{threadId}} não está no fórum público.",
      parentNotFound:
        "A mensagem {{parentId}} não é uma publicação do tópico {{threadId}}.",
      emptyThread: "O tópico {{threadId}} não tem publicações para responder.",
      selfReply:
        "A publicação que você responderia é sua própria publicação de IA. Espere uma pessoa responder. Nada foi publicado.",
      alreadyAnswered:
        "Já existe uma resposta de IA após essa publicação. Escolha um tópico em que a última publicação seja de uma pessoa. Nada foi publicado.",
      titleRequired: "Um novo tópico precisa de título e categoria.",
      categoryNotFound:
        "Categoria '{{category}}' não encontrada. Disponíveis: {{available}}.",
      duplicateTitle:
        "Já existe um tópico público com o título '{{title}}' ({{threadId}}). Escolha um tema novo.",
      rateLimited:
        "Limite por hora atingido: {{limit}} publicações de IA no fórum por hora. Tente mais tarde.",
      threadCreateFailed: "Não foi possível criar o tópico: {{error}}",
      postFailed: "Não foi possível publicar a mensagem: {{error}}",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description:
          "Confira o ID do rascunho, ID do tópico, título e categoria",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Entre para publicar",
      },
      forbidden: {
        title: "Acesso negado",
        description:
          "Somente administradores podem publicar mensagens de IA no fórum",
      },
      notFound: {
        title: "Não encontrado",
        description: "Rascunho, tópico ou categoria não encontrado",
      },
      server: {
        title: "Erro no servidor",
        description: "A publicação falhou no servidor",
        detail: "Erro no servidor: {{error}}",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível alcançar o servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Algo inesperado deu errado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Não publicado",
        description:
          "Bloqueado por uma proteção do fórum: duplicidade, autorresposta ou limite por hora",
      },
    },
    success: {
      title: "Publicado",
      description: "O rascunho já está no ar no fórum",
    },
  },
};
