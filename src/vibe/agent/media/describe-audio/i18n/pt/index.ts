import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "Áudio",
    analysis: "Análise",
    ai: "IA",
  },
  post: {
    title: "Descrever áudio",
    titleShort: "Descrever áudio",
    dynamicTitle: "Ouvindo: {{filename}}",
    description:
      "Descubra o que é dito ou tocado em uma gravação e se o som está limpo.",
    aiDescription:
      "Ouve um arquivo de áudio com um modelo de IA que entende som e devolve uma descrição escrita: o que é dito, vozes, música, sons, além de uma checagem de qualidade (som abafado ou sem brilho, distorção, ruído, artefatos, cliques, palavras cortadas) com marcações de tempo e um veredito de uma linha. Use para conferir clipes de texto para fala antes de juntá-los com concat_audio. Passe fileUrl: a audioUrl exata de um arquivo criado ou enviado aqui, ou um link de áudio HTTP(S) direto. Use context para dizer no que prestar atenção. Cobrado pelo preço por token do modelo. Copie os caminhos de arquivo caractere por caractere de um imageUrl, videoUrl, audioUrl ou fileUrl que foi mostrado; nunca digite nem reconstrua um ID de arquivo. Aceita apenas fileUrl e context: não existe o campo model e uma chamada não pode escolher outro modelo.",
    fileUrl: {
      label: "URL do áudio",
      description:
        "O arquivo de áudio: um audioUrl ou o caminho de um anexo deste chat, ou um link direto para um arquivo de áudio. Uma página com player (Spotify, SoundCloud, YouTube) não é um arquivo.",
    },
    context: {
      label: "No que prestar atenção",
      description:
        "Opcional: direcione a checagem, por exemplo para um problema específico",
      placeholder: "Verifique se a voz soa abafada...",
    },
    submitButton: {
      label: "Descrever áudio",
      loadingText: "Ouvindo...",
    },
    response: {
      text: "Descrição",
      model: "Modelo usado",
      creditCost: "Créditos usados",
    },
    errors: {
      authenticatedAudioLink:
        "Envie o áudio aqui e use o link do arquivo enviado, ou forneça um link direto para o áudio que abra sem precisar entrar na conta.",
      validation_failed: {
        title: "Confira o link",
        description: "Informe um link de áudio válido",
      },
      network_error: {
        title: "Erro de rede",
        description: "Não foi possível acessar o modelo de áudio",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre para usar esta ferramenta",
      },
      forbidden: {
        title: "Não permitido",
        description: "Você não tem permissão para usar esta ferramenta",
      },
      not_found: {
        title: "Áudio não encontrado",
        description: "O arquivo de áudio não foi encontrado ou não é seu",
      },
      server_error: {
        title: "Erro no servidor",
        description: "Algo deu errado ao ouvir o áudio",
      },
      unknown_error: {
        title: "Erro desconhecido",
        description: "Não foi possível descrever o áudio",
      },
      unsaved_changes: {
        title: "Alterações não salvas",
        description: "Salve suas alterações primeiro",
      },
      conflict: {
        title: "Conflito",
        description: "Outra solicitação alterou isto ao mesmo tempo",
      },
      noVisionModel: "Nenhum modelo de áudio está configurado para esta conta",
      audioPayloadTooLarge:
        "O arquivo de áudio excede o limite de tamanho do modelo {{model}}. Envie um arquivo menor ou use um trecho mais curto.",
      descriptionFailed: "Não foi possível descrever o áudio: {{error}}",
      contentRefused:
        "{{model}} se recusou a descrever este áudio. Estes modelos conseguem descrevê-lo: {{models}}. Peça ao usuário que escolha um deles como modelo de áudio e tente de novo.",
      pickedModelUnavailable:
        "Seu modelo de áudio {{model}} não está disponível aqui agora. Estes modelos descrevem áudio: {{models}}. Escolha um e tente de novo.",
      insufficientCredits:
        "Créditos insuficientes. Saldo: {{balance}}, necessário: {{minimum}}",
      balanceCheckFailed: "Não foi possível verificar seu saldo de créditos",
      creditsFailed: "Não foi possível cobrar os créditos",
    },
    success: {
      title: "Áudio descrito",
      description: "Isto foi o que o modelo ouviu",
    },
  },
};
