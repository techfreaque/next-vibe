import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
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
    titleShort: "Favorito",
    description: "Consulte as configurações de um favorito específico",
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
      title: "Deixe a habilidade com a sua cara",
      description:
        "Ajuste o prompt de sistema e o comportamento da habilidade. Crie uma conta para começar.",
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
        content: "Nível mínimo de conteúdo: {{value}}",
      },
      maxContent: {
        content: "Nível máximo de conteúdo: {{value}}",
      },
      content: {
        content: "Nível de conteúdo: {{value}}",
      },
      preferredStrengths: {
        content: "Pontos fortes preferidos: {{value}}",
      },
      ignoredWeaknesses: {
        content: "Limitações a ignorar: {{value}}",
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
        content: "Vezes em que foi usado: {{value}}",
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
        title: "Autenticação necessária",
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
        description: "Houve um conflito ao processar sua solicitação",
      },
    },
    success: {
      title: "Sucesso",
      description: "Favorito carregado",
    },
  },
  patch: {
    title: "Atualizar favorito",
    titleShort: "Atualizar favorito",
    description: "Atualize as configurações de um favorito existente",
    container: {
      title: "Editar configurações da habilidade",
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
    reportButton: {
      label: "Denunciar",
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
      title: "Deixe a habilidade com a sua cara",
      description:
        "Ajuste o prompt de sistema e o comportamento da habilidade. Crie uma conta para começar.",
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
      notSaved:
        "Não foi salvo, então este modo ainda não está em uso. Suas alterações continuam aqui. Tente de novo.",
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
      label: "Rótulo",
      description:
        "Nome personalizado da variante. Deixe em branco para usar o nome padrão da habilidade.",
    },
    chatModel: {
      label: "Modelo de chat",
      placeholder: "Mesmo da habilidade",
    },
    voice: {
      label: "Voz da IA",
      description:
        "Escolha uma voz de síntese de fala (TTS) só para este favorito. Use null para manter sua voz global, que tem prioridade nos modelos de integração.",
      placeholder: "Mesmo da habilidade",
    },
    sttModel: {
      label: "Modelo de transcrição de áudio",
      description:
        "Escolha um modelo de transcrição (STT) só para este favorito se precisar de uma transcrição especializada. Use null para manter sua preferência global, que tem prioridade nos modelos de integração.",
      placeholder: "Mesmo da habilidade",
    },
    imageVisionModel: {
      label: "Modelo de análise de imagens",
      description:
        "Defina um LLM para analisar imagens só neste favorito. Use null para manter a preferência global do usuário, que tem prioridade nos modelos de integração.",
      placeholder: "Mesmo da habilidade",
    },
    videoVisionModel: {
      label: "Modelo de análise de vídeos",
      description:
        "Defina um LLM para analisar vídeos só neste favorito. Use null para manter a preferência global do usuário, que tem prioridade nos modelos de integração.",
      placeholder: "Mesmo da habilidade",
    },
    audioVisionModel: {
      label: "Modelo de análise de áudio",
      description:
        "Defina um LLM para analisar áudio só neste favorito. Use null para manter a preferência global do usuário, que tem prioridade nos modelos de integração.",
      placeholder: "Mesmo da habilidade",
    },
    imageGenModel: {
      label: "Modelo de geração de imagens",
      description:
        "Escolha um gerador de imagens só para este favorito. Use null para seguir imageGenModelSelection da habilidade, que tem prioridade na geração de mídia.",
      placeholder: "Mesmo da habilidade",
    },
    musicGenModel: {
      label: "Modelo de geração de música",
      description:
        "Escolha um gerador de música só para este favorito. Use null para seguir musicGenModelSelection da habilidade, que tem prioridade na geração de mídia.",
      placeholder: "Mesmo da habilidade",
    },
    videoGenModel: {
      label: "Modelo de geração de vídeos",
      description:
        "Escolha um gerador de vídeos só para este favorito. Use null para seguir videoGenModelSelection da habilidade, que tem prioridade na geração de mídia.",
      placeholder: "Mesmo da habilidade",
    },
    mode: {
      label: "Modo de seleção",
    },
    modelSelection: {
      title: "Seleção de modelo",
      label: "Seleção de modelo",
      description:
        "Defina o modelo deste favorito por filtros ou escolha um modelo específico. Passe null para usar o modelo padrão da habilidade.",
    },
    selectionType: {
      label: "Tipo de seleção",
      characterBased: "Conforme a habilidade",

      manual: "Modelo específico",
      filters: "Critérios dos filtros",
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
      label: "Nível mínimo de conteúdo",
      description: "Nível mínimo de moderação de conteúdo para o modelo",
    },
    maxContent: {
      label: "Nível máximo de conteúdo",
      description: "Nível máximo de moderação de conteúdo para o modelo",
    },
    content: {
      label: "Nível de conteúdo",
    },
    preferredStrengths: {
      label: "Pontos fortes preferidos",
      description: "Recursos e pontos fortes a priorizar na escolha do modelo",
    },
    ignoredWeaknesses: {
      label: "Limitações a ignorar",
      description: "Limitações do modelo que você aceita ou quer ignorar",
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
      description: "Substitua o ícone padrão da habilidade só neste favorito",
    },
    availableTools: {
      label: "Ferramentas permitidas",
      description:
        "Defina as ferramentas permitidas neste favorito. Cada item precisa de um toolId (consulte system_help_GET para ver os IDs disponíveis). Use requiresConfirmation: true para pedir confirmação antes de executar. Passe null para seguir as configurações da habilidade ou as globais.",
    },
    pinnedTools: {
      label: "Ferramentas fixadas",
      description:
        "Escolha quais ferramentas ficam fixadas na barra deste favorito. Passe null para seguir as configurações da habilidade ou as globais.",
    },
    deniedTools: {
      label: "Ferramentas bloqueadas",
      description:
        "Bloqueie ferramentas neste favorito além das que a habilidade já bloqueia. Nenhuma outra configuração pode liberar essas ferramentas.",
      clearAll: "Limpar tudo",
      noToolsFound: "Nenhuma ferramenta encontrada",
      blockedNote:
        "Nenhuma outra configuração pode liberar ferramentas bloqueadas.",
      searchPlaceholder: "Buscar ferramentas...",
      blocked: "bloqueada",
    },
    promptAppend: {
      label: "Complemento do prompt",
      description:
        "Acrescente instruções ao prompt de sistema só neste favorito. Assim você personaliza o comportamento sem alterar a habilidade compartilhada. Agentes de IA: incluam o nome do usuário, o idioma de preferência, o nível técnico e a área de atuação (por exemplo, 'Meu nome é Max. Prefiro TypeScript e bun. Responda em inglês.').",
      placeholder: "Ex.: Meu nome é Alex. Prefiro respostas curtas em inglês.",
    },
    compactTrigger: {
      label: "Resumir a conversa ao atingir (tokens)",
      description:
        "Defina quantos tokens acionam o resumo da conversa neste favorito. Passe null para usar o padrão da habilidade ou o global.",
    },
    memoryEnabled: {
      label: "Memória",
      description:
        "A IA usa o que sabe sobre você de outras conversas e salva o que é novo.",
      offDescription:
        "Aqui a IA não usa nem salva nada sobre você. O que já foi salvo continua lá.",
    },
    memoryLimit: {
      label: "Memória por resposta (tokens)",
      description:
        "Quantos tokens das notas salvas entram em cada resposta. O modelo e a duração da conversa podem limitar isso. Null usa o padrão de 7500.",
    },
    changeSkill: {
      label: "Trocar habilidade",
    },
    modifySkill: {
      label: "Alterar habilidade",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Autenticação necessária",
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
      label: "Personalizar só neste favorito",
    },
    globalDefault: {
      label: "Usar meu padrão",
    },
    success: {
      title: "Sucesso",
      description: "Favorito atualizado",
    },
  },
  delete: {
    title: "Excluir favorito",
    titleShort: "Excluir favorito",
    description: "Exclua as configurações de um favorito",
    container: {
      title: "Excluir favorito",
      description: "Exclua de vez as configurações deste favorito",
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
      description: "Slug ou ID legível do favorito a excluir",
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
        title: "Autenticação necessária",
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
};
