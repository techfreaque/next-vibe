import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Gestão de leads",
  tags: {
    leads: "Leads",
    search: "Busca",
  },
  get: {
    title: "Buscar leads",
    titleShort: "Buscar por e-mail ou nome",
    description: "Busque leads com filtros e paginação.",
    form: {
      title: "Formulário de busca de leads",
      description: "Informe os critérios para encontrar leads.",
    },
    search: {
      label: "Termo de busca",
      description:
        "Busque por e-mail, nome da empresa, ID do lead, endereço IP ou observações.",
      placeholder: "Digite o termo de busca...",
    },
    status: {
      label: "Filtrar por status",
      description: "Filtre os leads por status.",
    },
    limit: {
      label: "Limite de resultados",
      description: "Número máximo de resultados (1 a 100)",
    },
    offset: {
      label: "Resultados a pular",
      description: "Quantos resultados pular para paginar a busca",
    },
    response: {
      title: "Resultados da busca",
      description: "Resultados paginados com os dados dos leads",
      leads: {
        title: "Leads",
        item: "Lead",
      },
      total: "Total de resultados",
      hasMore: "Há mais resultados",
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre para buscar leads.",
      },
      validation: {
        title: "Erro de validação",
        description: "Os parâmetros da busca são inválidos.",
      },
      server: {
        title: "Erro no servidor",
        description: "O servidor encontrou um erro interno ao buscar leads.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido ao buscar leads.",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede ao buscar leads.",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem acesso à busca de leads.",
      },
      notFound: {
        title: "Nenhum resultado",
        description: "Nenhum lead corresponde aos critérios da busca.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "O formulário de busca tem alterações não salvas.",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de dados ao buscar leads.",
      },
    },
    success: {
      title: "Busca concluída",
      description: "A busca de leads foi concluída.",
    },
  },
  widget: {
    unnamedLead: "Lead sem nome",
    previous: "Anterior",
    next: "Próxima",
    page: "Página {{page}} de {{pages}}",
    title: "Buscar leads",
    filterLabel: "Filtro:",
    clearFilter: "Limpar",
    noResultsTitle: "Nenhum resultado encontrado",
    noResultsSubtitle:
      "Tente um e-mail, nome de empresa, ID de lead, endereço IP ou trecho das observações.",
    createLead: "Criar lead",
    noLeadsMatchFilter: "Nenhum lead corresponde aos filtros selecionados.",
    clearFilters: "Limpar filtros",
    loadMore: "Carregar mais",
    openRateSuffix: "% de abertura",
    noEmails: "nenhum e-mail",
    converted: "Convertido",
    emailsSentSuffix: "enviados",
    copyEmailTitle: "Copiar e-mail",
    editLeadTitle: "Editar lead",
    deleteLeadTitle: "Excluir lead",
    statusNew: "Novo",
    statusPending: "Pendente",
    statusCampaign: "Em campanha",
    statusWebUser: "Usuário do site",
    statusNewsletter: "Newsletter",
    statusInContact: "Em contato",
    statusSignedUp: "Com conta",
    statusSubscribed: "Assinante",
    statusUnsub: "Descadastrado",
    statusBounced: "E-mail devolvido",
    statusInvalid: "Inválido",
  },
  enums: {
    leadStatus: {
      new: "Novo",
      pending: "Pendente",
      campaignRunning: "Campanha em andamento",
      websiteUser: "Usuário do site",
      newsletterSubscriber: "Inscrito na newsletter",
      inContact: "Em contato",
      signedUp: "Conta criada",
      subscriptionConfirmed: "Assinatura confirmada",
      unsubscribed: "Descadastrado",
      bounced: "E-mail devolvido",
      invalid: "Inválido",
    },
  },
};
