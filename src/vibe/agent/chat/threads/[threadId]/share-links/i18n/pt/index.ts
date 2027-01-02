import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    sharing: "Compartilhamento",
  },
  // Top-level keys used across methods
  empty: "", // For hidden/internal fields
  linkId: {
    label: "ID do link",
  },
  label: {
    label: "Rótulo",
    description: "Rótulo opcional para identificar este link",
    placeholder: "Digite um rótulo para este link",
  },
  allowPosting: {
    label: "Permitir mensagens",
    description:
      "Indisponível: um link de partilha é só de leitura. Deixe desativado.",
  },
  requireAuth: {
    label: "Exigir login",
    description: "Exigir que a pessoa entre na conta para acessar este link",
  },
  shareLink: {
    label: "Rótulo",
    shareUrl: "URL de compartilhamento",
    active: "Ativo",
    allowPosting: "Permitir mensagens",
    requireAuth: "Exigir login",
    accessCount: "Acessos",
    lastAccessedAt: "Último acesso",
    createdAt: "Criado em",
    editAction: "Editar",
    deleteAction: "Revogar",
  },
  shareLinks: {
    emptyTitle: "Nenhum link de compartilhamento",
    emptyDescription:
      "Crie um link de compartilhamento para enviar esta conversa para outras pessoas",
  },
  get: {
    title: "Consultar links de compartilhamento",
    titleShort: "Links compartilhados",
    description: "Liste todos os links de compartilhamento de uma conversa",
    container: {
      title: "Links de compartilhamento",
      description: "Todos os links de compartilhamento desta conversa",
    },
    response: {
      shareLink: {
        title: "Link de compartilhamento",
        id: {
          content: "ID do link",
        },
        token: {
          content: "Token de compartilhamento",
        },
        label: {
          content: "Rótulo",
        },
        allowPosting: {
          content: "Permitir mensagens",
        },
        requireAuth: {
          content: "Exigir login",
        },
        active: {
          content: "Ativo",
        },
        accessCount: {
          content: "Acessos",
        },
        lastAccessedAt: {
          content: "Último acesso",
        },
        createdAt: {
          content: "Criado em",
        },
        editAction: {
          text: "Editar",
        },
        deleteAction: {
          text: "Revogar",
        },
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de solicitação inválidos",
      },
      unauthorized: {
        title: "Não autorizado",
        description:
          "Você precisa entrar para ver os links de compartilhamento",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para ver esses links",
      },
      notFound: {
        title: "Não encontrado",
        description: "Conversa ou link de compartilhamento não encontrado",
        detail: "Conversa não encontrada: {{threadId}}",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível carregar os links de compartilhamento",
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
        description: "Este recurso foi modificado",
      },
    },
    backButton: {
      label: "Voltar",
    },
    success: {
      title: "Sucesso",
      description: "Links de compartilhamento carregados com sucesso",
    },
  },
  post: {
    title: "Criar link de compartilhamento",
    titleShort: "Link compartilhado",
    description:
      "Crie um link só de leitura para uma conversa. Só para conversas da pasta partilhada e só pelo dono.",
    container: {
      title: "Novo link de compartilhamento",
      description: "Configure seu novo link de compartilhamento",
    },
    label: {
      label: "Rótulo",
      description: "Rótulo opcional para identificar este link",
      placeholder: "Digite um rótulo para este link",
    },
    allowPosting: {
      label: "Permitir mensagens",
      description:
        "Indisponível: um link de partilha é só de leitura. Deixe desativado.",
    },
    requireAuth: {
      label: "Exigir login",
      description: "Exigir que a pessoa entre na conta para acessar este link",
    },
    response: {
      id: {
        content: "ID do link",
      },
      token: {
        content: "Token de compartilhamento",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros inválidos para o link de compartilhamento",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Você precisa entrar para criar links de compartilhamento",
      },
      forbidden: {
        title: "Acesso negado",
        description:
          "Apenas conversas na pasta Compartilhadas podem ser compartilhadas por link",
        sharedFolderOnly:
          "O link de partilha só existe para conversas na pasta partilhada. Esta conversa não está lá.",
        ownerOnly: "Só o dono desta conversa pode criar um link de partilha.",
        readOnly:
          "Um link de partilha é só de leitura. Quem o abre não pode escrever na conversa.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Conversa não encontrada",
        detail: "Conversa não encontrada: {{threadId}}",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível criar o link de compartilhamento",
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
        description: "Este recurso foi modificado",
      },
    },
    backButton: {
      label: "Voltar",
    },
    submitButton: {
      label: "Criar link",
      loadingText: "Criando…",
    },
    success: {
      title: "Sucesso",
      description: "Link de compartilhamento criado com sucesso",
    },
  },
  patch: {
    title: "Atualizar link de compartilhamento",
    titleShort: "Atualizar link",
    description: "Atualize um link de compartilhamento existente",
    container: {
      title: "Atualizar link de compartilhamento",
      description: "Altere as configurações do link de compartilhamento",
    },
    linkId: {
      label: "ID do link",
      description: "ID do link a atualizar",
    },
    label: {
      label: "Rótulo",
      description: "Rótulo opcional para identificar este link",
      placeholder: "Digite um rótulo para este link",
    },
    allowPosting: {
      label: "Permitir mensagens",
      description:
        "Indisponível: um link de partilha é só de leitura. Deixe desativado.",
    },
    requireAuth: {
      label: "Exigir login",
      description: "Exigir que a pessoa entre na conta para acessar este link",
    },
    deleteAction: {
      text: "Revogar link",
    },
    response: {
      id: {
        content: "ID do link",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de atualização inválidos",
      },
      unauthorized: {
        title: "Não autorizado",
        description:
          "Você precisa entrar para atualizar links de compartilhamento",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para atualizar este link",
      },
      notFound: {
        title: "Não encontrado",
        description: "Link de compartilhamento não encontrado",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível atualizar o link de compartilhamento",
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
        description: "Este recurso foi modificado",
      },
    },
    backButton: {
      label: "Voltar",
    },
    submitButton: {
      label: "Salvar alterações",
      loadingText: "Salvando…",
    },
    success: {
      title: "Sucesso",
      description: "Link de compartilhamento atualizado com sucesso",
    },
  },
  delete: {
    title: "Revogar link de compartilhamento",
    titleShort: "Revogar link",
    description: "Revogue um link de compartilhamento ativo",
    container: {
      title: "Revogar link de compartilhamento",
      description: "Isso desativará o link permanentemente",
    },
    linkId: {
      label: "ID do link",
      description: "ID do link a revogar",
    },
    response: {
      id: {
        content: "ID do link",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "ID do link inválido",
      },
      unauthorized: {
        title: "Não autorizado",
        description:
          "Você precisa entrar para revogar links de compartilhamento",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para revogar este link",
      },
      notFound: {
        title: "Não encontrado",
        description: "Link de compartilhamento não encontrado",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível revogar o link de compartilhamento",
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
        description: "Este recurso foi modificado",
      },
    },
    backButton: {
      label: "Voltar",
    },
    submitButton: {
      label: "Revogar link",
      loadingText: "Revogando…",
    },
    success: {
      title: "Sucesso",
      description: "Link de compartilhamento revogado com sucesso",
    },
  },
  widget: {
    shareDialog: {
      title: "Compartilhar",
      copyLink: "Copiar link",
    },
    visibility: {
      publicTitle: "Qualquer pessoa com o link pode ver",
      publicDescription:
        "A conversa está na pasta Compartilhadas e o link está ativo.",
      privateTitle: "Privada",
      privateDescription: "Somente você pode acessar esta conversa.",
      makePublic: "Tornar pública",
      makePrivate: "Tornar privada",
      toggling: "Salvando...",
    },
    emailShare: {
      placeholder: "Convidar por e-mail",
      send: "Enviar",
    },
    common: {
      close: "Concluir",
    },
  },
};
