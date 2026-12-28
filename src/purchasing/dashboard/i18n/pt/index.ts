import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "Compras",
    dashboard: "Painel",
  },
  get: {
    title: "Visão geral de compras",
    titleShort: "Visão geral",
    description:
      "Pagamentos a fornecedores, contas mais recentes, pedidos em aberto e entregas da sua empresa.",
    companyId: {
      label: "Empresa",
      description: "Empresa que você quer consultar no painel",
    },
    period: "Período",
    noCompany:
      "Você ainda não faz parte de nenhuma empresa. Crie uma ou peça um convite.",
    actions: {
      newOrder: "Novo pedido de compra",
      newSupplier: "Novo fornecedor",
    },
    links: {
      orders: "Todos os pedidos de compra",
      suppliers: "Fornecedores",
      bills: "Contas de fornecedores",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Os parâmetros da solicitação são inválidos.",
      },
      network: {
        title: "Erro de rede",
        description: "Falha na conexão de rede",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre para continuar.",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você precisa fazer parte desta empresa.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Empresa não encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas.",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito",
      },
    },
    success: {
      title: "Sucesso",
      description: "Os dados do painel foram carregados.",
    },
  },
};
