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
      "Importe seu histórico do ChatGPT ou do Claude pelo arquivo conversations.json. Cada conversa fica na mesma pasta privada com as datas e horários originais. Se enviar o mesmo arquivo de novo, a importação pula as conversas que já estão aqui. É grátis e não faz chamadas à IA.",
    intro:
      "Traga seu histórico do ChatGPT ou do Claude. Continue a conversa sem censura.",
    supported:
      "Envie o arquivo conversations.json da exportação. Se estiver em um ZIP, descompacte primeiro.",
    howTo: {
      title: "Exporte seu histórico",
      chatgpt:
        "ChatGPT: vá a Configurações, Controles de dados, Exportar dados. Abra o link no e-mail, descompacte o arquivo e selecione conversations.json.",
      claude:
        "Claude: vá a Configurações, Privacidade, Exportar dados. Abra o link no e-mail, descompacte o arquivo e selecione conversations.json.",
      privacy:
        "Tudo fica na sua pasta privada. Imagens e arquivos viram avisos curtos. A importação não baixa anexos.",
    },
    conversations: {
      label: "Arquivo de exportação (conversations.json)",
      description:
        "Arquivo conversations.json do ChatGPT ou do Claude. O formato é detectado automaticamente. Limite de 50 MB.",
      validation: {
        required: "Selecione seu arquivo conversations.json",
        tooLarge: "O arquivo é grande demais. O limite é de 50 MB.",
      },
    },
    picker: {
      prompt: "Arraste conversations.json para cá ou selecione um arquivo",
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
    result: {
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
      validation: {
        title: "Arquivo inválido",
        description: "Confira o arquivo e tente de novo",
      },
      tooLarge: "O arquivo é grande demais. O limite é de 50 MB.",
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
