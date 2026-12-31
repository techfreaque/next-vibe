import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    clients: "Clientes",
  },
  get: {
    title: "Visão dos clientes",
    titleShort: "Clientes",
    description:
      "Todas as empresas cuja contabilidade você faz: pendências, obrigações fiscais a entregar e situação do fechamento. Abra uma linha para ver as tarefas da empresa.",
    success: "Clientes carregados",
    show: "Atualizar",
    empty: "Nenhuma empresa encontrada",
    emptyHint:
      "Você vê as empresas das quais é membro. Peça ao cliente para convidar você como contador.",
  },
  fields: {
    search: "Buscar",
    searchPlaceholder: "Nome da empresa",
    onlyOpen: "Só com pendências",
    onlyOpenHint: "Oculta empresas sem tarefas.",
    clients: "Trabalho pendente por cliente",
    totals: "Totais",
  },
  totals: {
    companies: "Empresas clientes",
    withOpenItems: "{{count}} com pendências",
    taxFilingsDue: "Obrigações fiscais a entregar",
    documentsToBook: "Documentos e extratos a lançar",
    periodsToClose: "Meses a fechar",
  },
  columns: {
    company: "Empresa",
    role: "Sua função",
    openItems: "Pendências",
    overdueInvoices: "Faturas vencidas",
    billsToPay: "Contas a pagar",
    toBook: "A lançar",
    tax: "Obrigações fiscais",
    close: "Fechamento",
  },
  tax: {
    none: "Nada a entregar",
    due: "{{count}} a entregar, próxima em {{date}}",
    count: "{{count}} a entregar",
  },
  close: {
    open: "{{count}} meses anteriores em aberto",
    closedThrough: "Fechado até {{period}}",
    none: "Nenhum mês fechado ainda",
  },
  roles: {
    owner: "Dono",
    admin: "Admin",
    accountant: "Contador",
    member: "Membro",
    viewer: "Somente leitura",
  },
  errors: {
    validation: {
      title: "Confira os dados",
      description: "Alguns campos são inválidos.",
    },
    network: {
      title: "Problema de conexão",
      description: "A solicitação não chegou ao servidor. Tente de novo.",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Entre na conta para ver seus clientes.",
    },
    forbidden: {
      title: "Sem permissão",
      description: "Você não pode abrir esta visão.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Nada encontrado.",
    },
    server: {
      title: "Falha na visão",
      description:
        "Não foi possível carregar a visão dos clientes. Tente de novo.",
    },
    unknown: {
      title: "Algo deu errado",
      description: "Ocorreu um erro inesperado. Tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro.",
    },
    conflict: {
      title: "Alterado nesse meio-tempo",
      description: "Os dados mudaram. Recarregue e tente de novo.",
    },
  },
};
