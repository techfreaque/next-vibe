import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    models: "Modelos",
  },
  endpointCategories: {
    ai: "IA",
  },
  enums: {
    modelType: {
      text: "Texto",
      image: "Imagem",
      video: "Vídeo",
      audio: "Áudio",
    },
    content: {
      mainstream: "Convencional",
      open: "Aberto",
      uncensored: "Sem censura",
    },
    intelligence: {
      quick: "Rápido",
      smart: "Inteligente",
      brilliant: "Brilhante",
    },
  },
  get: {
    title: "Catálogo de modelos",
    titleShort: "Catálogo de modelos",
    description:
      "Navegue por todos os modelos de IA. Filtre por tipo (texto/imagem/vídeo/áudio), nível de conteúdo e inteligência. Para modelos de vídeo: supportedDurations lista durações válidas em segundos, supportedAspectRatios lista proporções válidas, supportedFrameImages mostra imagens de quadro aceitas (first_frame = imagem para vídeo, last_frame = anima até uma imagem final), allowedPassthroughParameters lista opções extras aceitas pelo modelo (ex.: negative_prompt, cfg_scale), generateAudio indica se o modelo gera áudio no vídeo. Passe o id do modelo no parâmetro model ao chamar generate_video. Um modelo de IA recebe 40 modelos por página: o aviso diz quantos são, e page traz os próximos.",
    dynamicTitle: "{{count}} modelos",
    dynamicTitleNone: "Nenhum modelo encontrado",
    searchWords: {
      imageEditing: "editar edição editor retocar mudar foto imagens",
    },
    hints: {
      page: "Modelos {{from}} a {{to}} de {{count}}. Para ver os outros, use page {{next}} ou refine a busca.",
      lastPage:
        "Modelos {{from}} a {{to}} de {{count}}. Esta é a última página.",
      none: "Nenhum modelo corresponde a “{{query}}” ({{count}} verificados). Tente uma só palavra, como um nome ou fabricante, ou busque sem palavras: tipo Imagem com entrada Imagem mostra todos os modelos que editam imagens.",
      noneInFilters:
        "Nenhum modelo atende a todos esses filtros juntos. Tire um deles.",
      closest:
        "Nenhum modelo corresponde a todas as palavras de “{{query}}”. Estes são os mais próximos.",
    },

    fields: {
      query: {
        label: "Buscar",
        description:
          "Palavras do nome do modelo, do fabricante ou do que ele faz, ex.: 'gemini', 'coding', 'uncensored', 'editar imagens', 'image-to-video'. Todas as palavras são buscadas e aparecem os melhores resultados. Deixe vazio para listar só por tipo e entrada.",
        placeholder: "ex.: GPT, Gemini, programação, sem censura…",
      },
      modelType: {
        label: "Tipo",
        description:
          "Filtre por tipo de modelo: texto (chat/LLM), imagem (geração de imagens), vídeo ou áudio (TTS/STT/música). Deixe vazio para todos os tipos.",
        placeholder: "Todos os tipos",
      },
      inputType: {
        label: "Entrada",
        description:
          "Só os modelos que aceitam este tipo de entrada. Com o tipo Imagem e a entrada Imagem, aparecem os que conseguem editar uma imagem já existente.",
        placeholder: "Qualquer entrada",
      },
      contentLevel: {
        label: "Nível de conteúdo",
        description:
          "Filtre por política de conteúdo. Convencional = filtros de segurança padrão. Aberto = menos restrições. Sem censura = zero censura da plataforma.",
        placeholder: "Todos os níveis",
      },
      intelligence: {
        label: "Inteligência",
        description:
          "Nível mínimo de inteligência. Rápido = ágil e econômico. Inteligente = qualidade equilibrada. Brilhante = raciocínio profundo.",
        placeholder: "Todos os níveis",
      },
      page: {
        label: "Página",
        description:
          "Qual página de 40 modelos retornar, a partir de 1. Deixe vazio para a primeira.",
      },
    },

    response: {
      models: "Modelos",
      totalCount: "Total",
      matchedCount: "Encontrados",
      currentPage: "Página",
      totalPages: "Páginas",
      hint: "Dica",
      model: {
        id: "ID do modelo",
        name: "Nome",
        provider: "Provedor",
        type: "Tipo",
        engine: "Motor de voz",
        description: "Descrição",
        contextWindow: "Contexto",
        parameterCount: "Parâmetros",
        intelligence: "Inteligência",
        content: "Conteúdo",
        price: "Preço (créditos)",
        priceUnit: "Base do preço",
        supportsTools: "Ferramentas",
        utilities: "Recursos",
        inputs: "Entradas",
        outputs: "Saídas",
        supportedDurations: "Durações (s)",
        supportedAspectRatios: "Proporções",
        supportedResolutions: "Resoluções",
        supportedFrameImages: "Tipos de quadro",
        generateAudio: "Gera áudio",
        supportedSizes: "Tamanhos exatos",
        allowedPassthroughParameters: "Parâmetros extras",
      },
    },

    priceUnit: {
      characters:
        "por {{amount}} caracteres ({{per1k}} créditos a cada 1.000 caracteres)",
      audioSeconds: "por {{amount}} segundos de áudio",
      image: "por imagem",
      clip: "por clipe",
      clipSeconds: "por clipe de {{seconds}} segundos",
      request: "por solicitação",
      message:
        "por mensagem (~{{input}} tokens de entrada + {{output}} de saída)",
    },
    errors: {
      server: {
        title: "Erro no servidor",
        description: "Falha ao carregar a lista de modelos. Tente de novo.",
      },
      network: {
        title: "Erro de rede",
        description: "Falha na conexão de rede. Verifique sua conexão.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado.",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de filtro inválidos.",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Você precisa entrar para ver os modelos.",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para acessar este recurso.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhum modelo encontrado.",
      },
      conflict: {
        title: "Conflito",
        description: "Conflito na solicitação.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas.",
      },
    },

    success: {
      title: "Modelos carregados",
      description: "Lista de modelos de IA carregada com sucesso.",
    },

    browser: {
      subtitle:
        "Todos os modelos da plataforma com preço, janela de contexto e nível de conteúdo.",
      adminSubtitle:
        "Os modelos atuais com preço. As vozes do mesmo motor dividem um cartão; as versões antigas ficam em modelos aprovados.",
      voices: "{{count}} vozes",
      emptyTitle: "Nenhum modelo corresponde a esses filtros",
      emptyHint: "Tente outro tipo ou nível de conteúdo, ou limpe a busca.",
      clearFilters: "Limpar filtros",
      toolCalls: "Chamadas de ferramentas",
      context: "{{size}} de contexto",
      supportsTools: "✓ ferramentas",
      noModels: "Nenhum modelo corresponde aos seus filtros.",
      allLabel: "Todos",
      free: "Grátis",
      credits: "~{{cost}}cr",
      ctx: "ctx",
    },
  },
};
