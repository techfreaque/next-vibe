import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    threads: "Conversas",
  },
  patch: {
    title: "Renomear conversa",
    titleShort: "Renomear conversa",
    description: "Atualize o título e a prévia de uma conversa",
    container: {
      title: "Renomear conversa",
      description: "Defina um novo título ou texto de prévia para a conversa",
    },
    threadId: {
      label: "ID da conversa",
      description: "ID da conversa a renomear",
    },
    threadTitle: {
      label: "Título",
      description: "Novo título da conversa",
      placeholder: "Digite o título da conversa…",
    },
    preview: {
      label: "Prévia",
      description: "Breve descrição ou texto de prévia da conversa",
      placeholder: "Digite o texto da prévia…",
    },
    userRequested: {
      label: "Título pedido pelo usuário",
      description:
        "Use true só quando o usuário pediu explicitamente este título ou deu nome à conversa neste chat. O título fica assim até o usuário pedir outro. Deixe de fora nos títulos que você mesmo escolher.",
    },
    response: {
      threadId: {
        content: "ID da conversa",
      },
      title: {
        content: "Título",
      },
      preview: {
        content: "Prévia",
      },
      updatedAt: {
        content: "Atualizada em",
      },
      note: {
        content: "Observação",
      },
    },
    errors: {
      validation: {
        title: "Dados inválidos",
        description:
          "Confira se threadId é um UUID válido e se você preencheu pelo menos um campo",
        noActiveThread: "Nenhuma conversa ativa no contexto da transmissão",
        folderUnresolved: "Não foi possível identificar a pasta da conversa",
        titleRequired: "Esta conversa ainda não tem título. Envie um título.",
      },
      unauthorized: {
        title: "Entre na sua conta",
        description: "Entre na sua conta para renomear conversas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para renomear esta conversa",
      },
      notFound: {
        title: "Conversa não encontrada",
        description: "Não há conversa com este ID",
        detail: "Não encontramos a conversa {{threadId}}",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível renomear a conversa",
        detail: "Erro no servidor. Detalhes: {{error}}",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível acessar o servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Algo deu errado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações que ainda não foram salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Outra pessoa alterou a conversa",
        titleSetByUser:
          "Este título foi escolhido pelo usuário. Mantenha. Renomeie só quando o usuário pedir um título novo, e aí defina userRequested como true.",
      },
    },
    unchanged: {
      kept: 'Nada mudou: não chegou nenhum título nem texto de pré-visualização novo. O título continua "{{title}}".',
      untitled:
        "Nada mudou: não chegou nenhum título, e esta conversa ainda não tem um.",
    },
    success: {
      title: "Conversa renomeada",
      description: "O título e a prévia da conversa foram atualizados",
    },
    backButton: {
      label: "Cancelar",
    },
    submitButton: {
      label: "Salvar",
      loadingText: "Salvando…",
    },
    dynamicTitle: "Renomear a conversa {{title}}",
  },
};
