import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    folders: "Pastas",
  },
  get: {
    title: "Configurações do projeto",
    titleShort: "Projeto",
    description:
      "Instruções e arquivos de referência para o projeto desta pasta",
    id: { label: "ID da pasta", description: "Pasta que você quer consultar" },
    response: {
      folderName: "Pasta",
      instructions: "Instruções",
      canManage: "Pode gerenciar",
      knowledgePath: "Caminho dos arquivos de referência",
      files: {
        id: "ID",
        name: "Nome",
        path: "Caminho",
        size: "Tamanho",
        updatedAt: "Atualização",
      },
    },
    heading: "Projeto",
    subheading:
      "As instruções valem para todas as conversas nesta pasta e nas subpastas. A IA pode consultar os arquivos de referência.",
    instructionsTitle: "Instruções",
    noInstructions:
      "Nenhuma instrução ainda. Diga à IA como ela deve agir nesta pasta.",
    editInstructions: "Editar instruções",
    addInstructions: "Adicionar instruções",
    knowledgeTitle: "Arquivos de referência",
    noFiles:
      "Nenhum arquivo de referência ainda. Adicione notas, briefings ou documentos que a IA deve consultar.",
    addFile: "Adicionar arquivo",
    removeFile: "Remover",
    bytes: "caracteres",
    noData: "Carregando projeto...",
    noAccess:
      "Só quem pode editar a pasta pode mudar as configurações do projeto.",
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Os dados informados são inválidos",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Entre na sua conta para continuar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para editar este projeto",
      },
      notFound: {
        title: "Não encontrado",
        description: "Pasta ou arquivo não encontrado",
      },
      server: {
        title: "Erro no servidor",
        description: "Algo deu errado. Tente de novo.",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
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
        title: "Conflito",
        description: "O projeto mudou em outro lugar",
      },
      notSupported: {
        title: "Sem suporte",
        description:
          "Os projetos só funcionam em pastas privadas e compartilhadas",
      },
    },
    success: {
      title: "Salvo",
      description: "Concluído",
    },
  },
  patch: {
    title: "Editar instruções do projeto",
    titleShort: "Instruções",
    description:
      "Defina as instruções que a IA segue em todas as conversas desta pasta",
    container: {
      title: "Instruções do projeto",
      description: "Valem para todas as conversas nesta pasta e nas subpastas",
    },
    id: { label: "ID da pasta", description: "Pasta que você quer atualizar" },
    instructions: {
      label: "Instruções",
      description:
        "Diga como a IA deve agir, o que precisa saber e qual tom e formato deve usar. Deixe em branco para apagar as instruções.",
      placeholder:
        "Ex.: Você escreve os textos do meu lançamento. Vá direto ao ponto e responda sempre em tópicos.",
    },
    response: { folderId: "Pasta", hasInstructions: "Instruções ativas" },
    backButton: { label: "Voltar" },
    submitButton: { label: "Salvar instruções", loadingText: "Salvando..." },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Os dados informados são inválidos",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Entre na sua conta para continuar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para editar este projeto",
      },
      notFound: {
        title: "Não encontrado",
        description: "Pasta ou arquivo não encontrado",
      },
      server: {
        title: "Erro no servidor",
        description: "Algo deu errado. Tente de novo.",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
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
        title: "Conflito",
        description: "O projeto mudou em outro lugar",
      },
      notSupported: {
        title: "Sem suporte",
        description:
          "Os projetos só funcionam em pastas privadas e compartilhadas",
      },
    },
    success: {
      title: "Salvo",
      description: "Concluído",
    },
  },
};
