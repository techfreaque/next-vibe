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

  post: {
    title: "Criar favorito",
    titleShort: "Adicionar favorito",
    description: "Crie uma nova configuração de habilidade para seus favoritos",
    container: {
      title: "Novo favorito",
      description: "Salve uma configuração de habilidade como favorita",
    },
    backButton: {
      label: "Voltar para favoritos",
    },
    submitButton: {
      label: "Criar favorito",
      loadingText: "Criando...",
    },
    addModeButton: {
      label: "Adicionar modo",
      loadingText: "Adicionando...",
    },
    useWithoutSavingButton: {
      label: "Usar sem salvar",
      loadingText: "Aplicando...",
    },
    skillId: {
      label: "Habilidade",
      description:
        'ID da habilidade no formato combinado: "skillSlug" para a variante padrão e "skillSlug__variantId" para uma variante específica (por exemplo, "thea__brilliant"). Execute skills para ver os IDs disponíveis.',
    },
    customVariantName: {
      label: "Rótulo",
      description:
        "Nome personalizado desta variante. Deixe em branco para usar o nome padrão da habilidade",
    },
    customIcon: {
      label: "Ícone personalizado",
      description: "Ícone opcional para este favorito",
    },
    chatModel: {
      label: "Modelo de chat",
      placeholder: "Mesmo da habilidade",
    },
    voice: {
      label: "Voz",
      description:
        "Escolha uma voz de síntese para este favorito. Sem uma voz específica (null), sua configuração geral tem prioridade.",
      placeholder: "Mesmo da habilidade",
    },
    sttModel: {
      label: "Modelo de transcrição de voz",
      description:
        "Substitui o modelo de transcrição. Com null, vale sua preferência geral. Use este campo só se precisar de uma transcrição especializada.",
      placeholder: "Mesmo da habilidade",
    },
    imageVisionModel: {
      label: "Modelo para análise de imagens",
      description:
        "Substitui o modelo de IA que analisa imagens. Com null, vale a preferência geral do usuário.",
      placeholder: "Mesmo da habilidade",
    },
    videoVisionModel: {
      label: "Modelo para análise de vídeos",
      description:
        "Substitui o modelo de IA que analisa vídeos. Com null, vale a preferência geral do usuário.",
      placeholder: "Mesmo da habilidade",
    },
    audioVisionModel: {
      label: "Modelo para análise de áudio",
      description:
        "Substitui o modelo de IA que analisa áudio. Com null, vale a preferência geral do usuário.",
      placeholder: "Mesmo da habilidade",
    },
    imageGenModel: {
      label: "Modelo de geração de imagens",
      description:
        "Substitui o gerador de imagens. Com null, a configuração imageGenModelSelection da habilidade tem prioridade. Defina um valor para usar outro gerador.",
      placeholder: "Mesmo da habilidade",
    },
    musicGenModel: {
      label: "Modelo de geração de músicas",
      description:
        "Substitui o gerador de músicas. Com null, a configuração musicGenModelSelection da habilidade tem prioridade.",
      placeholder: "Mesmo da habilidade",
    },
    videoGenModel: {
      label: "Modelo de geração de vídeos",
      description:
        "Substitui o gerador de vídeos. Com null, a configuração videoGenModelSelection da habilidade tem prioridade.",
      placeholder: "Mesmo da habilidade",
    },
    mode: {
      label: "Modo de seleção",
      description: "Como escolher o modelo",
    },
    modelSelection: {
      title: "Seleção de modelo",
      label: "Seleção de modelo",
      description:
        "Substitua o modelo deste favorito. Use filtros ou escolha um modelo específico. Passe null para usar o padrão da habilidade.",
    },
    selectionType: {
      label: "Forma de seleção",
      characterBased: "Pela habilidade",
      manual: "Modelo específico",
      filters: "Critérios de filtro",
    },
    intelligence: {
      label: "Nível de inteligência",
      description: "Nível mínimo de inteligência exigido",
    },
    intelligenceRange: {
      label: "Faixa de inteligência",
      description: "Nível de inteligência e capacidade exigido do modelo",
      minLabel: "Inteligência mín.",
      maxLabel: "Inteligência máx.",
    },
    minIntelligence: {
      label: "Inteligência mínima",
      description:
        "Nível mínimo de inteligência e capacidade exigido do modelo",
    },
    maxIntelligence: {
      label: "Inteligência máxima",
      description:
        "Nível máximo de inteligência e capacidade permitido para o modelo",
    },
    priceRange: {
      label: "Faixa de preço",
      description: "Faixa de custo em créditos por mensagem",
      minLabel: "Preço mín.",
      maxLabel: "Preço máx.",
    },
    minPrice: {
      label: "Preço mínimo",
      description: "Custo mínimo em créditos por mensagem",
    },
    maxPrice: {
      label: "Preço máx.",
      description: "Faixa de preço máxima permitida",
    },
    contentRange: {
      label: "Faixa de moderação de conteúdo",
      description: "Intervalo de níveis de moderação de conteúdo",
      minLabel: "Moderação mín.",
      maxLabel: "Moderação máx.",
    },
    minContent: {
      label: "Nível mínimo de moderação",
      description: "Nível mínimo de moderação de conteúdo para o modelo",
    },
    maxContent: {
      label: "Nível máximo de moderação",
      description: "Nível máximo de moderação de conteúdo para o modelo",
    },
    content: {
      label: "Nível de moderação",
      description: "Nível de moderação de conteúdo",
    },
    preferredStrengths: {
      label: "Pontos fortes desejados",
      description: "Recursos e pontos fortes a priorizar no modelo",
    },
    ignoredWeaknesses: {
      label: "Limitações aceitas",
      description: "Limitações do modelo que você aceita ou pode ignorar",
    },
    manualModelId: {
      label: "Modelo escolhido manualmente",
      description: "Modelo específico para o modo manual",
    },
    icon: {
      label: "Ícone personalizado",
      description: "Troque o ícone padrão da habilidade neste favorito",
    },
    compactTrigger: {
      label: "Limite de compactação (tokens)",
      description:
        "Defina quantos tokens acionam a compactação da conversa. Passe null para usar o padrão da habilidade ou o padrão geral.",
    },
    availableTools: {
      label: "Ferramentas permitidas",
      description:
        "Substitua as ferramentas permitidas neste favorito. Cada item precisa de um toolId. Use system_help_GET para consultar os IDs disponíveis. Defina requiresConfirmation: true para pedir confirmação antes de executar. Passe null para seguir as configurações da habilidade ou as configurações gerais.",
    },
    pinnedTools: {
      label: "Ferramentas fixadas",
      description:
        "Escolha quais ferramentas ficam fixadas na barra deste favorito. Passe null para seguir as configurações da habilidade ou as configurações gerais.",
    },
    response: {
      id: {
        content: "Favorito criado com o ID {{value}}",
      },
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
        title: "Acesso não autorizado",
        description: "Entre na conta para adicionar favoritos",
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
    changeSkill: {
      label: "Trocar habilidade",
    },
    modifySkill: {
      label: "Modificar habilidade",
    },
    character: {
      name: "Nome",
      tagline: "Frase de apresentação",
      description: "Descrição",
    },
  },
};
