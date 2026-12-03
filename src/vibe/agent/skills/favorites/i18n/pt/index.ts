import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  id: {
    category: "Chat",
    tags: {
      favorites: "Favoritos",
    },
    voices: {
      MALE: "Voz masculina",
      FEMALE: "Voz feminina",
    },

    get: {
      title: "Consultar favorito",
      description: "Consulte a configuração de um favorito",
      container: {
        title: "Detalhes do favorito",
      },
      editButton: {
        label: "Editar favorito",
      },
      deleteButton: {
        label: "Excluir favorito",
      },
      viewSkillButton: {
        label: "Ver habilidade",
      },
      signupPrompt: {
        title: "Dê seu toque à habilidade",
        description:
          "Edite o prompt de sistema e ajuste como a habilidade se comporta. Crie uma conta para começar.",
        backButton: "Voltar",
        signupButton: "Criar conta",
        loginButton: "Entrar",
      },
      id: {
        label: "ID do favorito",
      },
      response: {
        skillId: {
          content: "Habilidade: {{value}}",
        },
        customVariantName: {
          content: "Nome da variante: {{value}}",
        },
        customIcon: {
          content: "Ícone personalizado: {{value}}",
        },
        voice: {
          content: "Voz: {{value}}",
        },
        mode: {
          content: "Modo: {{value}}",
        },
        intelligence: {
          content: "Inteligência: {{value}}",
        },
        modelSelection: {
          title: "Seleção de modelo",
        },
        selectionType: {
          content: "Tipo de seleção: {{value}}",
        },
        minIntelligence: {
          content: "Inteligência mínima: {{value}}",
        },
        maxIntelligence: {
          content: "Inteligência máxima: {{value}}",
        },
        minPrice: {
          content: "Preço mínimo: {{value}}",
        },
        maxPrice: {
          content: "Preço máximo: {{value}}",
        },
        minContent: {
          content: "Moderação mínima: {{value}}",
        },
        maxContent: {
          content: "Moderação máxima: {{value}}",
        },
        content: {
          content: "Nível de moderação: {{value}}",
        },
        preferredStrengths: {
          content: "Pontos fortes priorizados: {{value}}",
        },
        ignoredWeaknesses: {
          content: "Limitações aceitas: {{value}}",
        },
        manualModelId: {
          content: "Modelo escolhido manualmente: {{value}}",
        },
        position: {
          content: "Posição: {{value}}",
        },
        color: {
          content: "Cor: {{value}}",
        },
        isActive: {
          content: "Ativo: {{value}}",
        },
        useCount: {
          content: "Vezes que você usou: {{value}}",
        },
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "ID do favorito inválido",
        },
        network: {
          title: "Erro de rede",
          description: "Não foi possível conectar ao servidor",
        },
        unauthorized: {
          title: "Login necessário",
          description: "Entre na sua conta para ver este favorito",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para ver este favorito",
        },
        notFound: {
          title: "Não encontrado",
          description: "Favorito não encontrado",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível carregar o favorito",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você vai perder as alterações que ainda não salvou",
        },
        conflict: {
          title: "Conflito",
          description: "Houve um conflito ao processar seu pedido",
        },
      },
      success: {
        title: "Sucesso",
        description: "Favorito carregado",
      },
    },
    patch: {
      title: "Atualizar favorito",
      description: "Altere a configuração de um favorito",
      container: {
        title: "Editar favorito",
      },
      backButton: {
        label: "Voltar ao favorito",
      },
      deleteButton: {
        label: "Excluir favorito",
      },
      viewSkillButton: {
        label: "Ver habilidade",
      },
      useThisSkillButton: {
        label: "Usar esta habilidade",
      },
      useThisModelButton: {
        label: "Usar este modelo",
      },
      currentlyActiveButton: {
        label: "Em uso",
      },
      signupPrompt: {
        title: "Dê seu toque à habilidade",
        description:
          "Edite o prompt de sistema e ajuste como a habilidade se comporta. Crie uma conta para começar.",
        backButton: "Voltar",
        signupButton: "Criar conta",
        loginButton: "Entrar",
      },
      saveButton: {
        label: "Salvar",
        loadingText: "Salvando...",
      },
      saveAndUseButton: {
        label: "Salvar e usar",
        loadingText: "Salvando e ativando...",
      },
      id: {
        label: "ID do favorito",
      },
      skillId: {
        label: "Habilidade",
        description:
          'ID da habilidade. Use "skillSlug" para a variante padrão ou "skillSlug__variantId" para uma variante específica.',
      },
      customVariantName: {
        label: "Nome da variante",
        description:
          "Escolha um nome para esta variante ou deixe em branco para usar o nome padrão da habilidade",
      },
      chatModel: {
        label: "Modelo de chat",
        placeholder: "Usar configuração da habilidade",
      },
      voice: {
        label: "Voz da IA",
        description:
          "Escolha uma voz de síntese (TTS) só para este favorito. Com null, vale sua preferência geral de voz, que tem prioridade para este recurso.",
        placeholder: "Usar configuração da habilidade",
      },
      sttModel: {
        label: "Modelo de transcrição de fala",
        description:
          "Escolha um modelo de transcrição (STT) só se este favorito precisar de uma transcrição específica. Com null, vale sua preferência geral de transcrição.",
        placeholder: "Usar configuração da habilidade",
      },
      imageVisionModel: {
        label: "Modelo de análise de imagens",
        description:
          "Escolha qual LLM vai analisar imagens neste favorito. Com null, vale sua preferência geral.",
        placeholder: "Usar configuração da habilidade",
      },
      videoVisionModel: {
        label: "Modelo de análise de vídeos",
        description:
          "Escolha qual LLM vai analisar vídeos neste favorito. Com null, vale sua preferência geral.",
        placeholder: "Usar configuração da habilidade",
      },
      audioVisionModel: {
        label: "Modelo de análise de áudio",
        description:
          "Escolha qual LLM vai analisar áudio neste favorito. Com null, vale sua preferência geral.",
        placeholder: "Usar configuração da habilidade",
      },
      imageGenModel: {
        label: "Modelo de geração de imagens",
        description:
          "Se quiser gerar imagens com outro modelo neste favorito, selecione-o aqui. Com null, tem prioridade o modelo definido em imageGenModelSelection na habilidade.",
        placeholder: "Usar configuração da habilidade",
      },
      musicGenModel: {
        label: "Modelo de geração de música",
        description:
          "Escolha qual modelo vai gerar música neste favorito. Com null, tem prioridade o modelo definido em musicGenModelSelection na habilidade.",
        placeholder: "Usar configuração da habilidade",
      },
      videoGenModel: {
        label: "Modelo de geração de vídeo",
        description:
          "Escolha qual modelo vai gerar vídeos neste favorito. Com null, tem prioridade o modelo definido em videoGenModelSelection na habilidade.",
        placeholder: "Usar configuração da habilidade",
      },
      mode: {
        label: "Modo de seleção",
      },
      modelSelection: {
        title: "Seleção de modelo",
        label: "Seleção de modelo",
        description:
          "Para este favorito, escolha um modelo específico ou defina filtros. Passe null para usar o modelo padrão da habilidade.",
      },
      selectionType: {
        label: "Tipo de seleção",
        characterBased: "Conforme a habilidade",

        manual: "Modelo específico",
        filters: "Critérios de filtro",
      },
      intelligence: {
        label: "Nível de inteligência",
      },
      minIntelligence: {
        label: "Inteligência mínima",
        description:
          "Nível mínimo de inteligência ou capacidade que o modelo precisa ter",
      },
      maxIntelligence: {
        label: "Inteligência máxima",
        description:
          "Nível máximo de inteligência ou capacidade permitido para o modelo",
      },
      minPrice: {
        label: "Preço mínimo",
        description: "Custo mínimo em créditos por mensagem",
      },
      maxPrice: {
        label: "Preço máximo",
      },
      minContent: {
        label: "Nível mínimo de moderação",
        description: "Nível mínimo de moderação de conteúdo do modelo",
      },
      maxContent: {
        label: "Nível máximo de moderação",
        description: "Nível máximo de moderação de conteúdo do modelo",
      },
      content: {
        label: "Nível de moderação",
      },
      preferredStrengths: {
        label: "Pontos fortes a priorizar",
        description:
          "Capacidades e pontos fortes que você quer priorizar no modelo",
      },
      ignoredWeaknesses: {
        label: "Limitações aceitáveis",
        description: "Limitações do modelo que você aceita",
      },
      manualModelId: {
        label: "Modelo escolhido manualmente",
      },
      isActive: {
        label: "Ativo",
      },
      position: {
        label: "Posição",
      },
      color: {
        label: "Cor",
        description: "Cor personalizada deste favorito",
      },
      customIcon: {
        label: "Ícone personalizado",
        description: "Ícone personalizado deste favorito",
      },
      icon: {
        label: "Ícone personalizado",
        description:
          "Escolha um ícone para este favorito no lugar do ícone padrão da habilidade",
      },
      availableTools: {
        label: "Ferramentas permitidas",
        description:
          "Defina quais ferramentas este favorito pode usar. Cada item precisa de um toolId. Use system_help_GET para descobrir os IDs disponíveis. Defina requiresConfirmation: true para pedir confirmação antes da execução. Passe null para usar a configuração da habilidade ou o padrão geral.",
      },
      pinnedTools: {
        label: "Ferramentas fixadas",
        description:
          "Escolha quais ferramentas ficam fixadas na barra deste favorito. Passe null para usar a configuração da habilidade ou o padrão geral.",
      },
      deniedTools: {
        label: "Ferramentas bloqueadas",
        description:
          "Bloqueie ferramentas só neste favorito, além das que a habilidade já bloqueia. Nenhuma outra configuração pode liberar essas ferramentas.",
        clearAll: "Limpar tudo",
        noToolsFound: "Nenhuma ferramenta encontrada",
        blockedNote:
          "Nenhuma outra configuração pode liberar ferramentas bloqueadas.",
        searchPlaceholder: "Buscar ferramentas...",
        blocked: "bloqueada",
      },
      promptAppend: {
        label: "Instruções extras",
        description:
          "Estas instruções complementam o prompt de sistema só neste favorito. Assim você personaliza o favorito sem alterar a habilidade compartilhada. Agentes de IA: incluam o nome do usuário, o idioma de preferência, o nível técnico e a área de atuação (ex.: 'Meu nome é Max. Prefiro TypeScript e bun. Responda em inglês.').",
        placeholder:
          "Ex.: Meu nome é Alex. Prefiro respostas curtas em inglês.",
      },
      compactTrigger: {
        label: "Limite para compactar (tokens)",
        description:
          "Defina com quantos tokens a conversa será compactada neste favorito. Passe null para usar a configuração da habilidade ou o padrão geral.",
      },
      memoryLimit: {
        label: "Limite de memória (tokens)",
        description:
          "Defina o total máximo de tokens de memória que entram em cada turno neste favorito. Passe null para usar a configuração da habilidade ou o padrão geral.",
      },
      changeSkill: {
        label: "Trocar habilidade",
      },
      modifySkill: {
        label: "Editar habilidade",
      },
      response: {
        success: {
          content: "Atualizado: {{value}}",
        },
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Confira os dados informados e tente novamente",
        },
        network: {
          title: "Erro de rede",
          description: "Não foi possível conectar ao servidor",
        },
        unauthorized: {
          title: "Login necessário",
          description: "Entre na sua conta para atualizar este favorito",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para atualizar este favorito",
        },
        notFound: {
          title: "Não encontrado",
          description: "Favorito não encontrado",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível atualizar o favorito",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você vai perder as alterações que ainda não salvou",
        },
        conflict: {
          title: "Conflito",
          description: "Houve um conflito ao atualizar o favorito",
        },
      },
      slotOverride: {
        label: "Personalizar este favorito",
      },
      globalDefault: {
        label: "Minha configuração padrão",
      },
      success: {
        title: "Sucesso",
        description: "Favorito atualizado",
      },
    },
    delete: {
      title: "Excluir favorito",
      description: "Remova uma configuração dos favoritos",
      container: {
        title: "Excluir favorito",
        description: "Exclua esta configuração dos favoritos de vez",
      },
      backButton: {
        label: "Cancelar",
      },
      actions: {
        delete: "Excluir favorito",
        deleting: "Excluindo favorito",
      },
      id: {
        label: "ID do favorito",
        description: "Slug ou ID legível do favorito que você quer excluir",
      },
      response: {
        success: {
          content: "Excluído: {{value}}",
        },
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "ID do favorito inválido",
        },
        network: {
          title: "Erro de rede",
          description: "Não foi possível conectar ao servidor",
        },
        unauthorized: {
          title: "Login necessário",
          description: "Entre na sua conta para excluir este favorito",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para excluir este favorito",
        },
        notFound: {
          title: "Não encontrado",
          description: "Favorito não encontrado",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível excluir o favorito",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você vai perder as alterações que ainda não salvou",
        },
        conflict: {
          title: "Conflito",
          description: "Um conflito impediu a exclusão do favorito",
        },
      },
      success: {
        title: "Sucesso",
        description: "Favorito excluído",
      },
    },
  },
  category: "Chat",
  tags: {
    favorites: "Favoritos",
  },
  active: "Ativo",
  fallbacks: {
    unknownSkill: "Habilidade desconhecida",
    unknownModel: "Modelo desconhecido",
    unknown: "Desconhecido",
    unknownProvider: "desconhecido",
    noTagline: "",
    noDescription: "",
    zeroCredits: "0 créditos",
    noModelConfiguration: "Erro: falta configurar o modelo",
    configurationMissing: "Configuração ausente",
    noModel: "Nenhum modelo",
    dash: "–",
  },
  enums: {
    selectionType: {
      characterBased: "Conforme a habilidade",
      manual: "Modelo específico",
      filters: "Critérios de filtro",
    },
    mode: {
      auto: "Automático",
      manual: "Manual",
    },
    intelligence: {
      any: "Qualquer",
      quick: "Rápido",
      smart: "Inteligente",
      brilliant: "Brilhante",
    },
    price: {
      any: "Qualquer",
      cheap: "Econômico",
      standard: "Padrão",
      premium: "Premium",
    },
    content: {
      any: "Qualquer",
      mainstream: "Convencional",
      open: "Aberto",
      uncensored: "Sem censura",
    },
    variantsMode: {
      all: "Todas as variantes",
      some: "Algumas variantes",
    },
  },
  modelSelection: {
    sort: {
      intelligence: "Ordenar por inteligência",
      price: "Ordenar por preço",
      content: "Ordenar por política de conteúdo",
    },
    sortDirection: {
      asc: "Do menor para o maior",
      desc: "Do maior para o menor",
    },
    sortField: {
      intelligence: "Inteligência",
      price: "Preço",
      content: "Conteúdo",
    },
  },
  get: {
    title: "Consultar favoritos",
    titleShort: "Favoritos",
    description:
      "Consulte todas as configurações de habilidades que você salvou nos favoritos",
    userId: {
      label: "ID do usuário",
      description:
        "Apenas para administradores. Consulte os favoritos de um usuário específico ou deixe o campo em branco para ver os seus.",
    },
    fields: {
      query: {
        label: "Buscar",
        description:
          "Busque favoritos pelo nome, pela frase de apresentação ou pelo ID da habilidade.",
      },
      page: {
        label: "Página",
        description:
          "Número da página de resultados. Para IA e MCP, o padrão é de 25 resultados por página.",
      },
      pageSize: {
        label: "Itens por página",
        description:
          "Número de favoritos por página (de 1 a 500). Chamadas por IA ou MCP retornam 25 por padrão. Na consulta manual, a lista vem completa.",
      },
    },
    actions: {
      menu: "Opções",
      share: "Compartilhar e ganhar",
      addAi: "Adicionar uma IA",
      edit: "Editar",
      active: "Ativo",
      reorder: "Arraste para mudar a ordem",
      moveUp: "Mover para cima",
      moveDown: "Mover para baixo",
      showMore: "Mais {{count}} modelos",
      showLess: "Mostrar menos",
      settings: "Configurações do chat",
    },
    addVariant: "Adicionar outro modelo",
    viewSkill: "Detalhes",
    deleteVariant: "Remover este modelo?",
    deleteVariantAction: "Remover",
    deleteGroup: {
      trigger: "Remover habilidade",
      confirm: "Remover esta habilidade e seus {{count}} modelos?",
      cancel: "Cancelar",
      action: "Remover",
    },
    emptyState:
      "Você ainda não tem habilidades. Escolha uma para começar a conversar.",
    tabs: {
      myFavorites: "Minhas habilidades",
      browseSkills: "Explorar habilidades",
    },
    sections: {
      companion: "Companheiros",
      skills: "Habilidades",
      model: "Modelos sem habilidade",
      background: "Agentes em segundo plano",
    },
    container: {
      title: "Suas habilidades",
      description:
        "Gerencie suas configurações favoritas de habilidades e modelos",
    },
    createButton: {
      label: "Explorar habilidades",
    },
    response: {
      favorite: {
        title: "Configuração do favorito",
        id: {
          content: "ID: {{value}}",
        },
        skillId: {
          content: "Habilidade: {{value}}",
        },
        customVariantName: {
          content: "Nome da variante: {{value}}",
        },
        customIcon: {
          content: "Ícone personalizado: {{value}}",
        },
        voice: {
          content: "Voz: {{value}}",
        },
        mode: {
          content: "Modo: {{value}}",
        },
        intelligence: {
          content: "Inteligência: {{value}}",
        },
        modelSelection: {
          title: "Seleção de modelo",
        },
        selectionType: {
          content: "Tipo de seleção: {{value}}",
        },
        minIntelligence: {
          content: "Inteligência mínima: {{value}}",
        },
        maxIntelligence: {
          content: "Inteligência máxima: {{value}}",
        },
        minPrice: {
          content: "Preço mínimo: {{value}}",
        },
        maxPrice: {
          content: "Preço máximo: {{value}}",
        },
        minContent: {
          content: "Moderação mínima: {{value}}",
        },
        maxContent: {
          content: "Moderação máxima: {{value}}",
        },
        content: {
          content: "Nível de moderação: {{value}}",
        },
        preferredStrengths: {
          content: "Pontos fortes priorizados: {{value}}",
        },
        ignoredWeaknesses: {
          content: "Limitações aceitas: {{value}}",
        },
        manualModelId: {
          content: "Modelo escolhido manualmente: {{value}}",
        },
        position: {
          content: "Posição: {{value}}",
        },
        color: {
          content: "Cor: {{value}}",
        },
        isActive: {
          content: "Ativo: {{value}}",
        },
        useCount: {
          content: "Vezes que você usou: {{value}}",
        },
        separator: {
          content: "•",
        },
      },
      hasCompanion: {
        content: "Tem companheiro: {{value}}",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre na sua conta para ver os favoritos",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para acessar este recurso",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhum favorito encontrado",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível carregar os favoritos",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você vai perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Houve um conflito ao processar seu pedido",
      },
    },
    success: {
      title: "Sucesso",
      description: "Favoritos carregados",
    },
  },
  post: {
    title: "Criar favorito",
    description: "Crie uma configuração de habilidade nos favoritos",
    container: {
      title: "Novo favorito",
      description: "Salve uma configuração de habilidade nos favoritos",
    },
    backButton: {
      label: "Cancelar",
    },
    useWithoutSavingButton: {
      label: "Usar sem favoritar",
      loadingText: "Aplicando...",
    },
    submitButton: {
      label: "Adicionar aos favoritos",
      loadingText: "Adicionando...",
    },
    skillId: {
      label: "Habilidade",
      description: "Selecione a habilidade deste favorito",
    },
    customVariantName: {
      label: "Nome da variante",
      description:
        "Escolha um nome para esta variante ou deixe em branco para usar o nome padrão da habilidade",
    },
    customIcon: {
      label: "Ícone personalizado",
      description: "Ícone personalizado opcional para este favorito",
    },
    voice: {
      label: "Voz",
      description: "Voz de preferência para ler texto em voz alta",
    },
    mode: {
      label: "Modo de seleção",
      description: "Como escolher o modelo",
    },
    modelSelection: {
      title: "Seleção de modelo",
      description:
        "Escolha um modelo de IA específico ou deixe o sistema escolher com base nos seus filtros.",
    },
    selectionType: {
      label: "Tipo de seleção",
      manual: "Modelo específico",
      filters: "Critérios de filtro",
    },
    intelligence: {
      label: "Nível de inteligência",
      description: "Nível mínimo de inteligência exigido",
    },
    intelligenceRange: {
      label: "Faixa de inteligência",
      description:
        "Nível de inteligência ou capacidade que o modelo precisa ter",
      minLabel: "Inteligência mínima",
      maxLabel: "Inteligência máxima",
    },
    minIntelligence: {
      label: "Inteligência mínima",
      description:
        "Nível mínimo de inteligência ou capacidade que o modelo precisa ter",
    },
    maxIntelligence: {
      label: "Inteligência máxima",
      description:
        "Nível máximo de inteligência ou capacidade permitido para o modelo",
    },
    priceRange: {
      label: "Faixa de preço",
      description: "Faixa de custo em créditos por mensagem",
      minLabel: "Preço mínimo",
      maxLabel: "Preço máximo",
    },
    minPrice: {
      label: "Preço mínimo",
      description: "Custo mínimo em créditos por mensagem",
    },
    maxPrice: {
      label: "Preço máximo",
      description: "Faixa de preço mais alta que você aceita",
    },
    contentRange: {
      label: "Faixa de moderação",
      description: "Faixa de níveis de moderação de conteúdo",
      minLabel: "Moderação mínima",
      maxLabel: "Moderação máxima",
    },
    minContent: {
      label: "Nível mínimo de moderação",
      description: "Nível mínimo de moderação de conteúdo do modelo",
    },
    maxContent: {
      label: "Nível máximo de moderação",
      description: "Nível máximo de moderação de conteúdo do modelo",
    },
    content: {
      label: "Nível de moderação",
      description: "Nível de moderação de conteúdo",
    },
    preferredStrengths: {
      label: "Pontos fortes a priorizar",
      description:
        "Capacidades e pontos fortes que você quer priorizar no modelo",
    },
    ignoredWeaknesses: {
      label: "Limitações aceitáveis",
      description: "Limitações do modelo que você aceita",
    },
    manualModelId: {
      label: "Modelo escolhido manualmente",
      description: "Modelo a usar na seleção manual",
    },
    response: {
      id: {
        content: "Favorito criado com ID: {{value}}",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados informados e tente novamente",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre na sua conta para adicionar favoritos",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para criar favoritos",
      },
      notFound: {
        title: "Não encontrado",
        description: "O item que você quer favoritar não existe",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível adicionar aos favoritos",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você vai perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Este favorito já existe",
      },
    },
    success: {
      title: "Sucesso",
      description: "Favorito criado",
    },
  },
  reorder: {
    post: {
      title: "Mudar a ordem dos favoritos",
      description: "Altere a ordem das suas configurações favoritas",
      errors: {
        validation: {
          title: "Ordem inválida",
          description: "Confira a ordem que você definiu e tente de novo",
        },
        network: {
          title: "Erro de conexão",
          description: "Não foi possível salvar a nova ordem. Tente de novo",
        },
        unauthorized: {
          title: "Entre para continuar",
          description: "Entre na sua conta para mudar a ordem dos favoritos",
        },
        forbidden: {
          title: "Sem permissão",
          description:
            "Você não tem permissão para mudar a ordem dos favoritos",
        },
        notFound: {
          title: "Favoritos não encontrados",
          description: "Não encontramos seus favoritos para reorganizar",
        },
        server: {
          title: "Algo deu errado",
          description: "Não foi possível salvar a nova ordem. Tente de novo",
        },
        unknown: {
          title: "Erro inesperado",
          description: "Ocorreu um erro inesperado. Tente de novo",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você ainda não salvou suas alterações",
        },
        conflict: {
          title: "Conflito na ordem dos favoritos",
          description: "A ordem mudou. Atualize a página e tente de novo",
        },
      },
      success: {
        title: "Ordem salva",
        description: "A nova ordem dos seus favoritos foi salva",
      },
    },
  },
};
