import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Orçamentos",
  tags: {
    payment: "pagamento",
    estimate: "orçamento",
    list: "lista",
  },
  get: {
    title: "Orçamentos",
    titleShort: "Orçamentos",
    description:
      "Busque orçamentos por referência, cliente, e-mail, título ou ID do orçamento e filtre por empresa ou status.",
    form: {
      title: "Filtros de orçamentos",
      description: "Filtre e pagine os orçamentos",
    },
    response: {
      totalCount: "Total",
      id: "ID do orçamento",
      estimateNumber: "Número do orçamento",
      status: "Status",
      customerId: "ID do cliente",
      customerName: "Nome do cliente",
      currency: "Moeda",
      total: "Total",
      validUntil: "Válido até",
      lineCount: "Quantidade de linhas",
      createdAt: "Criado em",
      updatedAt: "Atualizado em",
    },
    errors: {
      unauthorized: {
        title: "Login necessário",
        description: "Autenticação necessária",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros inválidos",
      },
      server: {
        title: "Erro no servidor",
        description: "Erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      network: {
        title: "Erro de conexão",
        description: "Ocorreu um erro de rede",
      },
      forbidden: { title: "Acesso negado", description: "Permissão negada" },
      notFound: {
        title: "Não encontrado",
        description: "Empresa não encontrada",
      },
      conflict: { title: "Conflito", description: "Ocorreu um conflito" },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações que ainda não foram salvas",
      },
    },
    success: {
      title: "Sucesso",
      description: "Orçamentos carregados",
    },
  },
  enums: {
    estimateStatus: {
      DRAFT: "Rascunho",
      SENT: "Enviado",
      ACCEPTED: "Aceito",
      DECLINED: "Recusado",
      EXPIRED: "Expirado",
      CONVERTED: "Convertido",
    },
  },
  companyId: {
    label: "ID da empresa",
    description: "Filtrar por empresa",
    placeholder: "Informe o ID da empresa",
  },
  search: {
    label: "Buscar documentos",
    description:
      "Busque orçamentos por referência, cliente, e-mail, título ou ID do orçamento e filtre por empresa ou status.",
    placeholder: "Número do orçamento, cliente ou título",
  },
  status: {
    label: "Status",
    description: "Filtrar por status",
    placeholder: "Todos os status",
  },
  partnerId: {
    label: "Contato",
    description: "Mostrar apenas os documentos deste cliente.",
  },
  customerId: {
    label: "ID do cliente",
    description: "Filtrar por cliente",
    placeholder: "Informe o ID do cliente",
  },
  page: {
    label: "Página",
    description: "Número da página",
  },
  pageSize: {
    label: "Itens por página",
    description: "Quantidade de itens por página",
  },
  widget: {
    presetWaiting: "Aguardando resposta",
    presetToInvoice: "Aceitos, a faturar",
    filters: "Filtros",
    pageCount: "Total de páginas",
    back: "Voltar",
    title: "Orçamentos",
    newEstimate: "Novo orçamento",
    loading: "Carregando orçamentos...",
    noEstimates: "Ainda não há orçamentos.",
    noEstimatesHint: "Crie seu primeiro orçamento para começar.",
    empty: {
      title: "Ainda não há orçamentos.",
      hint: "Crie seu primeiro orçamento para começar.",
      cta: "Novo orçamento",
    },
    valid: "Válido",
    lines: "linhas",
    line: "linha",
    view: "Ver",
    status: {
      draft: "Rascunho",
      sent: "Enviado",
      accepted: "Aceito",
      declined: "Recusado",
      expired: "Expirado",
      converted: "Convertido",
    },
  },
};
