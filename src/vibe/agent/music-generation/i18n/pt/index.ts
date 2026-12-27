import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    music: "Música",
    generation: "Geração",
    ai: "IA",
  },
  post: {
    title: "Gerar música",
    titleShort: "Gerar música",
    dynamicTitle: "Música: {{prompt}}",
    description:
      "Gere música com uma descrição em texto. Use a ferramenta models com modelType=audio para consultar os modelos de música. Informe o ID de um modelo ou deixe em branco para usar o padrão do usuário. Para transferir o estilo de um áudio a outro, você pode informar inputMediaUrl. Retorna audioUrl e durationSeconds. Copie os caminhos de arquivo caractere por caractere de um imageUrl, videoUrl, audioUrl ou fileUrl que foi mostrado; nunca digite nem reconstrua um ID de arquivo.",
    form: {
      title: "Geração de música",
      description: "Descreva a música que você quer gerar",
    },
    prompt: {
      label: "Descrição da música",
      description: "Descreva como você quer que a música soe",
      placeholder: "Música eletrônica animada com uma melodia que gruda...",
    },
    model: {
      label: "Modelo",
      description:
        "ID do modelo de geração de música. Deixe em branco para usar o padrão do usuário. Use a ferramenta models (modelType=audio) para consultar os modelos disponíveis.",
    },
    duration: {
      label: "Duração",
      description: "Duração do trecho de áudio gerado",
      short: "Curta (~8 s)",
      medium: "Média (~20 s)",
      long: "Longa (~30 s)",
    },
    inputMediaUrl: {
      label: "URL do áudio de referência",
      description:
        "URL do áudio para aplicar outro estilo ou criar um remix. O modelo usa esse áudio como ponto de partida. Só funciona com modelos que aceitam entrada de áudio.",
      placeholder: "https://example.com/audio.mp3",
    },
    download: "Baixar",
    separator: "·",
    backButton: {
      label: "Voltar",
    },
    submitButton: {
      text: "Gerar música",
      label: "Gerar música",
      loadingText: "Gerando...",
    },
    response: {
      audioUrl: "URL do áudio gerado",
      creditCost: "Créditos usados",
      durationSeconds: "Duração em segundos",
      jobId: "ID da tarefa assíncrona",
    },
    errors: {
      promptTooLong:
        "{{model}} aceita prompts de até {{limit}} caracteres. O seu tem {{length}}. Encurte o texto ou escolha um modelo com limite maior.",
      modelNoReferenceAudio:
        "{{model}} não aceita gravação de referência. Remova a gravação ou escolha um modelo que use uma: {{models}}.",
      referenceUnavailable:
        "O áudio de referência está indisponível. Ele foi excluído ou pertence a um chat ao qual você não tem acesso. Use um áudio deste chat ou envie o arquivo de novo.",
      validation_failed: {
        title: "Erro de validação",
        description: "Confira a descrição e as configurações",
      },
      network_error: {
        title: "Erro de rede",
        description:
          "Não foi possível conectar ao serviço de geração de música",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre para gerar música",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você precisa de permissão para usar esta função",
      },
      not_found: {
        title: "Não encontrado",
        description: "O modelo solicitado não foi encontrado",
      },
      server_error: {
        title: "Erro no servidor",
        description: "Ocorreu um erro inesperado ao gerar a música",
      },
      unknown_error: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      unsaved_changes: {
        title: "Alterações não salvas",
        description: "Salve suas alterações antes de gerar a música",
      },
      conflict: {
        title: "Conflito",
        description: "Houve um conflito ao gerar a música",
      },
      pickedModelUnavailable:
        "{{model}} não consegue criar música agora: nenhum provedor o oferece. Modelos que conseguem: {{models}}. Escolha um e tente de novo.",
      noModelConfigured:
        "Nenhum modelo de música configurado. Escolha um nas configurações dos seus favoritos.",
      notAnAudioModel:
        "O modelo selecionado não gera música. Escolha um modelo de música.",
      notConfigured:
        "{{label}} ainda não foi configurado. Adicione {{envKey}} ao arquivo .env. Obtenha a chave em {{url}}",
      providerUnsupported: "{{label}} ainda não é compatível",
      insufficientCredits:
        "Créditos insuficientes. Saldo: {{balance}}. Mínimo necessário: {{minimum}}",
      balanceCheckFailed: "Não foi possível consultar seu saldo de créditos",
      unsupportedDuration:
        "O modelo {{model}} não aceita a duração {{duration}}. Durações disponíveis: {{supported}}",
      generationFailed: "Não foi possível gerar a música",
      providerError:
        "Não foi possível gerar a música ({{error}}). Nenhum crédito foi cobrado.",
      contentRejected:
        "O filtro de conteúdo do provedor de música recusou este prompt: {{error}}. Este modelo vai recusar o mesmo prompt de novo, então não o envie sem mudanças. Modelos com menos filtros: {{models}}. Ofereça um ao usuário ou reformule o prompt. Nenhum crédito foi cobrado.",
      contentRejectedNoAlternative:
        "O filtro de conteúdo do provedor de música recusou este prompt: {{error}}. Este modelo vai recusar o mesmo prompt de novo, então não o envie sem mudanças. Reformule o prompt. Nenhum crédito foi cobrado.",
      providerAccountUnavailable:
        "Este modelo está indisponível no momento por um problema do nosso lado. Escolha outro modelo ou tente mais tarde. Nenhum crédito foi cobrado.",
      providerOutage:
        "Um erro de serviço interrompeu a geração de música ({{error}}). Nenhum crédito foi cobrado.",
      moderationFlag: "O provedor sinalizou o conteúdo.",
      noAudioUrl: "O provedor não retornou uma URL de áudio",
      creditsFailed:
        "Não foi possível descontar os créditos da geração de música",
      apiKeyNotConfigured: "Chave de API não configurada",
      externalServiceError: "Erro no serviço externo: {{message}}",
      requestAborted: "A solicitação foi interrompida",
      requestTimedOut: "O tempo de espera para gerar a música se esgotou",
      requestFailed: "A solicitação falhou: {{message}}",
      pollFailed: "A consulta de acompanhamento falhou com o status {{status}}",
    },
    success: {
      title: "Música gerada",
      description: "Sua música está pronta",
    },
  },
  models: {
    names: {
      MUSICGEN_STEREO: "MusicGen Stereo",
      MUSIC_GEN: "ModelsLab Music Gen",
      ELEVENLABS_MUSIC: "ElevenLabs Music",
      CASSETTE_MUSIC: "CassetteAI Music",
      SONAUTO_SONG: "Sonauto Song",
      LYRIA_3: "Lyria 3",
      LYRIA_3_PRO_PREVIEW: "Lyria 3 Pro Preview",
      LYRIA_3_CLIP_PREVIEW: "Lyria 3 Clip Preview",
    },
  },
};
