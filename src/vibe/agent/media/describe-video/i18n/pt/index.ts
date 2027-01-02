import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Vídeo",
    vision: "Visão",
    ai: "IA",
  },
  post: {
    title: "Descrever vídeo",
    titleShort: "Descrever vídeo",
    dynamicTitle: "Descrever {{filename}}",
    description:
      "Descubra em palavras o que acontece em um vídeo. Quem assiste é o modelo de visão das suas configurações.",
    aiDescription:
      "Descreva um vídeo com o modelo de visão selecionado nas suas configurações. Copie os caminhos de arquivo caractere por caractere de um imageUrl, videoUrl, audioUrl ou fileUrl que foi mostrado; nunca digite nem reconstrua um ID de arquivo. Aceita apenas fileUrl e context: não existe o campo model e uma chamada não pode escolher outro modelo.",
    fileUrl: {
      label: "URL do vídeo",
      description:
        "O arquivo de vídeo: um videoUrl ou o caminho de um anexo deste chat, ou um link direto para um arquivo MP4 ou WebM. Uma página que mostra um vídeo (TikTok, YouTube, uma publicação) não é um arquivo.",
    },
    context: {
      label: "Contexto",
      description: "Contexto opcional para orientar a descrição",
      placeholder: "Descreva este vídeo com foco em…",
    },
    submitButton: {
      label: "Descrever vídeo",
      loadingText: "Descrevendo…",
    },
    response: {
      text: "Descrição",
      model: "Modelo usado",
      creditCost: "Créditos usados",
    },
    errors: {
      validation_failed: {
        title: "Erro de validação",
        description: "Informe uma URL de vídeo válida",
      },
      network_error: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao serviço de visão",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Entre na sua conta para usar este recurso",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para usar este recurso",
      },
      not_found: {
        title: "Não encontrado",
        description: "O vídeo não foi encontrado",
      },
      server_error: {
        title: "Erro no servidor",
        description: "Ocorreu um erro inesperado ao descrever o vídeo",
      },
      unknown_error: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      unsaved_changes: {
        title: "Alterações não salvas",
        description: "Salve suas alterações antes de pedir a descrição",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito",
      },
      noVisionModel: "Nenhum modelo de visão para vídeos está configurado",
      inlineVideoSizeLimit:
        "O vídeo é grande demais para ser enviado ao modelo de visão.",
      descriptionFailed:
        "Não foi possível descrever o vídeo. Detalhes: {{error}}",
      contentRefused:
        "{{model}} se recusou a descrever este vídeo. Estes modelos conseguem descrevê-lo: {{models}}. Peça ao usuário que escolha um deles como modelo de vídeo e tente de novo.",
      pickedModelUnavailable:
        "Seu modelo de vídeo {{model}} não está disponível aqui agora. Estes modelos descrevem vídeos: {{models}}. Escolha um e tente de novo.",
      insufficientCredits:
        "Créditos insuficientes. Saldo: {{balance}}. Mínimo necessário: {{minimum}}.",
      balanceCheckFailed: "Não foi possível consultar seu saldo de créditos",
      unplayableVideo:
        "Este arquivo não tem imagem de vídeo reproduzível (só áudio ou um vídeo sem quadros), então não dá para descrevê-lo. Envie um MP4 ou WebM com imagens reais.",
      stillImageNotVideo:
        "Este arquivo é uma imagem parada, não um vídeo. Para imagens, use describe_image.",
      webPageNotVideo:
        "Este link retornou uma página da web, não um arquivo de vídeo. Passe uma URL direta de MP4 ou WebM, ou peça ao usuário para enviar o vídeo.",
      creditsFailed: "Não foi possível debitar os créditos",
    },
    success: {
      title: "Vídeo descrito",
      description: "A descrição do vídeo está pronta",
    },
  },
};
