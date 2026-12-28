import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    threads: "Conversas",
    import: "Importar",
  },
  enums: {
    source: {
      chatgpt: "ChatGPT",
      claude: "Claude",
    },
  },
  post: {
    title: "Importar histórico de conversas",
    titleShort: "Importar conversas",
    description:
      "Traga seu histórico do ChatGPT ou do Claude com o arquivo ZIP ou conversations.json. As conversas mantêm as datas originais e ficam em uma pasta privada. Você pode importar o mesmo arquivo de novo sem criar cópias.",
    intro:
      "Traga seu histórico do ChatGPT ou do Claude. Continue a conversa sem censura.",
    supported: "Você pode escolher o arquivo ZIP ou conversations.json.",
    howTo: {
      title: "Exporte seu histórico",
      chatgpt:
        "ChatGPT: nos controles de dados das configurações, solicite a exportação. Baixe o arquivo pelo link enviado por e-mail.",
      claude:
        "Claude: solicite a exportação nas configurações de privacidade. Baixe o arquivo pelo link enviado por e-mail.",
      privacy:
        "As conversas ficam em uma pasta privada. Imagens e anexos dão lugar a uma nota. Apagamos o arquivo enviado ao fim do processamento.",
    },
    conversations: {
      label: "Arquivo de exportação de conversas",
      description:
        "Tanto o arquivo quanto as conversas extraídas do ZIP podem ter até {{limit}} MiB.",
      validation: {
        required: "Escolha o arquivo ZIP ou conversations.json.",
        tooLarge:
          "O arquivo ou as conversas extraídas passam de {{limit}} MiB.",
      },
    },
    picker: {
      prompt: "Arraste o arquivo de exportação para cá ou selecione-o",
      choose: "Selecionar arquivo",
      change: "Trocar arquivo",
      clear: "Remover arquivo",
    },
    response: {
      source: { content: "Origem" },
      folderId: { content: "ID da pasta" },
      folderUrl: { content: "Abrir pasta" },
      imported: { content: "Conversas importadas" },
      duplicates: { content: "Já importadas" },
      messages: { content: "Mensagens importadas" },
      failed: { content: "Ignoradas (vazias ou com erro)" },
      remaining: { content: "Restantes para a próxima importação" },
    },
    folderName: "Importadas de {{source}}",
    untitled: "Conversa importada",
    placeholders: {
      image: "[Imagem não importada]",
      attachment: "[Anexo não importado: {{name}}]",
      attachmentUnnamed: "[Anexo não importado]",
      truncated: "[Mensagem encurtada na importação]",
    },
    uploading: "Enviando arquivo… {{percent}}%",
    result: {
      skippedNames: "Conversas ignoradas",
      unnamed: "Conversa {{position}} sem título",
      imported: "{{count}} conversas de {{source}} já estão na sua pasta.",
      nothingNew:
        "Todas as conversas deste arquivo de {{source}} já estão aqui.",
      stats:
        "Mensagens importadas: {{messages}}. Conversas já importadas: {{duplicates}}. Conversas ignoradas: {{failed}}.",
      remaining:
        "Faltam {{remaining}} conversas. Envie o mesmo arquivo de novo para importar o restante.",
      openFolder: "Abrir conversas importadas",
      importAnother: "Importar outro arquivo",
    },
    backButton: { label: "Voltar" },
    submitButton: {
      label: "Importar",
      loadingText: "Importando...",
    },
    success: {
      title: "Importação concluída",
      description: "Seu histórico de conversas está na sua pasta privada",
    },
    errors: {
      invalidZip:
        "Não foi possível abrir o ZIP. Baixe a exportação de novo ou escolha conversations.json.",
      missingConversations:
        "Este ZIP não tem conversations.json. Escolha um arquivo de exportação do ChatGPT ou do Claude.",
      validation: {
        title: "Arquivo inválido",
        description: "Confira o arquivo e tente de novo",
      },
      tooLarge: "O arquivo ou as conversas extraídas passam de {{limit}} MiB.",
      zip: "Esse é o arquivo ZIP. Descompacte e envie conversations.json.",
      invalidJson:
        "Este arquivo não contém um JSON válido. Envie conversations.json.",
      unknownFormat:
        "Não encontramos conversas do ChatGPT ou do Claude. Envie o conversations.json da exportação.",
      network: {
        title: "Erro de rede",
        description: "Não foi possível acessar o servidor. Tente de novo.",
      },
      unauthorized: {
        title: "Entre para continuar",
        description: "Entre para importar seu histórico de conversas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não pode importar conversas aqui",
      },
      notFound: {
        title: "Não encontrado",
        description: "Destino da importação não encontrado",
      },
      server: {
        title: "Falha na importação",
        description:
          "Não conseguimos importar suas conversas. Tente de novo mais tarde.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Importação em andamento",
        description:
          "Já existe uma importação em andamento na sua conta. Aguarde até terminar.",
      },
    },
  },
};
