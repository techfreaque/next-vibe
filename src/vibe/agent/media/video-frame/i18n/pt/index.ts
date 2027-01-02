import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Vídeo",
    frame: "Quadro",
    image: "Imagem",
  },
  post: {
    title: "Salvar um quadro do vídeo",
    titleShort: "Quadro do vídeo",
    dynamicTitleAt: "Quadro em {{timestamp}}",
    dynamicTitleFirst: "Primeiro quadro",
    description:
      "Salve um quadro de um vídeo como imagem, por exemplo para começar o próximo clipe. Grátis.",
    aiDescription:
      "Salva um quadro de um vídeo como imagem: o último (padrão), o primeiro ou o de um instante específico. O último quadro vira o quadro inicial do próximo clipe de generate_video, para encadear clipes numa cena mais longa. Passe videoUrl: a videoUrl exata de um clipe criado aqui ou enviado por este usuário (ou um link https público; arquivos de outras pessoas são recusados). Opcional: position (last, first, timestamp), timestamp (segundos ou m:ss, ex. 14.9 ou 0:14.9) e format (webp padrão, jpeg, png sem perdas). Grátis, sem IA. Retorna imageUrl (usável como frameReferences [{url, role: first}] em generate_video), timestampSeconds, videoDurationSeconds, width e height. Copie os caminhos de arquivo caractere por caractere de um imageUrl, videoUrl, audioUrl ou fileUrl que foi mostrado; nunca digite nem reconstrua um ID de arquivo.",
    videoUrl: {
      label: "Vídeo",
      description:
        "Link do seu vídeo: um clipe criado ou enviado nos seus chats ou no estúdio.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp4",
    },
    position: {
      label: "Quadro",
      description:
        "O último quadro abre o próximo clipe. O primeiro mostra o início. Instante pega o quadro no tempo que você informar.",
      options: {
        last: "Último quadro",
        first: "Primeiro quadro",
        timestamp: "Em um instante",
      },
    },
    timestamp: {
      label: "Instante",
      description: "Segundos ou minutos:segundos, ex. 14,9 ou 0:14,9.",
      placeholder: "0:14.9",
    },
    format: {
      label: "Formato da imagem",
      description:
        "WebP é leve. PNG preserva cada pixel. JPEG abre em qualquer lugar.",
      options: {
        webp: "WebP (menor)",
        png: "PNG (sem perdas)",
        jpeg: "JPEG",
      },
    },
    backButton: {
      label: "Voltar",
    },
    submitButton: {
      label: "Salvar quadro",
      loadingText: "Salvando quadro...",
    },
    response: {
      imageUrl: "Imagem do quadro",
      timestampSeconds: "Capturado em (segundos)",
      videoDurationSeconds: "Duração do vídeo (segundos)",
      width: "Largura",
      height: "Altura",
    },
    errors: {
      validation_failed: {
        title: "Confira os dados",
        description: "Informe um link de vídeo e um instante válido.",
      },
      network_error: {
        title: "Erro de rede",
        description: "Não foi possível falar com o servidor.",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre para salvar quadros de vídeo.",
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
        description: "Algo deu errado ao salvar o quadro.",
      },
      unknown_error: {
        title: "Erro desconhecido",
        description: "Não foi possível salvar o quadro.",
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
      notVideo:
        "Este arquivo não é um vídeo que esta ferramenta consiga ler. Use um clipe MP4.",
      badTimestamp:
        "{{timestamp}} não é um instante válido. Use segundos ou minutos:segundos, ex. 14,9 ou 0:14,9.",
      timestampMissing:
        "Informe um instante, ex. 0:14,9, ou escolha o primeiro ou o último quadro.",
      pastEnd:
        "{{timestamp}} fica depois do fim do vídeo. O vídeo tem {{duration}}.",
      tooLarge: "O vídeo passa de {{limit}} MB.",
      ffmpegMissing:
        "A exportação de quadros ainda não está configurada neste servidor (falta o ffmpeg).",
      extractFailed:
        "Não foi possível ler o quadro deste vídeo. Tente de novo.",
      storeFailed: "Não foi possível salvar o quadro. Tente de novo.",
    },
    success: {
      title: "Quadro salvo",
      description: "O quadro está salvo como imagem.",
    },
  },
  widget: {
    saveFrame: "Salvar quadro",
    saveFrameHint:
      "Salve o último quadro, o primeiro ou o de um instante como imagem",
    takenAt: "Em {{timestamp}} de {{duration}}",
    size: "{{width}} x {{height}}",
    free: "Grátis",
    download: "Baixar",
    extracting: "Lendo o quadro...",
    useAsStart: "Começar um novo clipe com ele",
  },
};
