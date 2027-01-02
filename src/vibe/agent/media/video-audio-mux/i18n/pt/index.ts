import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Vídeo",
    audio: "Áudio",
    ai: "IA",
  },
  post: {
    title: "Vídeo + Áudio",
    titleShort: "Vídeo + Áudio",
    description:
      "Adicione música ou uma voz a um vídeo, ou troque o som. Grátis.",
    aiDescription:
      "Combina um clipe de vídeo e uma faixa de áudio em um único MP4 (H.264 + AAC estéreo 48 kHz com faststart). Use para adicionar música ou narração em clipes mudos ou substituir/mixar o áudio original. Passe inputVideoUrl e audioUrl dos seus arquivos. Opções: audioMode (replace/mix), audioVolume (0-4), videoAudioVolume (0-4), audioFit (trim/loop). Máx. 30 minutos. Grátis, sem IA. Copie os caminhos de arquivo caractere por caractere de um imageUrl, videoUrl, audioUrl ou fileUrl que foi mostrado; nunca digite nem reconstrua um ID de arquivo.",
    inputVideoUrl: {
      label: "Vídeo",
      description:
        "Link do seu clipe de vídeo: um arquivo criado ou enviado nos seus chats ou no estúdio.",
      placeholder: "/api/pt-BR/vibe/agent/chat/threads/files/...mp4",
    },
    audioUrl: {
      label: "Áudio",
      description:
        "Link da sua faixa de áudio (música, narração ou efeito sonoro).",
      placeholder: "/api/pt-BR/vibe/agent/chat/threads/files/...mp3",
    },
    audioMode: {
      label: "Modo de áudio",
      description:
        "Substituir remove o som original do vídeo. Mixar combina o novo áudio com o som existente do vídeo.",
      options: {
        replace: "Substituir áudio do vídeo (padrão)",
        mix: "Mixar com áudio original do vídeo",
      },
    },
    audioFit: {
      label: "Ajustar áudio ao vídeo",
      description:
        "Cortar reduz áudio mais longo (ou preenche com silêncio). Repetir faz loop de áudio curto até o fim do vídeo.",
      options: {
        trim: "Cortar / preencher para a duração do vídeo (padrão)",
        loop: "Repetir áudio em loop no vídeo",
      },
    },
    audioVolume: {
      label: "Volume do áudio adicionado",
      description:
        "Multiplicador de volume para a faixa adicionada (0 a 4, padrão 1.0, ex.: 0.3 para música de fundo).",
    },
    videoAudioVolume: {
      label: "Volume do áudio original",
      description:
        "Multiplicador de volume para o áudio original do vídeo ao mixar (0 a 4, padrão 1.0).",
    },
    backButton: {
      label: "Voltar",
    },
    submitButton: {
      label: "Combinar vídeo e áudio",
      loadingText: "Combinando...",
    },
    response: {
      videoUrl: "Vídeo combinado",
      durationSeconds: "Duração em segundos",
      width: "Largura",
      height: "Altura",
      appliedAudioMode: "Modo de áudio",
      mixedExistingAudio: "Mixado com áudio original",
      reencodedVideo: "Vídeo recodificado",
    },
    errors: {
      validation_failed: {
        title: "Verifique seus arquivos",
        description:
          "Informe um link de vídeo, um link de áudio e opções válidas.",
      },
      network_error: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor.",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Faça login para combinar vídeo e áudio.",
      },
      forbidden: {
        title: "Não permitido",
        description: "Você não tem permissão para usar esta ferramenta.",
      },
      not_found: {
        title: "Arquivo não encontrado",
        description: "O vídeo ou o áudio não existe ou não pertence a você.",
      },
      server_error: {
        title: "Erro do servidor",
        description: "Algo falhou ao combinar vídeo e áudio.",
      },
      unknown_error: {
        title: "Erro desconhecido",
        description: "Não foi possível combinar vídeo e áudio.",
      },
      unsaved_changes: {
        title: "Alterações não salvas",
        description: "Salve suas alterações primeiro.",
      },
      conflict: {
        title: "Conflito",
        description: "Outra solicitação alterou isso ao mesmo tempo.",
      },
      videoUnavailable:
        "Não foi possível abrir o vídeo. Use a URL exata de um vídeo criado ou enviado aqui.",
      audioUnavailable:
        "Não foi possível abrir o áudio. Use a URL exata de um arquivo de áudio criado ou enviado aqui.",
      notVideo: "O arquivo de vídeo não é um vídeo legível. Use um clipe MP4.",
      notAudio: "O arquivo de áudio não tem uma faixa sonora legível.",
      videoTooLarge: "O vídeo tem mais de {{limit}} MB.",
      audioTooLarge: "O áudio tem mais de {{limit}} MB.",
      tooLong:
        "O vídeo tem {{minutes}} minutos. O limite é de {{limit}} minutos.",
      ffmpegMissing:
        "A combinação de vídeo ainda não está configurada neste servidor (ffmpeg ausente).",
      muxFailed: "Não foi possível combinar vídeo e áudio. Tente novamente.",
      storeFailed:
        "Não foi possível salvar o vídeo combinado. Tente novamente.",
    },
    success: {
      title: "Vídeo pronto",
      description: "Seu vídeo e áudio agora estão combinados.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    size: "{{width}} x {{height}}",
    free: "Grátis",
    download: "Baixar",
    working: "Combinando vídeo e áudio...",
    replaced: "Faixa de áudio adicionada (AAC)",
    mixed: "Mixado com áudio original (AAC)",
  },
};
