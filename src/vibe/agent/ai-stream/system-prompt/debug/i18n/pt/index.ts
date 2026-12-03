import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Depurar prompt do sistema",
    titleShort: "Depurar prompt",
    description:
      "Veja o prompt exato que a IA recebe no contexto de uma pasta, habilidade, conversa ou mensagem.",
    status: {
      loading: "Montando...",
      done: "Concluído",
    },
    tags: {
      debug: "Depuração",
    },
    fields: {
      rootFolderId: {
        label: "Pasta raiz",
        description:
          "Contexto de pasta para simular (private, public, incognito, cron, shared, remote)",
        placeholder: "private",
        options: {
          private: "Privada",
          shared: "Compartilhada",
          public: "Pública",
          incognito: "Anônima",
          background: "Segundo plano",
          remote: "Remota",
        },
      },
      userRole: {
        label: "Perfil do usuário",
        description: "Perfil de usuário simulado: public | customer | admin",
        placeholder: "admin",
      },
      userMessage: {
        label: "Mensagem do usuário",
        description:
          "Mensagem simulada do usuário para a busca por embeddings no Cortex",
        placeholder: "Do que a gente falou da última vez?",
      },
      threadId: {
        label: "ID da conversa",
        description: "ID opcional da conversa para fornecer contexto",
        placeholder: "UUID ou deixe em branco",
      },
      userId: {
        label: "ID do usuário",
        description:
          "ID opcional do usuário cujos dados do Cortex a ferramenta carrega. Por padrão, usa os seus.",
        placeholder: "UUID ou deixe em branco",
      },
      skillId: {
        label: "ID da habilidade",
        description: "ID opcional da habilidade a incluir no prompt do sistema",
        placeholder: "UUID da habilidade ou deixe em branco",
      },
      subFolderId: {
        label: "ID da subpasta",
        description: "UUID opcional da subpasta",
        placeholder: "UUID ou deixe em branco",
      },
      imageGenModelSelection: {
        label: "Modelo para gerar imagens",
        description:
          "Modelo de geração de imagens selecionado no favorito ou chat ativo. Deixe em branco para usar o padrão do usuário.",
        placeholder: "Deixe em branco para usar o padrão do usuário",
      },
      musicGenModelSelection: {
        label: "Modelo para gerar música",
        description:
          "Modelo de geração de música selecionado no favorito ou chat ativo. Deixe em branco para usar o padrão do usuário.",
        placeholder: "Deixe em branco para usar o padrão do usuário",
      },
      videoGenModelSelection: {
        label: "Modelo para gerar vídeos",
        description:
          "Modelo de geração de vídeos selecionado no favorito ou chat ativo. Deixe em branco para usar o padrão do usuário.",
        placeholder: "Deixe em branco para usar o padrão do usuário",
      },
    },
    response: {
      systemPrompt: { text: "Prompt do sistema" },
      trailingSystemMessage: { text: "Contexto ao final" },
      charCount: { text: "Habilidades" },
      tokenEstimate: { text: "~Tokens" },
      cortexDiagnostics: { text: "Diagnóstico dos embeddings do Cortex" },
      messageContextLines: { text: "Linhas de contexto da mensagem" },
    },
    errors: {
      validation: {
        title: "Entrada inválida",
        description: "Confira os parâmetros",
      },
      network: {
        title: "Sem conexão",
        description: "Não foi possível acessar o servidor",
      },
      unauthorized: {
        title: "Sessão não iniciada",
        description: "Entre para continuar",
      },
      forbidden: {
        title: "Apenas administradores",
        description: "Requer acesso de administrador",
      },
      notFound: {
        title: "Não encontrado",
        description: "Usuário ou recurso não encontrado",
      },
      threadNotFound: {
        title: "Conversa não encontrada ou fora das suas permissões",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível montar o prompt",
      },
      unknown: { title: "Erro", description: "Algo deu errado" },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve ou descarte as alterações primeiro",
      },
      conflict: { title: "Conflito", description: "Conflito de estado" },
    },
    widget: {
      emptyTitle: "Escolha um contexto",
      emptyMessage:
        "Escolha uma pasta e, se quiser, uma mensagem. Depois, monte o prompt.",
      chars: "Caracteres",
      tokens: "~Tokens",
      cortexFailed:
        "Não foi possível gerar o embedding do Cortex. A chave de API pode estar ausente ou o provedor retornou um erro.",
      cortexNoNodes:
        "O embedding foi gerado, mas nenhum nó do Cortex tem embeddings.",
      cortexPassing: "{{passing}} de {{total}} resultados passam do limite",
      noTrailing: "Esta solicitação não tem contexto ao final.",
    },
    success: {
      title: "Prompt montado",
      description: "Prompt do sistema renderizado",
    },
  },
};
