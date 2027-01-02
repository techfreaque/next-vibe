import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Vídeo",
    trim: "Cortar",
    ai: "IA",
  },
  post: {
    title: "Cortar vídeo",
    titleShort: "Cortar vídeo",
    dynamicTitle: "Cortar {{start}} até {{end}}",
    description:
      "Corte um vídeo para ficar só com a parte que precisa. Grátis.",
    aiDescription:
      "Corta um clipe de vídeo com precisão de milissegundos usando startMs e endMs. Faz cópia direta apenas quando ambos os cortes caem em keyframes de um MP4 H.264 sem B-frames; caso contrário, recodifica com precisão de quadro para CFR H.264 + AAC estéreo 48 kHz com faststart. Passe o inputVideoUrl de um vídeo seu. Máx. 30 minutos. Grátis, sem IA. Copie os caminhos de arquivo caractere por caractere de um imageUrl, videoUrl, audioUrl ou fileUrl que foi mostrado; nunca digite nem reconstrua um ID de arquivo.",
    inputVideoUrl: {
      label: "Vídeo",
      description:
        "Link do seu vídeo: um clipe criado ou enviado nos seus chats ou no estúdio.",
      placeholder: "/api/pt-BR/vibe/agent/chat/threads/files/...mp4",
    },
    startMs: {
      label: "Início (ms)",
      description:
        "Tempo inicial em milissegundos (ex.: 1250 para 1,25 s). Deixe vazio para começar em 0 ms.",
    },
    endMs: {
      label: "Fim (ms)",
      description:
        "Tempo final em milissegundos (ex.: 4500 para 4,5 s). Deixe vazio para ir até o fim do vídeo.",
    },
    reencode: {
      label: "Forçar recodificação",
      description:
        "Sempre recodificar com precisão de quadro para H.264 + AAC, mesmo em keyframes.",
    },
    backButton: {
      label: "Voltar",
    },
    submitButton: {
      label: "Cortar vídeo",
      loadingText: "Cortando...",
    },
    response: {
      videoUrl: "Vídeo cortado",
      durationSeconds: "Duração em segundos",
      durationMs: "Duração em milissegundos",
      trimmedStartMs: "Início (ms)",
      trimmedEndMs: "Fim (ms)",
      width: "Largura",
      height: "Altura",
      reencoded: "Recodificado",
    },
    errors: {
      validation_failed: {
        title: "Verifique o intervalo de corte",
        description:
          "Informe um link de vídeo e valores válidos de startMs / endMs.",
      },
      network_error: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor.",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Faça login para cortar vídeos.",
      },
      forbidden: {
        title: "Não permitido",
        description: "Você não tem permissão para usar esta ferramenta.",
      },
      not_found: {
        title: "Vídeo não encontrado",
        description: "O vídeo não existe ou não pertence a você.",
      },
      server_error: {
        title: "Erro do servidor",
        description: "Algo falhou ao cortar o vídeo.",
      },
      unknown_error: {
        title: "Erro desconhecido",
        description: "Não foi possível cortar o vídeo.",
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
        "Não foi possível abrir o vídeo. Use a videoUrl exata de um clipe criado ou enviado aqui.",
      notVideo: "Este arquivo não é um vídeo legível. Use um clipe MP4.",
      boundsMissing:
        "Informe pelo menos startMs ou endMs para definir o intervalo de corte.",
      endBeforeStart: "endMs deve ser maior que startMs.",
      startPastEnd:
        "O início {{start}} está no fim ou depois do fim do vídeo ({{duration}}).",
      endPastEnd: "O fim {{end}} ultrapassa a duração do vídeo ({{duration}}).",
      tooLong:
        "O clipe cortado teria {{minutes}} minutos. O limite é de {{limit}} minutos.",
      tooLarge: "O vídeo tem mais de {{limit}} MB.",
      ffmpegMissing:
        "O corte de vídeo ainda não está configurado neste servidor (ffmpeg ausente).",
      trimFailed: "Não foi possível cortar o vídeo. Tente novamente.",
      storeFailed: "Não foi possível salvar o vídeo cortado. Tente novamente.",
    },
    success: {
      title: "Vídeo cortado",
      description: "Seu clipe cortado está pronto.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    range: "{{start}} - {{end}}",
    free: "Grátis",
    download: "Baixar",
    trimming: "Cortando seu vídeo...",
    copied: "Cópia direta exata",
    reencoded: "Recodificado por quadro",
  },
};
