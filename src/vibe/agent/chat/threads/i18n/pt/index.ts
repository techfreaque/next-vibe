import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    threads: "Conversas",
  },
  enums: {
    threadStatus: {
      active: "Ativa",
      archived: "Arquivada",
      deleted: "Excluída",
    },
  },
  errors: {
    count_failed: "Falha ao contar as conversas: {{error}}",
  },
  get: {
    title: "Conversas",
    titleShort: "Conversas",
    description: "Consulte a lista de conversas com paginação e filtros",
    container: {
      title: "Lista de conversas",
      description: "Navegue pelas conversas e filtre os resultados",
    },
    sections: {
      pagination: {
        title: "Paginação",
        description: "Opções de navegação entre páginas",
      },
      filters: {
        title: "Filtros",
        description: "Selecione os critérios para filtrar conversas",
      },
    },
    page: {
      label: "Página",
      description: "Número da página a consultar",
    },
    limit: {
      label: "Limite",
      description: "Número de conversas por página",
    },
    rootFolderId: {
      label: "Pasta principal",
      description:
        "Filtre pela pasta principal (privada, compartilhada, pública ou anônima)",
    },
    subFolderId: {
      label: "Subpasta",
      description: "Filtre pelo ID da subpasta (opcional)",
    },
    status: {
      label: "Status",
      description: "Filtre pelo status da conversa",
    },
    search: {
      label: "Buscar",
      description: "Busque pelo título ou conteúdo da conversa",
      placeholder: "Buscar conversas…",
    },
    isPinned: {
      label: "Só as fixadas",
      description: "Mostre apenas as conversas fixadas",
    },
    dateFrom: {
      label: "Data inicial",
      description: "Mostre conversas criadas depois desta data",
    },
    dateTo: {
      label: "Data final",
      description: "Mostre conversas criadas antes desta data",
    },
    response: {
      title: "Resultado da lista de conversas",
      description: "Lista paginada de conversas",
      threads: {
        thread: {
          title: "Conversa",
          id: {
            content: "ID da conversa",
          },
          threadTitle: {
            content: "Título",
          },
          rootFolderId: {
            content: "Pasta principal",
          },
          folderId: {
            content: "ID da subpasta",
          },
          status: {
            content: "Status",
          },
          preview: {
            content: "Prévia",
          },
          pinned: {
            content: "Fixada",
          },
          archived: {
            content: "Arquivada",
          },
          streamingState: {
            content: "Status da transmissão",
          },
          createdAt: {
            content: "Criada em",
          },
          updatedAt: {
            content: "Atualizada em",
          },
          canEdit: {
            content: "Pode editar",
          },
          canPost: {
            content: "Pode enviar mensagens",
          },
          canModerate: {
            content: "Pode moderar",
          },
          canDelete: {
            content: "Pode excluir",
          },
          canManagePermissions: {
            content: "Pode gerenciar permissões",
          },
        },
      },
      totalCount: {
        content: "Total de conversas",
      },
      pageCount: {
        content: "Total de páginas",
      },
      page: {
        content: "Página atual",
      },
      limit: {
        content: "Itens por página",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre na conta para ver as conversas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para ver as conversas",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhuma conversa encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
        detail: "Erro no servidor: {{error}}",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações pendentes",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito",
      },
    },
    success: {
      title: "Sucesso",
      description: "Conversas carregadas",
    },
  },
  post: {
    title: "Nova conversa",
    titleShort: "Nova conversa",
    description: "Comece uma nova conversa",
    form: {
      title: "Criar conversa",
      description: "Configure a nova conversa",
    },
    sections: {
      thread: {
        title: "Dados da conversa",
        description: "Informações básicas da conversa",
      },
    },
    id: {
      label: "ID da conversa",
      description: "ID da conversa gerado pelo cliente",
    },
    threadTitle: {
      label: "Título",
      description: "Título da conversa",
      placeholder: "Digite o título da conversa…",
      default: "Nova conversa",
    },
    rootFolderId: {
      label: "Pasta principal",
      description:
        "Pasta principal (privada, compartilhada, pública ou anônima)",
    },
    subFolderId: {
      label: "Subpasta",
      description: "Subpasta onde a conversa vai ficar (opcional)",
    },
    defaultModel: {
      label: "Modelo padrão",
      description: "Modelo de IA padrão para esta conversa",
    },
    defaultTone: {
      label: "Habilidade padrão",
      description: "Habilidade usada por padrão nesta conversa",
    },
    systemPrompt: {
      label: "Prompt do sistema",
      description: "Prompt do sistema personalizado para esta conversa",
      placeholder: "Digite o prompt do sistema…",
    },
    response: {
      title: "Conversa criada",
      description: "Detalhes da conversa recém-criada",
      thread: {
        title: "Conversa",
        id: {
          content: "ID da conversa",
        },
        threadTitle: {
          content: "Título",
        },
        rootFolderId: {
          content: "Pasta principal",
        },
        subFolderId: {
          content: "ID da subpasta",
        },
        status: {
          content: "Status",
        },
        createdAt: {
          content: "Criada em",
        },
        updatedAt: {
          content: "Atualizada em",
        },
        canEdit: {
          content: "Pode editar",
        },
        canPost: {
          content: "Pode enviar mensagens",
        },
        canModerate: {
          content: "Pode moderar",
        },
        canDelete: {
          content: "Pode excluir",
        },
        canManagePermissions: {
          content: "Pode gerenciar permissões",
        },
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Dados da conversa inválidos",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre na conta para criar conversas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para criar conversas",
        incognitoNotAllowed: "O servidor não permite criar conversas anônimas",
        cannotCreateHere: "Você não pode criar conversas neste local",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
        folderNotFound: "Pasta não encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
        detail: "Erro no servidor: {{error}}",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações pendentes",
      },
      conflict: {
        title: "Conflito",
        description: "Já existe uma conversa com esse nome",
      },
    },
    success: {
      title: "Sucesso",
      description: "Conversa criada",
    },
  },
  widget: {
    common: {
      noChatsFound: "Nenhuma conversa encontrada",
      delete: "Excluir",
      cancel: "Cancelar",
    },
    actions: {
      menu: "Ações da conversa",
      rename: "Renomear",
      unpin: "Desafixar",
      pin: "Fixar no topo",
      unarchive: "Desarquivar",
      archive: "Arquivar",
      manageSharing: "Gerenciar compartilhamento",
      moveToFolder: "Mover para uma pasta",
      unfiled: "Sem pasta",
    },
    folderList: {
      managePermissions: "Gerenciar permissões",
      today: "Hoje",
      lastWeek: "Últimos 7 dias",
      lastMonth: "Últimos 30 dias",
      older: "Mais antigas",
    },
    threadList: {
      deleteDialog: {
        title: "Excluir conversa",
        description:
          "Quer excluir a conversa “{{title}}”? Todas as mensagens serão apagadas de vez. Essa ação é irreversível.",
      },
    },
    suggestedPrompts: {
      starters: {
        explain: {
          label: "Explicar sem complicar",
          prompt:
            "Me explica como funciona a inflação como se eu tivesse 12 anos. Seja breve e vá direto ao ponto.",
        },
        search: {
          label: "Pesquisar na internet",
          prompt:
            "Quais foram as principais notícias de tecnologia da semana? Pesquise e indique as fontes.",
        },
        image: {
          label: "Criar uma imagem",
          prompt:
            "Gere a imagem de uma cabana aconchegante à noite, com luz quente nas janelas e uma nevasca do lado de fora.",
        },
        honest: {
          label: "Ir direto ao ponto",
          prompt:
            "Me dê o argumento mais forte a favor e o mais forte contra as criptomoedas. Vá direto ao ponto, sem ressalvas.",
        },
      },
      backgroundTitle: "Seus agentes de IA estão trabalhando",
      backgroundDescription:
        "Subagentes e agentes autônomos executam tarefas aqui enquanto você cuida de outras coisas. Os resultados aparecem automaticamente.",
    },
    emptyState: {
      changeCompanion: "Trocar assistente ou modelo. Atual: {{name}}",
      folder: {
        private: { label: "Privada", note: "Sincroniza com a sua conta." },
        incognito: {
          label: "Anônima",
          note: "Fica só neste navegador, sem sincronização.",
        },
        shared: { label: "Compartilhada", note: "Quem tem o link pode ler." },
        public: { label: "Pública", note: "Qualquer pessoa pode ver." },
        cron: {
          label: "Em segundo plano",
          note: "Os agentes trabalham por conta própria aqui.",
        },
        remote: {
          label: "Remota",
          note: "Roda na instância que você conectou.",
        },
      },
      remoteSidebar: {
        title: "Nenhuma instância conectada",
        description:
          "Conecte uma instância do next-vibe que você hospeda para sincronizar e executar as conversas dela aqui.",
        cta: "Conectar uma instância",
      },
      use: {
        everyday: {
          good: "Pesquisa, escrita e tarefas do dia a dia",
          weak: "Evita polêmicas sobre política",
        },
        politics: {
          good: "Responde sem rodeios sobre política e temas tabu",
          weak: "Só trabalha com texto e se sai pior em tarefas complexas",
        },
        security: {
          good: "Segurança ofensiva e defensiva",
          weak: "Evita polêmicas sobre política",
        },
        writing: {
          good: "Capricha na escrita, no código e nas análises",
          weak: "Desconversa ou recusa temas polêmicos",
        },
        images: {
          good: "Interpreta capturas de tela, fotos e vídeos",
          weak: "Vai com cautela em temas polêmicos",
        },
        classic: {
          good: "Vai bem em tarefas variadas de código e planejamento",
          weak: "Vai com cautela em temas polêmicos",
        },
        bold: {
          good: "Dá opiniões sem rodeios",
          weak: "Tem desempenho limitado em política",
        },
        general: {
          good: "Perguntas gerais",
          weak: "Tem desempenho limitado em política",
        },
      },
      mode: {
        autoModel: "Seleção automática",
        goodAt: "Pontos fortes:",
        weakAt: "Limitações:",
      },
      spotlight: {
        adultsOnly: "18+",
        title: "Escolha como {{name}} responde.",
        subtitle:
          "Cada modo usa um modelo diferente. Se preferir, é só digitar para começar.",
        now: "Modo atual: {{mode}}",
        runsOn: "Modelo usado",
        allModes: "Todos os modos",
        addMode: {
          title: "Adicionar um modo",
          subtitle: "Escolha o modelo que você quiser para criar seu modo.",
          dialogTitle: "Novo modo para {{name}}",
          dialogDescription:
            "Você continua com {{name}} e escolhe o modelo. Salve uma vez e troque para esse modo quando quiser.",
          personalSummary: "Seu modo personalizado, baseado em {{mode}}.",
        },
        fix: {
          politics: "Vai falar de política? Use {{mode}}",
          complex: "A tarefa é complexa? Use {{mode}}",
        },
      },
      single: {
        title: "Converse com {{name}}.",
        action: "Troque para {{companion}} para ver mais modos",
      },
      companion: {
        title: "Quem vai responder?",
        subtitle:
          "Cada assistente tem uma personalidade e modelos próprios para tarefas diferentes.",
        skip: "Se preferir conversar sem assistente, é só digitar.",
        skipModel: "É só digitar. Quem responde é {{model}}, sem personagem.",
        about: {
          thea: "Acolhedora e atenciosa. Conversa com você até esclarecer a questão.",
          hermes: "Direto e rápido. Resolve o que você pediu.",
        },
      },
      custom: {
        title: "Sua habilidade personalizada está pronta.",
        subtitle:
          "Troque de habilidade ou modelo no seletor abaixo da caixa de mensagem.",
      },
    },
  },
  publicFeed: {
    timestamp: {
      justNow: "Agora mesmo",
      hoursAgo: "Há {{hours}} h",
      daysAgo: "Há {{days}} d",
    },
  },
  config: {
    folders: {
      private: "Conversas privadas",
      shared: "Conversas compartilhadas",
      public: "Conversas públicas",
      incognito: "Conversas anônimas",
      background: "Conversas em segundo plano",
      remote: "Conversas remotas",
    },
  },
};
