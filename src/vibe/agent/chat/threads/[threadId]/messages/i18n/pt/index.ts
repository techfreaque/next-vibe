import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  messageRestore: {
    title: "Restaurar mensagem pública",
    description:
      "Restaure uma mensagem de usuário excluída com dados verificados e vincule novamente a resposta.",
    authorId: "ID original do autor",
    authorName: "Nome público original do autor",
    createdAt: "Data e hora originais (ISO 8601)",
    parentId: "ID da mensagem anterior (em branco para a mensagem inicial)",
    childId: "Resposta a vincular novamente",
    attachmentId: "ID da imagem armazenada (opcional)",
    auditReference: "Referência de auditoria",
    conflict:
      "A conversa, a resposta ou a imagem armazenada não corresponde aos dados de restauração.",
    failed: "Não foi possível restaurar a mensagem.",
    success: "Mensagem restaurada",
  },
  attachmentModeration: {
    messageId: "ID da mensagem",
    removeImage: "Remover imagem",
    imageRemoved: "Imagem removida pela moderação",
    attachmentRemoved: "Anexo removido pela moderação",
    illegal: "Conteúdo ilegal",
    sexualMinors: "Conteúdo sexual envolvendo menores de idade",
    copyright: "Direitos autorais",
    privacy: "Privacidade",
    other: "Outro motivo",
    title: "Remover anexos",
    description:
      "Exclui permanentemente os arquivos anexados a uma mensagem pública. A mensagem e a conversa são preservadas.",
    attachment: "Anexo",
    all: "Todos os anexos",
    reason: "Motivo",
    note: "Nota (opcional, visível no registro da mensagem)",
    submit: "Remover",
    submitting: "Removendo…",
    success: "Anexos removidos",
    successDescription: "Os anexos selecionados foram removidos.",
    notFound: "A mensagem ou o anexo não foi encontrado.",
    forbidden: "Você não tem permissão para moderar esta mensagem.",
    failed: "Não foi possível remover os anexos.",
    canModerate: "Moderar mensagens públicas",
  },
  category: "Chat",
  config: {
    folders: {
      private: "Chats privados",
      shared: "Chats compartilhados",
      public: "Chats públicos",
      incognito: "Chats anônimos",
      background: "Threads em segundo plano",
      remote: "Chats remotos",
    },
  },
  tags: {
    messages: "Mensagens",
  },
  generationProgress: {
    thinking: "Pensando…",
    waitsForChoice: "Em pausa. Aguardando sua escolha abaixo.",
    notArrived:
      "Sua mensagem ainda não chegou. A conexão não responde, continuamos tentando.",
    receiving: "Recebendo resposta…",
    spentSoFar: "Gasto até agora: {{cost}} créditos",
  },
  loadingOlderMessages: "Carregando mensagens anteriores...",
  loadingNewerMessages: "Carregando mensagens mais recentes...",
  scrollUpForOlderMessages: "Role para cima para ver mensagens anteriores",
  showOlderMessages: "Mostrar mensagens anteriores",
  showNewerMessages: "Mostrar mensagens mais recentes",
  transcribing: "Transcrevendo áudio...",
  uploadingAttachments: "Enviando arquivos...",
  attachmentNotStored:
    "Já não está guardado neste dispositivo (armazenamento do navegador cheio)",
  gapFill: {
    transcribingAudio: "Transcrevendo áudio…",
    analyzingImage: "Analisando imagem…",
    describingVideo: "Descrevendo vídeo…",
    processingMedia: "Processando mídia…",
    variantUsing: "via {{model}}",
    variantCost: "{{cost}} créditos",
    transcription: "Transcrição",
    imageDescription: "Descrição da imagem",
    videoDescription: "Descrição do vídeo",
    showTranscription: "Mostrar transcrição",
    hideTranscription: "Ocultar transcrição",
    showImageDescription: "Mostrar descrição da imagem",
    hideImageDescription: "Ocultar descrição da imagem",
    showVideoDescription: "Mostrar descrição do vídeo",
    hideVideoDescription: "Ocultar descrição do vídeo",
  },
  errorCode: "Código do erro",
  errorActions: {
    busyAfterOutput:
      "O modelo ficou sobrecarregado durante a resposta. Seu progresso foi salvo. Selecione Continuar para retomar de onde parou.",
    retry: "Tentar novamente",
    tryAnotherModel: "Testar outro modelo",
    continue: "Continuar",
    /** Sent as the user message when Continue is pressed */
    continuePrompt: "Continuar",
    /** Sent instead when the turn ended right after tools: no replay */
    continueAfterToolsPrompt:
      "Você terminou o último turno logo após executar ferramentas. Os resultados estão salvos acima. Não as execute de novo. Responda com base nesses resultados e siga para o próximo passo.",
  },
  answerNotStarted: {
    label: "A resposta não começou",
    hint: "Sua mensagem foi salva. Tente novamente para iniciar a resposta.",
  },
  streamInterrupted: {
    label: "Geração interrompida",
    hint: "Resposta parcial salva. Envie uma nova mensagem para continuar.",
  },
  contentFiltered: {
    label: "Filtro de conteúdo do provedor",
  },
  errorFeedback: {
    autoReported: "Erro reportado automaticamente",
    helpFix: "Ajude a corrigir",
    autoContext: "[Relatório de erro gerado automaticamente]",
    errorLabel: "Erro",
    causeLabel: "Causa",
    userContextLabel: "Adicione mais detalhes aqui (opcional)",
    separator: "·",
  },
  compacting: {
    title: "Histórico compactado",
    loading: "Compactando histórico...",
    summarizing: "Resumindo conversa...",
  },
  get: {
    title: "Listar mensagens da conversa",
    titleShort: "Mensagens",
    description:
      "Lê uma página de mensagens do chat, começando pelas mais recentes. content é o texto da resposta, reasoning o raciocínio do modelo antes dela.",
    pagination: {
      before: "Antes da mensagem com este ID",
      after: "Depois da mensagem com este ID",
      limit: "Mensagens por página",
    },
    container: {
      title: "Mensagens",
      description: "Lista de mensagens da conversa",
    },
    threadId: {
      label: "ID da conversa",
      description: "ID da conversa da qual recuperar as mensagens",
    },
    rootFolderId: {
      label: "Pasta raiz",
      description:
        "Pasta raiz da conversa. Chats em incognito nunca são guardados no servidor, por isso as mensagens não podem ser listadas.",
    },
    leafMessageId: {
      label: "ID da mensagem final",
      description: "ID da mensagem mais recente da ramificação atual",
    },
    response: {
      title: "Resposta de mensagens",
      description: "Lista de mensagens na conversa",
      messages: {
        message: {
          title: "Mensagem",
          id: {
            content: "ID da mensagem",
          },
          threadId: {
            content: "ID da conversa",
          },
          role: {
            content: "Papel",
          },
          content: {
            content: "Conteúdo",
          },
          parentId: {
            content: "ID da mensagem pai",
          },
          authorId: {
            content: "ID do autor",
          },
          isAI: {
            content: "É IA",
          },
          model: {
            content: "Modelo",
          },
          skill: {
            content: "Skill",
          },
          tokens: {
            content: "Tokens",
          },
          sequenceId: {
            content: "ID da sequência",
          },

          toolCalls: {
            content: "Chamadas de ferramentas",
          },
          createdAt: {
            content: "Criada em",
          },
          updatedAt: {
            content: "Atualizada em",
          },
        },
      },
    },
    errors: {
      storedUnreadable: {
        title:
          "Seu navegador não está conseguindo ler as mensagens salvas deste chat agora. Tente reiniciá-lo. Você pode continuar escrevendo aqui: as mensagens antigas não serão substituídas.",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de solicitação inválidos",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Você precisa entrar na sua conta para ver mensagens",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para ver estas mensagens",
        incognitoNotAllowed:
          "O histórico anônimo fica salvo localmente. Abra a conversa no dispositivo e no aplicativo ou navegador em que ela começou.",
      },
      notFound: {
        title: "Não encontrada",
        description: "Conversa não encontrada",
      },
      server: {
        title: "Erro do servidor",
        description: "Ocorreu um erro interno no servidor",
        detail: "Erro do servidor: {{error}}",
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
        description: "Ocorreu um conflito",
      },
    },
    success: {
      title: "Sucesso",
      description: "Mensagens carregadas com sucesso",
    },
  },
  post: {
    title: "Criar mensagem",
    titleShort: "Criar mensagem",
    description: "Cria uma nova mensagem em uma conversa",
    form: {
      title: "Nova mensagem",
      description: "Criar uma mensagem na conversa",
    },
    sections: {
      message: {
        title: "Detalhes da mensagem",
        description: "Conteúdo e configurações da mensagem",
      },
    },
    threadId: {
      label: "ID da conversa",
      description: "ID da conversa onde adicionar a mensagem",
    },
    rootFolderId: {
      label: "Pasta raiz",
      description: "Pasta raiz da conversa (usada no roteamento do cliente)",
    },
    id: {
      label: "ID da mensagem",
      description: "ID da mensagem gerado pelo cliente",
    },
    content: {
      label: "Conteúdo",
      description: "Conteúdo da mensagem",
      placeholder: "Digite o conteúdo da mensagem...",
    },
    role: {
      label: "Papel",
      description: "Papel da mensagem (user, assistant, system)",
    },
    parentId: {
      label: "Mensagem pai",
      description: "ID da mensagem pai para ramificação",
    },
    model: {
      label: "Modelo",
      description: "Modelo de IA usado para a resposta",
    },
    skill: {
      label: "Skill",
      description: "Skill ou persona de IA para a mensagem",
    },
    metadata: {
      label: "Metadados",
      description: "Metadados da mensagem (anexos, tokens etc.)",
    },
    response: {
      title: "Mensagem criada",
      description: "Detalhes da mensagem recém-criada",
      message: {
        title: "Mensagem",
        id: {
          content: "ID da mensagem",
        },
        threadId: {
          content: "ID da conversa",
        },
        role: {
          content: "Papel",
        },
        content: {
          content: "Conteúdo",
        },
        parentId: {
          content: "ID da mensagem pai",
        },
        createdAt: {
          content: "Criada em",
        },
        updatedAt: {
          content: "Atualizada em",
        },
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Dados de mensagem inválidos",
        parentNotFound: "Mensagem pai não encontrada",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Você precisa entrar na sua conta para criar mensagens",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para criar mensagens",
        incognitoNotAllowed:
          "Conversas anônimas não podem ser acessadas no servidor",
      },
      notFound: {
        title: "Não encontrada",
        description: "Conversa não encontrada",
      },
      server: {
        title: "Erro do servidor",
        description: "Ocorreu um erro interno no servidor",
        detail: "Erro do servidor: {{error}}",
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
        description: "Ocorreu um conflito",
      },
      createFailed: {
        title: "Falha ao criar mensagem",
        description: "Ocorreu um erro ao criar a mensagem",
      },
    },
    success: {
      title: "Sucesso",
      description: "Mensagem criada com sucesso",
    },
  },
  enums: {
    role: {
      user: "Usuário",
      assistant: "Assistente",
    },
  },
  debugView: {
    systemPromptTitle: "Prompt do sistema",
    copied: "Copiado!",
    systemMessageHint: "Mensagem do sistema (oculta para usuários)",
    systemPromptLabel: "prompt do sistema · inicial · em cache",
    upcomingContextLabel: "próximo contexto do assistente · última mensagem",
  },
  widget: {
    common: {
      send: "Enviar",
      sending: "Enviando...",
      cancel: "Cancelar",
      close: "Fechar",
      copyButton: {
        copied: "Copiado!",
        copyFailed: "Cópia bloqueada",
        copyToClipboard: "Copiar para a área de transferência",
        copyAsMarkdown: "Copiar como Markdown",
        copyAsText: "Copiar como texto simples",
      },
      viewModeToggle: {
        linearView: "Visão linear",
        threadedView: "Visão em tópicos",
        flatView: "Visão plana",
        debugView: "Visão de depuração",
      },
      userMessageActions: {
        branch: "Ramificar",
        retry: "Tentar novamente",
        deleteMessage: "Excluir mensagem",
        cancelLoading: "Cancelar carregamento",
        stopAudio: "Parar áudio",
        playAudio: "Ouvir áudio ({{cost}} créditos)",
      },
      assistantMessageActions: {
        answerAsAI: "Responder como IA",
        cancelLoading: "Cancelar carregamento",
        stopAudio: "Parar áudio",
        playAudio: "Ouvir áudio ({{cost}} créditos)",
        actualCostUsed: "Custo real cobrado",
        credits: "Créditos",
        creditsAcrossTurns: "créditos de vários turnos",
        tokens: "Tokens",
        tokensUsed: "Tokens usados",
        inputTokens: "Entrada",
        outputTokens: "Saída",
        cachedTokens: "Em cache",
        cachedPercent: "{{percent}}% em cache",
        cachedPercentTitle:
          "{{percent}}% dos tokens de entrada vieram do cache, reduzindo o custo",
        cached: "em cache",
        pipeline: "Pipeline",
        timeToFirstToken: "{{seconds}}s até o primeiro token",
        timeToFirstTokenTitle: "Tempo até o primeiro token",
        streamingTime: "{{seconds}}s de streaming",
        streamingTimeTitle: "Duração total do streaming",
        cacheWriteTokens: "Escrita em cache",
        cacheWrite: "{{tokens}} gravados no cache",
        cacheWriteTitle:
          "{{tokens}} tokens gravados no cache nesta requisição (cobrados na tarifa de escrita em cache)",
        deleteMessage: "Excluir mensagem",
        upvote: "Voto positivo",
        downvote: "Voto negativo",
      },
      generatedMediaActions: {
        copy: "Copiar",
        copied: "Copiado",
        download: "Baixar",
        showPrompt: "Mostrar prompt",
        hidePrompt: "Ocultar prompt",
      },
    },
    messages: {
      assistant: "Assistente",
      anonymous: "Anônimo",
      you: "Você",
      edited: "editada",
      branch: {
        previous: "Ramificação anterior",
        next: "Próxima ramificação",
      },
      authorWithId: "{{name}} ({{id}})",
    },
    linearView: {
      answerModal: {
        title: "Responder como IA",
        description: "Gerar uma resposta de IA para esta mensagem",
        inputPlaceholder: "Adicione contexto para a IA...",
        confirmLabel: "Gerar",
      },
      retryModal: {
        title: "Tentar com outro modelo",
        description: "Gerar novamente esta resposta com outro modelo",
        confirmLabel: "Tentar novamente",
      },
    },
    threadedView: {
      replyModal: {
        title: "Responder",
        description: "Enviar uma mensagem em resposta a esta publicação",
        inputPlaceholder: "Escreva sua resposta...",
        confirmLabel: "Responder",
      },
      actions: {
        reply: "Responder",
        replyToMessage: "Responder a esta mensagem",
        branch: "Ramificar",
        branchMessage: "Editar e ramificar",
        retry: "Tentar novamente",
        retryWithDifferent: "Tentar com outro modelo",
        answerAsAI: "Responder como IA",
        generateAIResponse: "Gerar resposta de IA",
        cancelLoading: "Cancelar carregamento",
        stop: "Parar",
        stopAudio: "Parar áudio",
        playAudio: "Ouvir áudio ({{cost}} créditos)",
        delete: "Excluir",
        deleteMessage: "Excluir mensagem",
        share: "Compartilhar",
        copyPermalink: "Copiar link permanente",
        upvote: "Voto positivo",
        downvote: "Voto negativo",
        play: "Reproduzir",
        cancel: "Cancelar",
        parent: "Ir para a anterior",
      },
      answerModal: {
        title: "Responder como IA",
        description: "Gerar uma resposta de IA para esta mensagem",
        inputPlaceholder: "Adicione contexto para a IA...",
        confirmLabel: "Gerar",
      },
      retryModal: {
        title: "Tentar com outro modelo",
        description: "Gerar novamente esta resposta com outro modelo",
        confirmLabel: "Tentar novamente",
      },
      anonymous: "Anônimo",
      assistantFallback: "Assistente",
      userFallback: "Usuário",
      youLabel: "Você",
      authorWithId: "{{name}} ({{id}})",
      reply: "resposta",
      replies: "respostas",
      expandReplies: "Expandir respostas",
      collapseReplies: "Recolher respostas",
      continueThread: "Continuar conversa ({{count}} {{replyText}})",
    },
    flatView: {
      replyModal: {
        title: "Responder",
        description: "Enviar uma mensagem em resposta a esta publicação",
        inputPlaceholder: "Escreva sua resposta...",
        confirmLabel: "Responder",
      },
      actions: {
        reply: "Responder",
        replyToMessage: "Responder a esta mensagem",
        branch: "Ramificar",
        branchMessage: "Editar e ramificar",
        retry: "Tentar novamente",
        retryWithDifferent: "Tentar com outro modelo",
        answerAsAI: "Responder como IA",
        generateAIResponse: "Gerar resposta de IA",
        delete: "Excluir",
        deleteMessage: "Excluir mensagem",
        copyReference: "Copiar referência",
        upvote: "Voto positivo",
        downvote: "Voto negativo",
      },
      answerModal: {
        title: "Responder como IA",
        description: "Gerar uma resposta de IA para esta mensagem",
        inputPlaceholder: "Adicione contexto para a IA...",
        confirmLabel: "Gerar",
      },
      retryModal: {
        title: "Tentar com outro modelo",
        description: "Gerar novamente esta resposta com outro modelo",
        confirmLabel: "Tentar novamente",
      },
      anonymous: "Anônimo",
      assistantFallback: "Assistente",
      youLabel: "Você",
      replyingTo: "Em resposta a",
      replies: "Respostas:",
      clickToCopyRef: "Clique para copiar a referência",
      postsById: "{{count}} publicações deste ID",
      idLabel: "ID: {{id}}",
    },
    debugView: {
      systemMessageHint: "Mensagem do sistema (oculta para usuários)",
    },
    userProfile: {
      recentPosts: "Publicações recentes",
      noPostsYet: "Nenhuma publicação ainda",
      postCount: "{{count}} publicações",
    },
    screenshot: {
      capture: "Capturar tela",
      capturing: "Capturando...",
    },
    shareDialog: {
      title: "Compartilhar conversa",
    },
    messageEditor: {
      filesMissingRetry:
        "Não foi possível carregar um arquivo desta mensagem. Se tentar agora, irá sem ele.",
      filesMissing:
        "Não foi possível carregar um arquivo desta mensagem. Adicione-o de novo ou envie outra vez para continuar sem ele.",
      titles: {
        branch: "Editar e ramificar",
        reply: "Responder",
        cancel: "Cancelar",
      },
      hint: {
        branch: "Editar cria uma nova ramificação",
        reply: "Escreva sua resposta",
      },
    },
    input: {
      keyboardShortcuts: {
        press: "Pressione",
        enter: "Enter",
        shiftEnter: "Shift+Enter",
        forNewLine: "para nova linha",
      },
    },
    voiceMode: {
      callMode: "Modo chamada",
      callModeDescription: "A IA vai responder por voz",
      tapToRecord: "Toque para gravar",
    },
    steps: {
      thinking: "Pensando",
      working: "Trabalhando",
      runningTool: "Usando {{tool}}",
      thoughtProcess: "Raciocínio",
      thoughtFor: "Pensou por {{duration}}",
      usedTools_one: "Usou {{count}} ferramenta",
      usedTools_other: "Usou {{count}} ferramentas",
      usedToolsIn_one: "Usou {{count}} ferramenta em {{duration}}",
      usedToolsIn_other: "Usou {{count}} ferramentas em {{duration}}",
      failed_one: "{{count}} falhou",
      failed_other: "{{count}} falharam",
      declined_one: "{{count}} recusado",
      declined_other: "{{count}} recusados",
      stopped_one: "{{count}} parado",
      stopped_other: "{{count}} parados",
      // What a run of tool calls did, by kind and plural form.
      results: {
        filesChecked: {
          one: "{{count}} arquivo verificado",
          few: "{{count}} arquivos verificados",
          other: "{{count}} arquivos verificados",
        },
        findings: {
          one: "{{count}} ponto encontrado",
          few: "{{count}} pontos encontrados",
          other: "{{count}} pontos encontrados",
        },
        filesChanged: {
          one: "{{count}} arquivo alterado",
          few: "{{count}} arquivos alterados",
          other: "{{count}} arquivos alterados",
        },
        deleted: {
          one: "{{count}} item excluído",
          few: "{{count}} itens excluídos",
          other: "{{count}} itens excluídos",
        },
        moved: {
          one: "{{count}} item movido",
          few: "{{count}} itens movidos",
          other: "{{count}} itens movidos",
        },
        images: {
          one: "{{count}} imagem",
          few: "{{count}} imagens",
          other: "{{count}} imagens",
        },
        videos: {
          one: "{{count}} vídeo",
          few: "{{count}} vídeos",
          other: "{{count}} vídeos",
        },
        tracks: {
          one: "{{count}} faixa de música",
          few: "{{count}} faixas de música",
          other: "{{count}} faixas de música",
        },
        filesRead: {
          one: "{{count}} arquivo lido",
          few: "{{count}} arquivos lidos",
          other: "{{count}} arquivos lidos",
        },
        pagesRead: {
          one: "{{count}} página lida",
          few: "{{count}} páginas lidas",
          other: "{{count}} páginas lidas",
        },
        searches: {
          one: "{{count}} busca",
          few: "{{count}} buscas",
          other: "{{count}} buscas",
        },
        codeRuns: {
          one: "{{count}} execução de código",
          few: "{{count}} execuções de código",
          other: "{{count}} execuções de código",
        },
      },
      done: "Pronto",
      show: "Mostrar etapas",
      hide: "Ocultar etapas",
      durationSeconds: "{{seconds}} s",
      durationMinutes: "{{minutes}} min {{seconds}} s",
    },
    batchToolConfirmation: {
      title: "Confirmar chamadas de ferramentas em lote",
    },
    queue: {
      badge: "Na fila",
      cancelTooltip: "Remover da fila e voltar para o campo de texto",
      nextStep: "O modelo lê isto no próximo passo",
      afterReply: "Roda depois desta resposta",
      addedToReply: "Incluído na resposta",
    },
  },
  flatView: {
    timestamp: {
      sun: "Dom",
      mon: "Seg",
      tue: "Ter",
      wed: "Qua",
      thu: "Qui",
      fri: "Sex",
      sat: "Sáb",
      format:
        "{{day}}/{{month}}/{{year}}({{dayName}}){{hours}}:{{mins}}:{{secs}}",
    },
  },
};
