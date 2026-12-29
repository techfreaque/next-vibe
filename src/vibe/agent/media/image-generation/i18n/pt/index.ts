// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/pt";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Imagem",
    generation: "Geração",
    ai: "IA",
  },
  post: {
    refusalRetry: {
      action: "Tentar com um modelo sem censura",
      running: "{{model}} está gerando a imagem...",
      usedModel: "Modelo usado: {{model}}",
      cancel: "Cancelar",
    },
    title: "Gerar imagem",
    titleShort: "Gerar imagem",
    dynamicTitle: "Imagem: {{prompt}}",
    description:
      "Gere uma imagem a partir de uma descrição. Consulte a ferramenta models com modelType=image para ver os modelos e seus recursos. Use inputMediaUrl apenas com um modelo que aceite imagens como entrada. Se o modelo padrão só aceitar texto, peça ao usuário que aprove um modelo compatível antes de enviar a referência. Use aspectRatio para definir o formato. O resultado inclui imageUrl e os valores reais de width, height e outputAspectRatio. Copie o caminho exato de um imageUrl, videoUrl, audioUrl ou fileUrl recebido. Nunca reconstrua o ID do arquivo.",
    form: {
      title: "Geração de imagens",
      description: "Escreva um prompt para gerar uma imagem",
    },
    prompt: {
      label: "Prompt",
      description: "Descreva a imagem que você quer gerar",
      placeholder:
        "Um pôr do sol sobre um lago entre montanhas, em estilo fotorrealista...",
    },
    model: {
      label: "Modelo",
      description:
        "ID do modelo de geração de imagens. Deixe em branco para usar o padrão do usuário. Use a ferramenta models (modelType=image) para consultar os modelos disponíveis.",
    },
    approxCost: "~créditos",
    size: {
      label: "Tamanho",
      description: "Escolha as dimensões da imagem",
      square1024: "Quadrada (1024×1024)",
      landscape1792: "Horizontal (1792×1024)",
      portrait1792: "Vertical (1024×1792)",
    },
    quality: {
      label: "Qualidade",
      description: "Escolha a qualidade da imagem",
      standard: "Padrão",
      hd: "HD",
    },
    aspectRatio: {
      label: "Proporção",
      description:
        'Proporção da imagem: 16:9 ou 21:9 na horizontal, 9:16 na vertical, 4:3, 3:4, 3:2, 2:3 ou 1:1. Deixe em branco para usar o padrão salvo no Studio; "auto" não envia proporção e o modelo decide. Cada modelo usa a proporção compatível mais próxima. Descreva a imagem com base na largura, altura e proporção reais informadas no resultado. O Qwen Edit ignora esse valor ao editar uma imagem de referência e mantém o formato dela, então deixe em branco nesse caso.',
    },
    inputMediaUrl: {
      label: "URL da imagem de referência",
      description:
        "URL direta opcional de um arquivo de imagem (PNG, JPEG, WebP ou GIF), caminho de anexo do chat ou caminho enviado ao Cortex para editar ou reestilizar uma imagem existente. Informe um arquivo de imagem direto, não o link de uma página da web. Copie a URL completa ou o caminho completo exatamente como aparece: apenas o nome do arquivo não é um link. Deixe em branco ao gerar a partir de texto e nunca invente uma URL de exemplo. Funciona só com modelos que aceitam imagens como entrada.",
      placeholder: "https://example.com/image.jpg",
    },
    download: "Baixar",
    slowProvider:
      "{{vendor}} está mais lento que o normal agora. Sua imagem ainda está na fila e aparece aqui assim que ficar pronta.",
    dimensionSeparator: "×",
    backButton: {
      label: "Voltar",
    },
    format: {
      label: "Formato",
      square: "Quadrado",
      landscape: "Paisagem",
      portrait: "Retrato",
      wide: "Widescreen",
    },
    moreOptions: "Mais opções",
    availableBalance: "Saldo: {{count}} créditos",
    enterPromptReason: "Digite um prompt para gerar uma imagem.",
    submitButton: {
      text: "Gerar imagem",
      label: "Gerar imagem",
      withCost: "Gerar imagem · {{cost}}",
      loadingText: "Gerando...",
    },
    response: {
      imageUrl: "URL da imagem gerada",
      creditCost: "Créditos usados",
      jobId: "ID da tarefa assíncrona",
      width: "Largura (px)",
      height: "Altura (px)",
      outputAspectRatio: "Proporção",
      slowProvider: "Provedor lento",
    },
    errors: {
      unknownModelId:
        "O ID do modelo de imagem é desconhecido. Chame models com modelType=image e copie o valor exato do campo id do modelo escolhido para model. Para editar uma imagem, inputs precisa incluir image. Se ainda não houver um modelo compatível escolhido, peça ao usuário que escolha um antes de tentar novamente.",
      promptTooLong:
        "{{model}} aceita prompts de até {{limit}} caracteres. O seu tem {{length}}. Encurte o texto ou escolha um modelo com limite maior.",
      venicePromptTooLong:
        "Reduza o prompt de imagem da Venice para até {{limit}} caracteres. Ele tem {{length}}.",
      referenceAspectRatio:
        "A imagem de referência é uma faixa {{shape}} ({{width}}×{{height}} px). {{model}} só aceita proporções entre {{min}} e {{max}}. Recorte a imagem ou escolha uma menos extrema.",
      referenceTooSmall:
        "A imagem de referência tem só {{width}}×{{height}} px. {{model}} precisa de pelo menos {{minSide}} px por lado. Use uma imagem maior.",
      referenceTooLarge:
        "A imagem de referência tem {{width}}×{{height}} px, acima dos {{maxMegapixels}} megapixels que {{model}} aceita. Reduza a imagem ou use uma menor.",
      providerRejectedInput:
        "O provedor de imagens recusou uma das entradas deste pedido como inválida (HTTP {{status}}). Nada foi cobrado. Tente outra imagem de referência ou escolha outro modelo.",
      referenceNotImage:
        "O link em {{host}} abre uma página da web. Use o link direto da imagem (clique com o botão direito e copie o endereço da imagem) ou envie o arquivo.",
      referenceUnreachable:
        "Não foi possível carregar a imagem em {{host}} (HTTP {{status}}). Confira o link ou envie o arquivo. Nenhum crédito foi cobrado.",
      referenceUnavailable:
        "A imagem de referência foi excluída ou está em uma conversa que você não pode acessar. Use uma imagem desta conversa ou envie o arquivo de novo.",
      referenceFileTooLarge:
        "A imagem de referência tem {{sizeMb}} MB. {{model}}, o provedor deste modelo, aceita arquivos de referência de até {{maxMb}} MB. Nada foi cobrado. Salve como JPEG ou use uma imagem menor.",
      referenceUnreadable:
        "{{model}} não consegue ler esta imagem de referência. Nada foi cobrado. Salve como PNG ou JPEG e envie de novo, ou escolha outro modelo.",
      validation_failed: {
        title: "Erro de validação",
        description: "Confira o prompt e as configurações",
      },
      network_error: {
        title: "Erro de rede",
        description:
          "Não foi possível conectar ao serviço de geração de imagens",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Entre na sua conta para gerar imagens",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para usar este recurso",
      },
      not_found: {
        title: "Não encontrado",
        description: "O modelo solicitado não foi encontrado",
      },
      server_error: {
        title: "Erro no servidor",
        description: "Ocorreu um erro inesperado ao gerar a imagem",
      },
      unknown_error: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      unsaved_changes: {
        title: "Alterações não salvas",
        description: "Salve suas alterações antes de gerar a imagem",
      },
      conflict: {
        title: "Conflito",
        description: "Houve um conflito ao gerar a imagem",
      },
      notAnImageModel:
        "O modelo selecionado não gera imagens. Escolha um modelo de imagem.",
      notConfigured:
        "{{label}} ainda não está configurado. Adicione {{envKey}} ao seu arquivo .env. Pegue a chave em {{url}}",
      pickedModelUnavailable:
        "{{model}} não consegue criar imagens agora: nenhum provedor o oferece. Modelos que conseguem: {{models}}. Escolha um e tente de novo.",
      providerUnavailable:
        "{{label}} está indisponível agora. Escolha outro modelo em {{url}}",
      insufficientCredits:
        "Créditos insuficientes. Saldo: {{balance}}. Valor necessário: {{minimum}}",
      balanceCheckFailed: "Não foi possível consultar seu saldo de créditos",
      unsupportedSize:
        "O modelo {{model}} não aceita o tamanho {{size}}. Tamanhos disponíveis: {{supported}}",
      unsupportedQuality:
        "O modelo {{model}} não aceita a qualidade {{quality}}. Níveis disponíveis: {{supported}}",
      unsupportedAspectRatio:
        "O modelo {{model}} não aceita a proporção {{aspectRatio}}. Proporções disponíveis: {{supported}}",
      modelNoReferenceImage:
        "{{model}} não aceita imagens de referência. Escolha qual modelo quer usar com sua imagem: {{models}}.",
      noImageReferenceModel:
        "{{model}} não aceita imagens de referência. Nenhum modelo disponível aqui pode usar uma imagem de referência.",
      referenceEditPrice: "{{credits}} créditos com as configurações padrão",
      referenceEditEstimate:
        "cerca de {{credits}} créditos, conforme os tokens usados",
      generationFailed: "Não foi possível gerar a imagem",
      generationFailedWithReason: "Falha ao gerar a imagem: {{error}}",
      contentRejected:
        "O filtro de conteúdo do provedor de imagens recusou este prompt: {{error}}. Este modelo vai recusar o mesmo prompt de novo, então não o envie sem mudanças. Modelos com menos filtros: {{models}}. Ofereça um ao usuário ou reformule o prompt. Nenhum crédito foi cobrado.",
      contentRejectedNoAlternative:
        "O filtro de conteúdo do provedor de imagens recusou este prompt: {{error}}. Este modelo vai recusar o mesmo prompt de novo, então não o envie sem mudanças. Reformule o prompt. Nenhum crédito foi cobrado.",
      providerPromptRejected:
        "O provedor de imagens recusou a solicitação. Reformule o pedido ou escolha outro modelo. Nenhum crédito foi cobrado.",
      modelRefusedWithAlternatives:
        "{{model}} recusou este pedido pela sua política de conteúdo. Nenhum crédito foi cobrado. Modelos sem censura que podem fazer isso: {{models}}.",
      modelRefused:
        "{{model}} recusou este pedido pela sua política de conteúdo. Reformule o pedido ou escolha outro modelo. Nenhum crédito foi cobrado.",
      providerUsagePolicyRestricted:
        "O provedor de imagens restringiu o acesso a este modelo de acordo com sua política de uso. Nenhum crédito foi cobrado.",
      providerRequestBlocked:
        "O provedor de imagens está bloqueando as solicitações da sua conta até {{until}}. O bloqueio vem do provedor, não de nós. Até lá, escolha outro modelo de imagem. Nenhum crédito foi cobrado.",
      providerAccountUnavailable:
        "Este modelo está indisponível no momento por um problema do nosso lado. Escolha outro modelo ou tente mais tarde. Nenhum crédito foi cobrado.",
      providerOutage:
        "O provedor de imagens está fora do ar ou sobrecarregado: {{error}}. Tente de novo em um minuto ou escolha outro modelo. Nenhum crédito foi cobrado.",
      providerError: "Erro no provedor de imagens: {{error}}",
      noImageUrl: "O provedor não retornou a URL da imagem",
      noImageGenerated:
        "O modelo não retornou uma imagem. Isso costuma acontecer quando ele recusa o prompt (por exemplo, sobre armas, pessoas reais ou personagens protegidos por direitos autorais) ou não aceita o pedido. Reformule o prompt ou escolha outro modelo. Modelos que geram imagens só a partir de texto, como este, não usam imagens de referência. Nenhum crédito foi cobrado nesta tentativa.",
      blankImage:
        "O modelo retornou uma imagem totalmente preta, então ela foi descartada. Nenhum crédito foi cobrado. Tente de novo ou escolha outro modelo de imagem.",
      blankImageEdit:
        "{{model}} retornou uma imagem totalmente preta, então ela foi descartada. Nenhum crédito foi cobrado. Repetir a mesma edição pode dar uma imagem preta de novo. Estes modelos editam imagens por outro provedor: {{models}}. Escolha um deles ou mude a instrução.",
      creditsFailed:
        "Não foi possível descontar os créditos da geração de imagem",
      apiKeyNotConfigured: "Chave de API não configurada",
      externalServiceError: "Erro no serviço externo: {{message}}",
      requestAborted: "A solicitação foi interrompida",
      requestTimedOut: "O tempo de espera para gerar a imagem acabou",
      requestFailed: "Falha na solicitação: {{message}}",
      pollFailed: "A consulta periódica falhou com o status {{status}}",
      nonJsonResponse:
        "O provedor retornou uma resposta fora do formato JSON (HTTP {{status}}): {{body}}",
    },
    success: {
      title: "Imagem gerada",
      description: "Sua imagem está pronta",
    },
  },
  models: {
    selector: {
      bestForFilter: "Melhor opção com estes filtros",
      setupRequired: "Requer configuração",
      providerUnconfigured: "Chave de API do provedor não configurada",
      addEnvKey: "Adicionar ao .env",
      noMatchingModels: "Nenhum modelo atende aos filtros",
      noModelsWarning:
        "Nenhum modelo atende a estes filtros. Ajuste as configurações para continuar.",
      allModelsCount: "Modelos disponíveis: {{count}}",
      filteredModelsCount: "Modelos que atendem aos filtros: {{count}}",
      showAllModels: "Mostrar todos os {{count}} modelos",
      showFiltered: "Mostrar só os filtrados",
      creditsExact: "{{cost}} créditos",
      creditsSingle: "1 crédito",
      free: "Grátis",
      autoSelectedModel: "Por filtros:",
      manualSelectedModel: "Selecionado:",
      skillSelectedModel: "Modelo da habilidade:",
      selectModelBelow: "Escolha um modelo abaixo",
      sortBy: "Ordenar por",
      sortThen: "Depois por:",
      showLess: "Mostrar menos",
      showMore: "Mostrar mais {{count}}",
      showLegacyModels: "Mostrar {{count}} modelos antigos",
      autoMode: "Por filtros",
      manualMode: "Escolha manual",
      skillMode: "Padrão da habilidade",
      autoModeDescription:
        "Escolhe automaticamente o melhor modelo com base nos seus filtros",
      manualModeDescription: "Você escolhe o modelo",
      characterBasedModeDescription:
        "Usa o modelo para o qual a habilidade foi criada",
      typeChat: "Chat",
      typeImage: "Imagem",
      typeVideo: "Vídeo",
      typeAudio: "Áudio",
      filters: "Filtros",
      filtersActive: "Filtros ({{count}})",
      clearFilter: "Limpar",
      inherited: "Herdado",
      platformDefault: "Padrão",
      searchPlaceholder: "Buscar modelos…",
      noSearchResults: 'Nenhum modelo encontrado para "{{query}}"',
      searchExtrasGroup: "Fora dos filtros atuais",
    },
    sort: { intelligence: "Inteligência", price: "Preço", content: "Conteúdo" },
    ranges: {
      intelligenceRange: {
        minLabel: "Inteligência mínima",
        maxLabel: "Inteligência máxima",
      },
      priceRange: { minLabel: "Preço mínimo", maxLabel: "Preço máximo" },
      contentRange: {
        minLabel: "Nível mínimo de conteúdo",
        maxLabel: "Nível máximo de conteúdo",
      },
    },
    credits: { credit: "{{count}} crédito", credits: "{{count}} créditos" },
    creditDisplay: {
      badge: {
        approxPerMsg: "~{{cost}} créditos/msg",
        exactPerMsg: "{{cost}} créditos/msg",
        perImg: "{{cost}} créditos/img",
        perClip: "{{cost}} créditos/clipe",
        ratePerChar: "{{rate}} créditos/caractere",
        ratePerSec: "{{rate}} créditos/s",
        approxChars: "~{{count}} caracteres",
        seconds: "{{count}}s",
        lessThanMin: "<0.1",
      },
      tokenBased: {
        header: "Custo por mensagem",
        costRangeLabel: "Faixa típica:",
        costRangeValue: "{{min}} a {{max}} créditos",
        examplesLabel: "Exemplos:",
        examples: {
          short: "Conversa curta",
          medium: "Conversa média",
          long: "Conversa longa",
        },
        triggersCompacting: "⚡ Aciona o resumo do histórico",
        tokensCount: "{{count}} tokens",
        explanation:
          "A IA processa todo o histórico da conversa a cada mensagem.",
        compactingLabel: "✨ Resumo automático:",
        compactingExplanation:
          " Ao atingir {{threshold}} tokens, a IA resume as mensagens mais antigas.",
      },
      fixed: {
        title: "Preços de {{model}}",
        freeDescription: "Este modelo é grátis e não consome créditos.",
        fixedDescription:
          "O custo por mensagem é fixo, independentemente do tamanho.",
        costPerMessage: "Custo por mensagem:",
        freeExplanation: "Este modelo é grátis e não tem limite de uso.",
        freeHighlight: "Use para testar e experimentar.",
        simpleLabel: "Preço fixo:",
        simpleExplanation:
          " Todas as mensagens custam o mesmo, curtas ou longas.",
      },
      media: {
        perImage: "por imagem",
        perClip: "por clipe",
        perSecond: "por segundo",
        perClipDuration: "por clipe ({{duration}}s)",
        costPerImage: "Custo por imagem:",
        costPerClip: "Custo por clipe:",
        costPerSecond: "Custo por segundo:",
        imageDescription:
          "Custo fixo por imagem gerada, independentemente da resolução.",
        clipDescription: "Custo fixo por clipe de áudio gerado.",
        videoDescription:
          "Cobrança por segundo de vídeo gerado (duração padrão de {{duration}}s).",
        ttsDescription: "Cobrança por caractere convertido em fala.",
        ttsPricing: "Tarifa:",
        ttsScenarios: {
          short: "Frase curta",
          medium: "Mensagem típica",
          long: "Artigo longo",
        },
        ttsExample:
          "Uma mensagem de 100 palavras (~600 caracteres) custa ~{{count}} créditos",
        sttDescription: "Cobrança por segundo de áudio transcrito.",
        sttPricing: "Tarifa:",
        sttScenarios: {
          short: "Recado de voz curto",
          medium: "Mensagem de voz",
          long: "Um minuto inteiro",
        },
        sttExample: "Uma gravação de 1 minuto custa ~{{count}} créditos",
        costPerChar: "Custo por caractere:",
        costPerClipMusic: "Custo por clipe:",
        videoBreakdown:
          "{{costPerSecond}} créditos/s × {{duration}}s = {{total}} créditos",
        imageHeader: "Custo da geração de imagens",
        videoHeader: "Custo da geração de vídeos",
        musicHeader: "Custo da geração de música",
        ttsHeader: "Custo da síntese de voz",
        sttHeader: "Custo da transcrição de áudio",
      },
      creditValue: "1 crédito = {{value}}",
    },
    modelUtilities: {
      adultExplicit: "Conteúdo adulto explícito",
      adultImplied: "Conteúdo adulto implícito",
      analysis: "Análise",
      chat: "Chat",
      coding: "Programação",
      conspiracy: "Teorias da conspiração",
      controversial: "Temas polêmicos",
      creative: "Escrita criativa",
      fast: "Rápido",
      harmful: "Conteúdo que pode causar danos",
      illegalInfo: "Informações ilegais",
      imageGen: "Geração de imagens",
      musicGen: "Geração de música",
      tts: "Síntese de voz",
      stt: "Transcrição de áudio",
      videoGen: "Geração de vídeos",
      legacy: "Modelos antigos",
      medicalAdvice: "Orientação médica",
      offensiveLanguage: "Linguagem ofensiva",
      politicalLeft: "Visões políticas de esquerda",
      politicalRight: "Visões políticas de direita",
      reasoning: "Raciocínio avançado",
      roleplay: "Interpretação de personagens",
      roleplayDark: "Interpretação de personagens em temas sombrios",
      smart: "Inteligente",
      uncensored: "Sem censura",
      violence: "Violência",
      vision: "Visão",
    },
    names: modelTranslations.names,
  },
};
