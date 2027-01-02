import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Vídeo",
    audio: "Áudio",
    ai: "IA",
  },
  post: {
    title: "Extrair áudio de um vídeo",
    titleShort: "Extrair áudio",
    dynamicTitle: "Extrair áudio em {{format}}",
    description: "Salve o som de um vídeo como arquivo de áudio. Grátis.",
    aiDescription:
      "Salva a trilha de som de um vídeo como arquivo de áudio. Uma trilha AAC (.m4a) ou MP3 (.mp3) é copiada como está, sem perda de qualidade; qualquer outro codec é recodificado para AAC .m4a a 192 kbps. Defina format como mp3 se o arquivo for para o concat_audio (ele junta só MP3), ou m4a para sempre receber AAC. Passe inputVideoUrl: a URL exata de um vídeo criado ou enviado aqui (ou um link https público; arquivos de outras pessoas são recusados). Se o vídeo não tiver trilha de som, a ferramenta avisa com clareza. Até 2 horas de áudio e 500 MB de vídeo. Grátis, sem IA. Retorna audioUrl, durationSeconds, codec, sourceCodec e reencoded. Copie os caminhos de arquivo caractere por caractere de um imageUrl, videoUrl, audioUrl ou fileUrl que foi mostrado; nunca digite nem reconstrua um ID de arquivo.",
    inputVideoUrl: {
      label: "Vídeo",
      description:
        "Link do seu vídeo: um clipe que você criou ou enviou nos seus chats ou no estúdio.",
      placeholder: "/api/pt-BR/vibe/agent/chat/threads/files/...mp4",
    },
    format: {
      label: "Formato de áudio",
      description:
        "Manter a trilha original ou sempre gravar MP3 ou M4A (AAC).",
      options: {
        auto: "Manter original (AAC ou MP3)",
        mp3: "MP3",
        m4a: "M4A (AAC)",
      },
    },
    backButton: {
      label: "Voltar",
    },
    submitButton: {
      label: "Extrair áudio",
      loadingText: "Extraindo...",
    },
    response: {
      audioUrl: "Arquivo de áudio",
      durationSeconds: "Duração em segundos",
      codec: "Codec",
      sourceCodec: "Codec de origem",
      reencoded: "Recodificado",
    },
    errors: {
      validation_failed: {
        title: "Confira o link do vídeo",
        description:
          "Informe o link de um vídeo que você criou ou enviou aqui.",
      },
      network_error: {
        title: "Erro de rede",
        description: "Não foi possível falar com o servidor.",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre na sua conta para extrair áudio.",
      },
      forbidden: {
        title: "Não permitido",
        description: "Você não tem permissão para usar esta ferramenta.",
      },
      not_found: {
        title: "Vídeo não encontrado",
        description: "O vídeo não existe ou não é seu.",
      },
      server_error: {
        title: "Erro no servidor",
        description: "Algo deu errado ao extrair o áudio.",
      },
      unknown_error: {
        title: "Erro desconhecido",
        description: "Não foi possível extrair o áudio.",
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
        "Não foi possível abrir o vídeo. Use a videoUrl exata de um clipe que você criou ou enviou aqui.",
      notVideo:
        "Este arquivo não é um vídeo que a ferramenta consiga ler. Use um MP4 ou outro clipe de vídeo.",
      noAudioTrack:
        "Este vídeo não tem trilha de som, então não há áudio para extrair.",
      tooLong:
        "A trilha de som tem {{minutes}} minutos. O limite é {{limit}} minutos.",
      tooLarge: "O vídeo tem mais de {{limit}} MB.",
      ffmpegMissing:
        "A extração de áudio ainda não está configurada neste servidor (falta o ffmpeg).",
      extractFailed: "Não foi possível extrair o áudio. Tente de novo.",
      storeFailed: "Não foi possível salvar o arquivo de áudio. Tente de novo.",
    },
    success: {
      title: "Áudio extraído",
      description: "Seu arquivo de áudio está pronto.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    free: "Grátis",
    download: "Baixar",
    extracting: "Extraindo a trilha de som...",
    copied: "Trilha original, sem perda",
    reencoded: "Recodificado de {{codec}}",
  },
};
