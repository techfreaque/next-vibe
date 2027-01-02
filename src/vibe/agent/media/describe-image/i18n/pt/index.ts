import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Imagem",
    vision: "Visão",
    ai: "IA",
  },
  post: {
    title: "Descrever imagem",
    titleShort: "Descrever imagem",
    dynamicTitle: "Descrever {{filename}}",
    description:
      "Descubra em palavras o que uma imagem mostra. Quem olha é o modelo de visão das suas configurações.",
    aiDescription:
      "Descreva uma imagem com o modelo de visão selecionado nas suas configurações. Copie os caminhos de arquivo caractere por caractere de um imageUrl, videoUrl, audioUrl ou fileUrl que foi mostrado; nunca digite nem reconstrua um ID de arquivo. Aceita apenas fileUrl e context: não existe o campo model e uma chamada não pode escolher outro modelo.",
    fileUrl: {
      label: "URL da imagem",
      description:
        "URL ou caminho obrigatório da imagem. Copie exatamente o caminho do anexo, o caminho do Cortex, o imageUrl ou a URL HTTP(S) direta da imagem (não uma página web); não chame describe_image sem isso.",
    },
    context: {
      label: "Contexto",
      description: "Contexto opcional para orientar a descrição",
      placeholder: "Descreva esta imagem com foco em…",
    },
    submitButton: {
      label: "Descrever imagem",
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
        description:
          "Envie a imagem ou forneça um link direto para uma imagem de acesso público.",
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
        description: "A imagem não foi encontrada",
      },
      remoteDownloadTimedOut:
        "O tempo para baixar a imagem se esgotou. Envie a imagem ou compartilhe outro link direto para o arquivo original.",
      server_error: {
        title: "Erro no servidor",
        description: "Ocorreu um erro inesperado ao descrever a imagem",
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
      noVisionModel: "Nenhum modelo de visão para imagens está configurado",
      descriptionFailed:
        "Não foi possível descrever a imagem. Detalhes: {{error}}",
      contentRefused:
        "{{model}} se recusou a descrever esta imagem. Estes modelos conseguem descrevê-la: {{models}}. Peça ao usuário que escolha um deles como modelo de imagem e tente de novo.",
      pickedModelUnavailable:
        "Seu modelo de imagem {{model}} não está disponível aqui agora. Estes modelos descrevem imagens: {{models}}. Escolha um e tente de novo.",
      insufficientCredits:
        "Créditos insuficientes. Saldo: {{balance}}. Mínimo necessário: {{minimum}}.",
      balanceCheckFailed: "Não foi possível consultar seu saldo de créditos",
      creditsFailed: "Não foi possível debitar os créditos",
    },
    success: {
      title: "Imagem descrita",
      description: "A descrição da imagem está pronta",
    },
  },
};
