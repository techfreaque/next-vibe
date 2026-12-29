/**
 * Dicionário de transcrição de áudio
 */

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agente",

  hotkey: {
    post: {
      title: "Atalho de transcrição de áudio",
      titleShort: "Atalho de transcrição",
      description: "Grave e transcreva áudio com inserção automática do texto",
      form: {
        title: "Configuração do atalho",
        description: "Configure o atalho para transcrever áudio",
      },
      action: {
        label: "Ação",
        description: "Ação a executar (start/stop/toggle)",
      },
      provider: {
        label: "Provedor",
        description: "Provedor de IA para transcrição",
      },
      language: {
        label: "Idioma",
        description: "Idioma do áudio",
      },
      insertPrefix: {
        label: "Adicionar prefixo",
        description: "Texto a inserir antes da transcrição",
        placeholder: "Ex.: '> '",
      },
      insertSuffix: {
        label: "Adicionar sufixo",
        description: "Texto a inserir depois da transcrição",
        placeholder: "Ex.: ' '",
      },
      response: {
        title: "Resultado",
        description: "Resultado da gravação e da transcrição",
        success: "Sucesso",
        status: "Status",
        message: "Mensagem",
        text: "Texto transcrito",
        recordingDuration: "Duração da gravação (ms)",
      },
      errors: {
        unauthorized: {
          title: "Acesso não autorizado",
          description: "Entre na sua conta para usar este recurso",
        },
        validation: {
          title: "Erro de validação",
          description: "Parâmetros da solicitação inválidos",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível processar a gravação",
        },
        conflict: {
          title: "Conflito",
          description: "Já há uma gravação em andamento",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para usar este recurso",
        },
        network: {
          title: "Erro de rede",
          description: "Não foi possível conectar ao serviço de transcrição",
        },
        notFound: {
          title: "Não encontrado",
          description: "Sessão não encontrada",
        },
        unsaved: {
          title: "Alterações não salvas",
          description: "Gravação em andamento",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        dependenciesMissing:
          "Dependências necessárias indisponíveis: {{missing}}. {{recommendations}}",
        invalidAction: "Ação inválida ({{action}})",
        noActionProvided: "Nenhuma ação informada",
        actionFailed: "Não foi possível executar a ação ({{error}})",
        alreadyRecording: "Já há uma gravação em andamento",
        notRecording: "Nenhuma gravação em andamento",
      },
      success: {
        title: "Sucesso",
        description: "Operação concluída",
      },
    },
    tags: {
      ai: "IA",
      transcription: "Transcrição",
      speech: "Fala",
      hotkey: "Atalho",
      cli: "CLI",
    },
    platforms: {
      macos: "macOS",
      linuxWayland: "Linux (Wayland)",
      linuxX11: "Linux (X11)",
      windows: "Windows",
    },
    status: {
      idle: "Inativo",
      recording: "Gravando",
      processing: "Em processamento",
      completed: "Concluído",
      error: "Erro",
    },
    actions: {
      start: "Iniciar gravação",
      stop: "Parar gravação",
      toggle: "Iniciar ou parar gravação",
      status: "Consultar status",
    },
    recorderBackends: {
      ffmpegAvfoundation: "FFmpeg (AVFoundation)",
      ffmpegPulse: "FFmpeg (PulseAudio)",
      ffmpegAlsa: "FFmpeg (ALSA)",
      ffmpegDshow: "FFmpeg (DirectShow)",
      wfRecorder: "wf-recorder",
      arecord: "arecord",
    },
    typerBackends: {
      applescript: "AppleScript",
      wtype: "wtype",
      xdotool: "xdotool",
      wlClipboard: "wl-clipboard",
      xclip: "xclip",
      powershell: "PowerShell",
    },
  },
  post: {
    download: "Baixar",
    title: "Transcrever áudio",
    titleShort: "Transcrever áudio",
    dynamicTitle: "Transcrição: {{text}}",
    description:
      "Converta áudio em texto. Envie um arquivo MP3, WAV ou WebM de até 25 MB. O custo é por segundo de áudio, conforme a tarifa do modelo escolhido na ferramenta de modelos. O resultado inclui o texto transcrito, o provedor usado e o grau de confiança.",
    form: {
      title: "Transcrição de áudio",
      description: "Envie um arquivo de áudio para transcrever",
    },
    fileUpload: {
      title: "Envio de áudio",
      description: "Envie o áudio que você quer transcrever",
    },
    audio: {
      label: "Arquivo de áudio",
      description: "Áudio a transcrever (MP3, WAV, WebM etc.)",
      validation: {
        maxSize: "O arquivo precisa ter menos de 25 MB",
        audioOnly: "Envie um arquivo de áudio ou vídeo",
      },
    },
    model: {
      label: "Modelo",
      description: "Modelo de transcrição",
    },
    provider: {
      label: "Provedor",
      description: "Provedor de IA para transcrição",
    },
    language: {
      label: "Idioma da transcrição",
      description:
        "Idioma da gravação. Escolha a variante regional se souber qual é.",
      defaultOption: "Usar o idioma da interface",
      autoOption: "Detectar automaticamente",
    },
    response: {
      title: "Resultado da transcrição",
      description: "Texto transcrito a partir do seu áudio",
      success: "Sucesso",
      text: "Texto transcrito",
      provider: "Provedor usado",
      confidence: "Grau de confiança",
      modelUsed: "Modelo usado",
      creditCost: "Créditos usados",
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre na sua conta para usar este recurso",
      },
      validation: {
        title: "Erro de validação",
        description: "O arquivo de áudio ou os parâmetros são inválidos",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível processar a transcrição",
      },
      apiKeyMissing: "A chave de API da Eden AI ainda precisa de configuração",
      transcriptionFailed: "A transcrição falhou ({{error}})",
      noSttProvider: "Nenhum provedor de transcrição disponível",
      unsupportedProvider:
        "Provedor de transcrição incompatível ({{provider}})",
      providerUnavailable:
        "A transcrição está indisponível no momento. Tente novamente em instantes.",
      unsupportedLanguage:
        "Nenhum dos modelos de transcrição configurados aceita este idioma.",
      modelLanguageMismatch:
        "{{model}} não transcreve {{language}}. Estes modelos transcrevem: {{models}}.",
      modelLanguageNoAlternative:
        "{{model}} não transcreve {{language}} e nenhum modelo disponível aqui transcreve.",
      pickedModelUnavailable:
        "{{model}} não consegue transcrever agora: nenhum provedor o oferece. Modelos que conseguem: {{models}}. Escolha um e tente de novo.",
      noSttProviderConfigured:
        "Configure um provedor de transcrição. Adicione OPENAI_API_KEY, EDEN_AI_API_KEY ou DEEPGRAM_API_KEY, ou conecte um provedor de inferência do sistema.",
      notConfigured:
        "{{label}} não está configurado. Adicione {{envKey}} ao seu arquivo .env. Obtenha sua chave em {{url}}",
      audioTooShort:
        "A gravação ficou muito curta. Segure o botão por mais tempo e fale com clareza.",
      audioRejected: "Não conseguimos processar esta gravação. Diga de novo.",
      audioEcho:
        "O microfone captou a nossa própria resposta. Diga de novo o que queria dizer.",
      noAudioFile: "Nenhum arquivo de áudio enviado",
      internalError: "Erro interno do servidor",
      noPublicId: "Nenhum ID público recebido",
      pollFailed: "Não foi possível consultar os resultados da transcrição",
      failed: "A transcrição falhou",
      timeout: "O tempo de espera pela transcrição terminou",
      creditsFailed: "Não foi possível debitar os créditos ({{error}})",
      providerError:
        "O serviço de transcrição falhou. Tente novamente. Se o problema persistir, fale com o suporte.",
      balanceCheckFailed:
        "Não foi possível consultar seu saldo de créditos. Tente novamente.",
      insufficientCredits:
        "Com essa tarifa, seu saldo cobre {{minutes}} min de áudio. Encurte a gravação ou compre créditos para continuar.",
      durationUnavailable:
        "Não foi possível determinar a duração do áudio. Tente outra gravação ou exporte o arquivo em MP3 ou WAV.",
    },
    success: {
      title: "Sucesso",
      description: "Áudio transcrito",
      transcriptionComplete: "Transcrição concluída",
      transcribing: "Transcrevendo…",
    },
  },
  providers: {
    openai: "OpenAI Whisper",
    assemblyai: "AssemblyAI",
    deepgram: "Deepgram",
    google: "Google Speech-to-Text",
    amazon: "Amazon Transcribe",
    microsoft: "Microsoft Azure",
    ibm: "IBM Watson",
    rev: "Rev.ai",
  },
  languages: {
    en: "Inglês",
    de: "Alemão",
    pl: "Polonês",
    es: "Espanhol",
    sk: "Eslovaco",
    hi: "Hindi",
    pt: "Português",
    id: "Indonésio",
    fr: "Francês",
    it: "Italiano",
  },
  models: {
    descriptions: {
      qwen3Asr:
        "Transcreva fala em 30 idiomas e 22 dialetos chineses com o Qwen3 ASR.",
      parakeetV3:
        "Transcreva em 25 idiomas europeus com detecção automática do idioma e pontuação.",
      cohereTranscribe2Nano:
        "O modelo de voz compacto da Cohere transcreve gravações em 14 idiomas.",
      cohereTranscribe2:
        "O modelo de voz maior da Cohere transcreve gravações em 14 idiomas.",
      geminiTranscribe1:
        "Transcreva gravações de voz em até 93 idiomas com o Google Gemini.",
      nemotron35Transcribe:
        "Transcreva até uma hora de áudio em 40 idiomas com o NVIDIA Nemotron.",
      openaiWhisper:
        "O OpenAI Whisper oferece reconhecimento de fala de ponta em 99 idiomas.",
      deepgramNova3:
        "Transcrição da Deepgram via Eden AI, com reconhecimento de variantes regionais do português.",
      deepgramNova2:
        "O Deepgram Nova-2 transcreve áudio com rapidez e precisão, mesmo com ruído.",
      whisperLargeV3:
        "Whisper Large V3 é um modelo de reconhecimento de fala da OpenAI com pesos abertos. Ele reconhece 99 idiomas.",
      voxtralSmall:
        "Transcreva gravações de voz com o Voxtral Small da Mistral.",
      voxtralMini:
        "O Voxtral Mini Transcribe da Mistral transcreve até 10 minutos, separa as falas por pessoa e indica o tempo de cada trecho.",
      nemotronAsr:
        "O Nemotron ASR da NVIDIA é um modelo aberto de reconhecimento de fala, com 40 variantes de idioma e baixa latência.",
      gpt4oMiniTranscribe:
        "O GPT-4o Mini Transcribe erra menos palavras que o Whisper e identifica melhor o idioma.",
    },
  },
};

export default translations;
