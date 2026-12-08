import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  acquisition: {
    title: "Aquisição de leads",
    fields: { currency: "Moeda da receita" },
  },
  get: {
    title: "Painel de indicações",
    titleShort: "Atividade de indicações",
    description: "Códigos de indicação, ganhos e repasses",
    form: {
      title: "Gestão de indicações",
      description: "Gerencia o programa de indicações",
    },
    searchFilters: {
      title: "Busca e filtros",
      description: "Filtra os dados de indicações",
    },
    search: {
      label: "Buscar",
      description: "Busca pelo e-mail do usuário",
      placeholder: "Buscar indicações…",
    },
    payoutStatus: {
      label: "Status do repasse",
      description: "Filtra pelo status da solicitação de repasse",
      placeholder: "Qualquer status",
    },
    dateFrom: {
      label: "De",
      description: "Filtra pela data inicial",
    },
    dateTo: {
      label: "Até",
      description: "Filtra pela data final",
    },
    sortingOptions: {
      title: "Ordenação",
      description: "Define a ordem dos resultados",
    },
    sortBy: {
      label: "Ordenar por",
      description: "Campo de ordenação",
      placeholder: "Selecione o campo de ordenação…",
    },
    sortOrder: {
      label: "Ordem",
      description: "Sentido da ordenação",
      placeholder: "Selecione a ordem...",
    },
    response: {
      title: "Indicações",
      description: "Dados do programa de indicações",
      summary: {
        title: "Resumo",
        description: "Estatísticas consolidadas de indicações",
        totalCodes: { label: "Total de códigos" },
        totalSignups: { label: "Total de cadastros" },
        totalEarned: { label: "Ganhos totais" },
        totalPaidOut: { label: "Total repassado" },
        pendingPayouts: { label: "Repasses pendentes" },
      },
      codes: {
        code: "Código",
        ownerEmail: "Titular",
        ownerName: "Nome",
        currentUses: "Usos do código",
        totalSignups: "Cadastros",
        totalEarned: "Ganhos",
        isActive: "Ativo",
        createdAt: "Criado em",
      },
      payoutRequests: {
        id: "ID",
        userEmail: "Usuário",
        amountCents: "Valor",
        currency: "Moeda",
        status: "Status",
        walletAddress: "Carteira",
        adminNotes: "Observações",
        rejectionReason: "Motivo da recusa",
        createdAt: "Solicitado em",
        processedAt: "Processado em",
      },
      totalCount: "Total",
      pageCount: "Total de páginas",
    },
    page: { label: "Página" },
    limit: { label: "Por página" },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Entre para continuar",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros inválidos",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso exclusivo para administradores",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível consultar as indicações",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Erro inesperado",
      },
      conflict: { title: "Conflito", description: "Conflito de dados" },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhum dado de indicações encontrado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Alterações não salvas",
      },
    },
    success: {
      title: "Sucesso",
      description: "Dados de indicações carregados",
    },
  },
  post: {
    title: "Ação de repasse",
    titleShort: "Ação de repasse",
    description: "Aprova, recusa ou conclui uma solicitação de repasse",
    form: {
      title: "Ação de repasse",
      description: "Processa uma solicitação de repasse",
    },
    requestId: {
      label: "ID da solicitação",
      description: "Solicitação de repasse a processar",
      placeholder: "Informe o ID da solicitação…",
    },
    action: {
      label: "Ação",
      description: "Ação que você quer executar",
      placeholder: "Selecione uma ação…",
    },
    adminNotes: {
      label: "Observações da administração",
      description: "Observações opcionais",
      placeholder: "Adicione observações…",
    },
    rejectionReason: {
      label: "Motivo da recusa",
      description: "Obrigatório ao recusar",
      placeholder: "Informe o motivo…",
    },
    response: {
      title: "Resultado",
      description: "Resultado da ação",
      success: "Sucesso",
      message: "Mensagem",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Entre para continuar",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros inválidos",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso exclusivo para administradores",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível processar o repasse",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Erro inesperado",
      },
      conflict: {
        title: "Conflito",
        description: "O repasse já foi processado",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar",
      },
      notFound: {
        title: "Não encontrado",
        description: "Solicitação de repasse não encontrada",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Alterações não salvas",
      },
    },
    success: { title: "Sucesso", description: "Repasse processado" },
  },
  widget: {
    noReferrals: "Nenhum código de indicação encontrado.",
    noPayouts: "Nenhuma solicitação de repasse.",
    approve: "Aprovar",
    reject: "Recusar",
    complete: "Concluir",
    sectionCodes: "Códigos de indicação",
    sectionPayouts: "Solicitações de repasse",
    refresh: "Atualizar",
    previousPage: "Página anterior",
    nextPage: "Próxima página",
    codeActive: "Ativo",
    codeInactive: "Inativo",
    clicks: "cliques",
    signups: "cadastros",
    earned: "em ganhos",
    confirm: {
      title: "Confirmar ação de repasse",
      description:
        "Quer executar esta ação de repasse? Você não poderá desfazê-la.",
      cancel: "Cancelar",
      proceed: "Prosseguir",
    },
  },
  enums: {
    currency: { eur: "EUR", usd: "USD", pln: "PLN" },
    payoutStatusFilter: {
      all: "Todos",
      pending: "Pendente",
      approved: "Aprovado",
      rejected: "Recusado",
      processing: "Em processamento",
      completed: "Concluído",
      failed: "Falhou",
    },
    referralSortField: {
      createdAt: "Data de criação",
      earnings: "Ganhos totais",
      signups: "Cadastros",
    },
    sortOrder: {
      asc: "Crescente",
      desc: "Decrescente",
    },
    payoutAction: {
      approve: "Aprovar",
      reject: "Recusar",
      complete: "Concluir",
    },
  },
};
