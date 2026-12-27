import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Ferramentas de IA",
  tags: {
    skills: "habilidades",
  },
  voices: {
    MALE: "Voz masculina",
    FEMALE: "Voz feminina",
  },
  enums: {
    category: {
      companion: "Companheiros",
      assistant: "Assistentes",
      coding: "Programação",
      creative: "Criatividade",
      writing: "Escrita",
      analysis: "Análise",
      roleplay: "Interpretação de personagens",
      education: "Educação",
      controversial: "Temas polêmicos",
      background: "Em segundo plano",
      custom: "Personalizada",
    },
    ownershipType: {
      system: "Habilidade integrada",
      user: "Criada por você",
      public: "Da comunidade",
    },
  },

  get: {
    title: "Consultar habilidade",
    titleShort: "Detalhes da habilidade",
    dynamicTitle: "Habilidade: {{name}}",
    description: "Consulte uma habilidade pelo ID",
    container: {
      title: "Detalhes da habilidade",
      description: "Confira os dados da habilidade solicitada",
    },
    backButton: {
      label: "Voltar às habilidades",
    },
    openFullPage: "Abrir página completa",
    editButton: {
      label: "Editar habilidade",
    },
    customizeButton: {
      label: "Personalizar habilidade",
    },
    deleteButton: {
      label: "Excluir habilidade",
    },
    addToFavoritesButton: {
      label: "Adicionar aos favoritos",
    },
    inCollection: "Na coleção",
    useNow: "Usar agora",
    goToChat: "Ir para o chat",
    addAnother: "Adicionar outra",
    addAnotherTooltip: "Adicione outra versão desta habilidade à sua coleção",
    variants: {
      title: "Escolha um modelo",
      strength: "Ponto forte",
      weakness: "Ponto fraco",
    },
    addToCollection: "Adicione à sua coleção:",
    addAllToFavorites: "Adicionar todos os modelos",
    quickAdd: "Adicionar",
    tweakAndAdd: "Ajustar e adicionar",
    edit: "Editar",
    copyAndCustomize: "Criar minha versão",
    delete: "Excluir",
    vote: "Votar",
    report: "Denunciar",
    actions: "Ações",
    designSelector: {
      label: "Layout:",
      current: "Atual",
      a: "A: Loja de apps",
      b: "B: Cabeçalho dividido",
      c: "C: Cartão em destaque",
      d: "D: Duas linhas",
    },
    addVariant: "Adicionar outro modelo",
    addVariantHint: "Outro modelo, personalidade ou estilo",
    yourskill: "Sua habilidade",
    signupPrompt: {
      title: "Personalize esta habilidade",
      description:
        "Crie uma versão que responda do seu jeito. Para começar, crie uma conta.",
      backButton: "Voltar",
      signupButton: "Criar conta",
      loginButton: "Entrar",
    },
    id: {
      label: "ID da habilidade",
      description: "Slug ou ID legível da habilidade",
    },
    systemPrompt: {
      label: "Prompt de sistema",
      copy: "Copiar",
      copied: "Copiado!",
      view: "Ver prompt completo",
    },
    models: {
      brain: "Cérebro",
      eyes: "Olhos",
      ears: "Ouvidos e voz",
      media: "Mídia",
      slots: {
        chat: "Chat",
        imageVision: "Análise de imagens",
        videoVision: "Análise de vídeos",
        stt: "Transcrição de voz",
        tts: "Leitura em voz alta",
        audioVision: "Análise de áudio",
        imageGen: "Geração de imagens",
        musicGen: "Geração de música",
        videoGen: "Geração de vídeos",
      },
    },
    response: {
      skill: {
        title: "Habilidade",
        id: { content: "ID da habilidade" },
        name: { content: "Nome da habilidade" },
        description: { content: "Descrição da habilidade" },
        icon: { content: "Ícone da habilidade" },
        systemPrompt: { content: "Prompt de sistema" },
        category: { content: "Categoria" },
        source: { content: "Origem" },
        preferredModel: { content: "Modelo preferido" },
        voice: { content: "Voz" },
        modelSelection: { title: "Seleção de modelo" },
        selectionType: { content: "Tipo de seleção" },
        minIntelligence: { content: "Inteligência mínima" },
        maxIntelligence: { content: "Inteligência máxima" },
        minPrice: { content: "Preço mínimo" },
        maxPrice: { content: "Preço máximo" },
        minContent: { content: "Nível mínimo de conteúdo" },
        maxContent: { content: "Nível máximo de conteúdo" },
        preferredStrengths: { content: "Pontos fortes desejados" },
        ignoredWeaknesses: { content: "Pontos fracos ignorados" },
        manualModelId: { content: "Modelo escolhido manualmente" },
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
        title: "Acesso não autorizado",
        description: "Entre na sua conta para acessar este recurso",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para acessar este recurso",
      },
      notFound: {
        title: "Habilidade não encontrada",
        description: "A habilidade solicitada não existe",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao consultar a habilidade",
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
        description: "Houve um conflito com o estado atual",
      },
    },
    voiceModelSelection: {
      systemDefault: "Padrão do sistema",
    },
    success: {
      title: "Sucesso",
      description: "Habilidade carregada",
    },
    share: {
      button: "Compartilhe e ganhe",
      titleNamed: "Compartilhe {{name}} e ganhe",
      title: "Compartilhe esta habilidade e ganhe",
      description:
        "Compartilhe esta habilidade com seu link de indicação. Ganhe 10% de comissão recorrente por cada pessoa que criar uma conta pelo link.",
      selectCode: "Selecione um código de indicação:",
      noCodesYet: "Você ainda não tem códigos de indicação",
      createCode: "Criar um código",
      codePlaceholder: "Ex.: MYCODE",
      creating: "Criando...",
      createFailed: "Não deu para criar esse código. Tente outro.",
      linkReady: "Seu link para compartilhar:",
      copied: "Copiado!",
      copyLink: "Copiar link",
      close: "Fechar",
      authRequired:
        "Crie uma conta grátis para gerar seu link de indicação e começar a ganhar.",
      signup: "Criar conta grátis",
      login: "Já tem conta? Entrar",
    },
  },
  patch: {
    noChanges:
      "Envie pelo menos um campo editável, como name, tagline ou variants.",
    endpointDescription:
      "Atualize uma habilidade usando o skillId exato de skills ou o id obtido em skill-create. Envie os campos que deseja alterar. Para editar variantes, envie a lista variants completa.",
    title: "Atualizar habilidade",
    titleShort: "Atualizar habilidade",
    dynamicTitle: "Editar: {{name}}",
    container: {
      title: "Atualizar habilidade",
      description: "Altere uma habilidade personalizada que você já criou",
    },
    backButton: {
      label: "Voltar à habilidade",
    },
    deleteButton: {
      label: "Excluir habilidade",
    },
    submitButton: {
      label: "Atualizar habilidade",
      loadingText: "Atualizando habilidade...",
    },
    actions: {
      update: "Atualizar habilidade",
      updating: "Atualizando habilidade",
    },
    response: {
      success: {
        content: "Habilidade atualizada",
      },
    },
    id: {
      label: "ID da habilidade",
      description: "Slug ou ID legível da habilidade que você quer atualizar",
    },
    name: {
      label: "Nome da habilidade",
      description:
        "Dê à sua habilidade um nome que você e outras pessoas reconheçam de cara.",
      placeholder: "Digite o nome da habilidade",
      validation: {
        minLength: "O nome precisa ter pelo menos 2 caracteres",
        maxLength: "O nome precisa ter menos de 100 caracteres",
      },
    },
    tagline: {
      label: "Frase de apresentação",
      description:
        "Apresente sua habilidade em uma frase curta que deixe claro o que ela faz.",
      placeholder: "Escreva uma frase curta",
      validation: {
        minLength: "A frase precisa ter pelo menos 2 caracteres",
        maxLength: "A frase precisa ter menos de 500 caracteres",
      },
    },
    icon: {
      label: "Ícone da habilidade",
      description:
        "Escolha um emoji para identificar sua habilidade onde ela aparecer.",
    },
    description: {
      label: "Descrição da habilidade",
      description:
        "Resumo exibido no cartão da habilidade. Escreva as instruções em systemPrompt.",
      placeholder: "Descreva para que serve sua habilidade e o que ela faz",
      validation: {
        minLength: "A descrição precisa ter pelo menos 10 caracteres",
        maxLength: "A descrição precisa ter menos de 500 caracteres",
      },
    },
    category: {
      label: "Categoria",
      description:
        "Escolha a categoria que melhor descreve sua habilidade. Assim fica mais fácil organizar e encontrar.",
    },
    isPublic: {
      label: "Tornar pública",
      description:
        "Ative para compartilhar sua habilidade com a comunidade. Com a opção desativada, só você consegue vê-la.",
    },
    chatModel: {
      label: "Modelo de chat",
      placeholder: "Padrão do sistema",
    },
    voice: {
      label: "Voz",
      description:
        "Escolha uma voz para ler as respostas em áudio. Cada habilidade pode ter a própria voz.",
      placeholder: "Padrão do sistema",
    },
    sttModel: {
      label: "Modelo de transcrição de voz",
      description: "Modelo para reconhecimento de fala",
      placeholder: "Padrão do sistema",
    },
    imageVisionModel: {
      label: "Modelo de análise de imagens",
      description: "Modelo que analisa imagens",
      placeholder: "Padrão do sistema",
    },
    videoVisionModel: {
      label: "Modelo de análise de vídeos",
      description: "Modelo que analisa vídeos",
      placeholder: "Padrão do sistema",
    },
    audioVisionModel: {
      label: "Modelo de análise de áudio",
      description: "Modelo que analisa áudio",
      placeholder: "Padrão do sistema",
    },
    imageGenModel: {
      label: "Modelo de geração de imagens",
      description: "Modelo que gera imagens",
      placeholder: "Padrão do sistema",
    },
    musicGenModel: {
      label: "Modelo de geração de música",
      description: "Modelo que gera música",
      placeholder: "Padrão do sistema",
    },
    videoGenModel: {
      label: "Modelo de geração de vídeos",
      description: "Modelo que gera vídeos",
      placeholder: "Padrão do sistema",
    },
    systemPrompt: {
      label: "Prompt de sistema",
      description:
        "Instruções que a IA segue na conversa. Omita o campo para manter as instruções ou use null para apagá-las.",
      placeholder: "Você é um assistente que ajuda com...",
      validation: {
        minLength: "O prompt de sistema precisa ter pelo menos 10 caracteres",
        maxLength: "O prompt de sistema precisa ter menos de 5000 caracteres",
      },
    },
    source: {
      label: "Origem",
      description:
        "Origem da habilidade (integrada, personalizada ou da comunidade)",
    },
    modelSelection: {
      label: "Seleção de modelo",
      description:
        "Escolha um modelo de IA específico ou deixe o sistema escolher com base nos filtros",
    },
    variants: {
      label: "Variantes",
      description:
        "Envie um array JSON de variantes. Cada uma precisa de um id único em minúsculas e de modelSelection. Para filtros, defina selectionType como enums.selectionType.filters. Para escolher um modelo específico, use enums.selectionType.manual e o manualModelId exato. Defina isDefault como true em apenas uma variante. Omita variants para manter a lista ou use [] para esvaziá-la.",
      addButton: "Adicionar variante",
      setDefault: "Definir como padrão",
      remove: "Remover",
      defaultBadge: "Padrão",
      unnamed: "Variante {{number}}",
      namePlaceholder: "Nome da variante (opcional)",
      skillDefaults: "Padrões da habilidade",
      skillDefaultsHint:
        "Usados quando a variante não define um modelo para esse tipo de mídia",
    },
    preferredModel: {
      label: "Modelo preferido",
      description: "Modelo de IA preferido para esta habilidade",
    },
    availableTools: {
      label: "Ferramentas permitidas",
      description:
        "Envie um array JSON de objetos com toolId obtido em tool-help e requiresConfirmation, se necessário (false por padrão). Use [] para não permitir ferramentas ou null para herdar as configurações.",
    },
    pinnedTools: {
      label: "Ferramentas fixadas",
      description:
        "Envie um array JSON de objetos com toolId e requiresConfirmation, se necessário (false por padrão). Use [] para não fixar ferramentas ou null para herdar as configurações.",
    },
    toolGuardrails: {
      label: "Regras de protecao de ferramentas",
      description:
        "Controles aplicados pela plataforma antes de cada chamada de ferramenta de IA. Violacoes sao bloqueadas com erro.",
      reasonPlaceholder: "Motivo do bloqueio (opcional)",
      forbiddenTools: {
        title: "Ferramentas proibidas",
        toolPlaceholder: "Nome da ferramenta (ex. cortex-delete)",
      },
      forbiddenArgPatterns: {
        title: "Padroes de argumentos proibidos",
        toolPlaceholder: "Ferramenta ou *",
        fieldPlaceholder: "Campo (opcional)",
        patternPlaceholder: "Regex ou texto",
      },
      requiredOrder: {
        title: "Ordem obrigatoria (mesmo turno)",
        afterLabel: "somente apos",
        toolPlaceholder: "Ferramenta (ex. cortex-write)",
        mustFollowPlaceholder: "Deve seguir (ex. cortex-read)",
      },
      protectedPaths: {
        title: "Caminhos protegidos do Cortex",
        pathPlaceholder: "Prefixo de caminho (ex. /documents/rules)",
        modeBlock: "Bloquear",
        modeConfirm: "Confirmar",
      },
      verbatimFragments: {
        title: "Trechos literais protegidos",
        labelPlaceholder: "Rotulo (opcional)",
        toolsPlaceholder: "IDs separados por virgula (opcional)",
        fragmentPlaceholder: "Texto exato que deve aparecer sem alteracoes",
      },
    },
    compactTrigger: {
      label: "Limite para compactação (tokens)",
      description:
        "Número de tokens que aciona a compactação automática da conversa. Use null para adotar o padrão global.",
    },

    errors: {
      validation: {
        title: "Erro de validação",
        description: "Os dados da habilidade são inválidos",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre na sua conta para atualizar habilidades",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para atualizar esta habilidade",
      },
      notFound: {
        title: "Habilidade não encontrada",
        description: "A habilidade que você quer atualizar não existe",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao atualizar a habilidade",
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
        description: "Houve um conflito ao atualizar a habilidade",
      },
    },
    success: {
      title: "Habilidade atualizada",
      description: "Sua habilidade personalizada foi atualizada",
    },
  },
  delete: {
    title: "Excluir habilidade",
    titleShort: "Excluir habilidade",
    dynamicTitle: "Excluir: {{name}}",
    description: "Exclua uma habilidade personalizada",
    container: {
      title: "Excluir habilidade",
      description: "Exclua esta habilidade personalizada de forma definitiva",
    },
    backButton: {
      label: "Voltar à habilidade",
    },
    actions: {
      delete: "Excluir habilidade",
      deleting: "Excluindo habilidade",
    },
    id: {
      label: "ID da habilidade",
      description: "Slug ou ID legível da habilidade que você quer excluir",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Os dados da habilidade são inválidos",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Você não tem autorização para excluir esta habilidade",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para excluir esta habilidade",
      },
      notFound: {
        title: "Habilidade não encontrada",
        description: "A habilidade que você quer excluir não existe",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao excluir a habilidade",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado ao excluir a habilidade",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Outra pessoa alterou a habilidade",
      },
    },
    success: {
      title: "Habilidade excluída",
      description: "A habilidade foi excluída",
      content: "Habilidade excluída",
    },
  },
};
