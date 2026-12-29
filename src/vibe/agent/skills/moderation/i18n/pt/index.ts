import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Habilidades de IA",
  tags: {
    moderation: "Moderação",
  },
  get: {
    loading: "Carregando habilidades denunciadas",
    retry: "Tentar novamente",
    previous: "Anterior",
    next: "Próxima",
    emptyPage: "Não há denúncias nesta página.",
    firstPage: "Ir para a primeira página",
    title: "Habilidades denunciadas",
    titleShort: "Habilidades denunciadas",
    description:
      "Veja as habilidades denunciadas, ordenadas pelo número de denúncias.",
    fields: {
      minReports: {
        label: "Mínimo de denúncias",
        description:
          "Quantidade mínima de denúncias para aparecer na lista (padrão: 1)",
      },
      limit: {
        label: "Limite",
        description: "Quantidade máxima de habilidades na lista",
      },
      offset: {
        label: "Habilidades a pular",
        description: "Quantas habilidades pular para paginar a lista",
      },
    },
    response: {
      skills: {
        id: { content: "ID da habilidade" },
        name: { content: "Nome" },
        ownerAuthorId: { content: "ID do proprietário" },
        status: { content: "Status" },
        reportCount: { content: "Denúncias" },
        voteCount: { content: "Votos" },
        trustLevel: { content: "Nível de confiança" },
        publishedAt: { content: "Publicação" },
        updatedAt: { content: "Atualização" },
      },
      totalCount: { content: "Total" },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Solicitação inválida",
      },
      network: { title: "Erro de rede", description: "Falha na conexão" },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Acesso de administrador necessário",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Esta ação exige acesso de administrador.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhuma habilidade encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível carregar as habilidades denunciadas.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas.",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de dados.",
      },
    },
    success: {
      title: "Habilidades carregadas",
      description: "A lista de habilidades denunciadas foi carregada.",
    },
    empty: "Nenhuma habilidade denunciada.",
    action: {
      moderate: "Moderar",
    },
    backButton: {
      label: "Voltar",
    },
  },
  patch: {
    actions: {
      hide: "Remover do catálogo público",
      clear: "Limpar denúncias",
    },
    title: "Moderar habilidade",
    titleShort: "Moderar habilidade",
    description: "Oculte uma habilidade denunciada ou limpe as denúncias.",
    fields: {
      id: {
        label: "ID da habilidade",
        description: "ID da habilidade que você quer moderar",
      },
      action: {
        label: "Ação",
        description: "Escolha como tratar as denúncias desta habilidade.",
      },
    },
    response: {
      id: { content: "ID da habilidade" },
      status: { content: "Novo status" },
      reportCount: { content: "Número de denúncias" },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Solicitação inválida",
      },
      network: { title: "Erro de rede", description: "Falha na conexão" },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Acesso de administrador necessário",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Esta ação exige acesso de administrador.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Habilidade não encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível moderar a habilidade.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas.",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de dados.",
      },
    },
    success: {
      title: "Habilidade moderada",
      description: "A ação de moderação foi aplicada.",
    },
  },
};
