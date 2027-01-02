import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Vídeo",
    audio: "Áudio",
    ai: "IA",
  },
  post: {
    title: "Imagem + áudio em vídeo",
    titleShort: "Imagem + áudio",
    description:
      "Transforme uma imagem e uma gravação em vídeo, para uma música, um podcast ou um audiolivro. Grátis.",
    aiDescription:
      "Transforma uma imagem e um arquivo de áudio em um vídeo MP4: a imagem fica na tela durante todo o áudio. Sem modelo de vídeo, sem custo: os arquivos são apenas combinados. Ótimo para capítulos de audiolivro, podcasts ou músicas com capa. Passe imageUrl e audioUrl: as URLs exatas de uma imagem e de um arquivo de áudio criados aqui ou enviados por este usuário (ou um link https público; arquivos de outras pessoas são recusados). Por padrão usa o perfil compacto para imagem estática (10 fps constantes, quadros-chave fechados a cada 5 s, AAC estéreo 48 kHz a 128 kbps, faststart), gerando arquivos leves que rodam sem travar no celular. Os campos opcionais quality (compact, balanced, high), crf (0-51) e fps (5-60) ajustam o equilíbrio entre tamanho e nitidez. No máximo 2 horas; imagens grandes são reduzidas para 1920 px. Grátis. Retorna videoUrl, durationSeconds, width e height. Copie os caminhos de arquivo caractere por caractere de um imageUrl, videoUrl, audioUrl ou fileUrl que foi mostrado; nunca digite nem reconstrua um ID de arquivo.",
    imageUrl: {
      label: "Imagem",
      description:
        "Link da imagem que vai aparecer. Só as suas imagens: criadas ou enviadas nos seus chats ou no estúdio. Um link https público também serve.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    audioUrl: {
      label: "Áudio",
      description:
        "Link da trilha sonora. O vídeo dura exatamente o mesmo que este áudio. Um link https público também serve.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
    },
    quality: {
      label: "Perfil de qualidade",
      description:
        "Opcional. compact (padrão) gera arquivos menores para imagem fixa (10 fps, áudio 128k). balanced usa 12 fps e áudio 160k. high usa 25 fps e áudio 192k.",
      options: {
        compact: "Compacto (arquivo menor, padrão)",
        balanced: "Equilibrado (imagem mais nítida, áudio 160k)",
        high: "Alto (25 fps, áudio 192k)",
      },
    },
    crf: {
      label: "Qualidade do vídeo (CRF)",
      description:
        "Valor opcional de 0 (sem perda) a 51 (arquivo menor). Segue o perfil por padrão (30 em compact, 26 em balanced, 22 em high).",
    },
    fps: {
      label: "Quadros por segundo (FPS)",
      description:
        "Taxa constante opcional de 5 a 60. Segue o perfil por padrão (10 em compact, 12 em balanced, 25 em high).",
    },
    backButton: {
      label: "Voltar",
    },
    submitButton: {
      label: "Criar vídeo",
      loadingText: "Criando vídeo...",
    },
    response: {
      videoUrl: "Vídeo",
      durationSeconds: "Duração em segundos",
      width: "Largura",
      height: "Altura",
    },
    errors: {
      validation_failed: {
        title: "Confira os arquivos",
        description: "Informe um link de imagem e um link de áudio.",
      },
      network_error: {
        title: "Erro de rede",
        description: "Não foi possível acessar o servidor.",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre para criar um vídeo.",
      },
      forbidden: {
        title: "Não permitido",
        description: "Você não tem permissão para usar esta ferramenta.",
      },
      not_found: {
        title: "Arquivo não encontrado",
        description: "A imagem ou o áudio não existe ou não é seu.",
      },
      server_error: {
        title: "Erro no servidor",
        description: "Algo deu errado ao criar o vídeo.",
      },
      unknown_error: {
        title: "Erro desconhecido",
        description: "Não foi possível criar o vídeo.",
      },
      unsaved_changes: {
        title: "Alterações não salvas",
        description: "Salve suas alterações primeiro.",
      },
      conflict: {
        title: "Conflito",
        description: "Outra solicitação alterou isto ao mesmo tempo.",
      },
      imageUnavailable:
        "Não foi possível abrir a imagem. Use a URL exata de uma imagem que você criou ou enviou aqui.",
      audioUnavailable:
        "Não foi possível abrir o áudio. Use a URL exata de um arquivo de áudio que você criou ou enviou aqui.",
      notImage:
        "O arquivo de imagem não é uma imagem estática. Use PNG, JPEG ou WebP.",
      notAudio:
        "O arquivo de áudio não tem uma trilha que esta ferramenta consiga ler.",
      imageTooLarge: "A imagem tem mais de {{limit}} MB.",
      audioTooLarge: "O áudio tem mais de {{limit}} MB.",
      tooLong:
        "O áudio tem {{minutes}} minutos. O limite é de {{limit}} minutos.",
      ffmpegMissing:
        "A criação de vídeos ainda não está configurada neste servidor (falta o ffmpeg).",
      muxFailed: "Não foi possível criar o vídeo. Tente de novo.",
      storeFailed: "Não foi possível salvar o vídeo. Tente de novo.",
    },
    success: {
      title: "Vídeo pronto",
      description: "Sua imagem e seu áudio agora são um vídeo.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    size: "{{width}} x {{height}}",
    free: "Grátis",
    download: "Baixar",
    working: "Criando seu vídeo...",
  },
};
