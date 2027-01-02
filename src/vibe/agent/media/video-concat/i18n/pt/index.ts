import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Vídeo",
    concat: "Juntar",
    ai: "IA",
  },
  post: {
    title: "Juntar clipes de vídeo",
    titleShort: "Juntar vídeos",
    dynamicTitle: "Juntar {{count}} clipes",
    description:
      "Junte seus clipes em um só vídeo, com transições se quiser. Grátis.",
    aiDescription:
      "Junta de 1 a 20 clipes de vídeo em um único arquivo MP4 na ordem informada, ou recodifica um único clipe para reduzir o tamanho. Passe videoUrls: os valores videoUrl exatos de clipes criados aqui ou enviados por este usuário (ou um link https público; arquivos de outras pessoas são recusados). Clipes MP4 compatíveis são juntados sem perda de qualidade; clipes diferentes, transições ou pedidos de recodificação saem em H.264 CFR + AAC estéreo 48 kHz com faststart. Os campos opcionais transition (none padrão, crossfade, fadeToBlack) e transitionDuration (0,1 a 5 segundos, padrão 0,5) adicionam transições suaves de vídeo e áudio entre os clipes e acionam a recodificação. Os campos opcionais quality (compact para imagem fixa ou arquivos menores, balanced padrão, high), crf (0-51) e fps (5-60) acionam a recodificação. No máximo 30 minutos no total. Grátis. Retorna videoUrl, durationSeconds, clipCount e reencoded. Copie os caminhos de arquivo caractere por caractere de um imageUrl, videoUrl, audioUrl ou fileUrl que foi mostrado; nunca digite nem reconstrua um ID de arquivo.",
    videoUrls: {
      label: "Clipes na ordem de reprodução",
      description:
        "Um link de vídeo por linha, o primeiro clipe no topo. Seus clipes dos chats ou do estúdio, ou links https públicos.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp4",
    },
    reencode: {
      label: "Recodificar o vídeo",
      description:
        "Refaz as marcações de tempo e gera um MP4 em H.264. Um clipe único sempre é recodificado.",
    },
    quality: {
      label: "Perfil de qualidade",
      description:
        "Opcional. compact reduz o tamanho de vídeos com imagem estática ou narração (10 fps, ajuste para imagem fixa, áudio 128k). balanced (padrão) serve para clipes gerais (áudio 128k). high preserva o máximo de detalhes (áudio 192k). Escolher um perfil recodifica o vídeo.",
      options: {
        compact: "Compacto (arquivo menor, imagem fixa)",
        balanced: "Equilibrado (vídeo geral, padrão)",
        high: "Alto (máximo de detalhes, áudio 192k)",
      },
    },
    crf: {
      label: "Qualidade do vídeo (CRF)",
      description:
        "Valor opcional de 0 (sem perda) a 51 (arquivo menor). Segue o perfil por padrão (30 em compact, 23 em balanced, 18 em high). Definir o valor recodifica o vídeo.",
    },
    fps: {
      label: "Quadros por segundo (FPS)",
      description:
        "Taxa constante opcional de 5 a 60. Usa por padrão a taxa do primeiro clipe (ou 10 fps em compact). Definir o valor recodifica o vídeo.",
    },
    transition: {
      label: "Transição entre clipes",
      description:
        "Opcional. none (padrão) faz corte seco entre os clipes. crossfade dissolve um clipe no seguinte. fadeToBlack escurece até o preto e volta a abrir. Qualquer transição recodifica o vídeo.",
      options: {
        none: "Nenhuma (corte seco, padrão)",
        crossfade: "Fusão (Crossfade)",
        fadeToBlack: "Escurecer para preto (Fade to black)",
      },
    },
    transitionDuration: {
      label: "Duração da transição (segundos)",
      description:
        "Duração opcional de cada transição de 0,1 a 5 segundos (padrão 0,5). Encurtada automaticamente em clipes muito curtos para evitar sobreposição.",
    },
    backButton: {
      label: "Voltar",
    },
    submitButton: {
      label: "Juntar clipes",
      loadingText: "Juntando...",
    },
    response: {
      videoUrl: "Arquivo final",
      durationSeconds: "Duração em segundos",
      clipCount: "Clipes juntados",
      reencoded: "Recodificado",
    },
    errors: {
      validation_failed: {
        title: "Confira os clipes",
        description: "Informe de 1 a 20 links de clipes.",
      },
      network_error: {
        title: "Erro de rede",
        description: "Não foi possível acessar o servidor.",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre para juntar clipes de vídeo.",
      },
      forbidden: {
        title: "Não permitido",
        description: "Você não tem permissão para usar esta ferramenta.",
      },
      not_found: {
        title: "Clipe não encontrado",
        description: "Um dos clipes não existe ou não é seu.",
      },
      server_error: {
        title: "Erro no servidor",
        description: "Algo deu errado ao juntar os clipes.",
      },
      unknown_error: {
        title: "Erro desconhecido",
        description: "Não foi possível juntar os clipes.",
      },
      unsaved_changes: {
        title: "Alterações não salvas",
        description: "Salve suas alterações primeiro.",
      },
      conflict: {
        title: "Conflito",
        description: "Outra solicitação alterou isto ao mesmo tempo.",
      },
      clipUnavailable:
        "Não foi possível abrir o clipe {{position}}. Use a videoUrl exata de um clipe que você criou ou enviou aqui.",
      notVideo:
        "O clipe {{position}} não é um arquivo de vídeo que esta ferramenta consegue ler. Use clipes MP4.",
      stillImage:
        "O clipe {{position}} é uma imagem parada, não um vídeo. Transforme cada imagem em um clipe com image_audio_to_video e depois junte os clipes.",
      tooLong:
        "O vídeo final teria {{minutes}} minutos. O limite é de {{limit}} minutos.",
      tooLarge:
        "Os clipes somam mais de {{limit}} MB. Junte menos clipes de uma vez.",
      ffmpegMissing:
        "A junção de vídeos ainda não está configurada neste servidor (falta o ffmpeg).",
      joinFailed:
        "Não foi possível juntar os clipes. Tente de novo ou junte menos clipes.",
      storeFailed: "Não foi possível salvar o vídeo final. Tente de novo.",
    },
    success: {
      title: "Vídeo pronto",
      description: "Seus clipes agora são um só vídeo.",
    },
  },
  widget: {
    clips: "{{count}} clipes",
    duration: "{{minutes}}:{{seconds}}",
    free: "Grátis",
    download: "Baixar",
    joining: "Juntando seus clipes...",
    copied: "Juntado sem recodificar",
    reencoded: "Recodificado para H.264 + AAC",
  },
};
