import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vibe Sense",
  tags: {
    vibeSense: "vibe-sense",
  },

  list: {
    title: "Grafos de fluxo",
    titleShort: "Grafos",
    description: "Liste todos os grafos que você pode ver",
    fields: {
      search: {
        label: "Buscar",
        description: "Filtre os grafos por nome ou slug",
        placeholder: "Buscar grafos...",
      },
    },
    container: {
      title: "Grafos",
      description: "Todos os grafos de fluxo",
    },
    response: {
      graphs: "Grafos",
      graph: {
        id: "ID",
        slug: "Slug",
        name: "Nome",
        description: "Descrição",
        ownerType: "Tipo de proprietário",
        ownerId: "ID do proprietário",
        isActive: "Ativos",
        createdAt: "Data de criação",
      },
    },
    success: {
      title: "Grafos carregados",
      description: "Grafos de fluxo carregados",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Entre para listar os grafos",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Requer acesso de administrador",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível carregar os grafos",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado ao carregar os grafos",
      },
      validation: {
        title: "Falha na validação",
        description: "Parâmetros de solicitação inválidos",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhum grafo encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de recurso",
      },
      network: {
        title: "Erro de rede",
        description: "A solicitação pela rede falhou ao carregar os grafos",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve as alterações antes de continuar",
      },
    },
  },

  widget: {
    refresh: "Atualizar",
    createGraph: "Novo grafo",
    active: "Ativos",
    inactive: "Inativo",
    empty: "Ainda não há grafos. Crie seu primeiro grafo de fluxo.",
    error: "Não foi possível carregar os grafos. Tente de novo.",
    archive: "Arquivar",
    delete: "Excluir",
    searchPlaceholder: "Buscar por nome, slug ou descrição…",
    noMatchTitle: "Nenhum grafo corresponde à busca",
    noMatchHint: "Tente buscar por outro termo",
    clearSearch: "Limpar busca",
    searchResults: "resultados para",
    stats: {
      total: "Total de grafos",
      active: "Ativos",
      system: "Sistema",
      admin: "Administrador",
    },
  },

  create: {
    title: "Criar grafo",
    description: "Crie um novo grafo de fluxo",
    fields: {
      name: {
        label: "Nome",
        description: "Nome de exibição do grafo",
        placeholder: "Meu grafo",
      },
      slug: {
        label: "Slug",
        description: "Identificador único (letras minúsculas e hífens)",
        placeholder: "my-graph",
      },
      description: {
        label: "Descrição",
        description: "Descrição opcional",
        placeholder: "",
      },
      config: {
        label: "Configuração",
        description: "Configuração do grafo direcionado acíclico (DAG)",
      },
    },
    response: {
      id: "ID do grafo",
    },
    success: {
      title: "Grafo criado",
      description: "Grafo de fluxo criado",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Entre para criar grafos",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Requer acesso de administrador",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível criar o grafo",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado ao criar o grafo",
      },
      validation: {
        title: "Falha na validação",
        description: "Configuração do grafo inválida",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Já existe um grafo com esse slug",
      },
      network: {
        title: "Erro de rede",
        description: "A solicitação pela rede falhou ao criar o grafo",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve as alterações antes de continuar",
      },
    },
  },
};
