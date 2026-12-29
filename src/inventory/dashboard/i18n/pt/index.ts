import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "Estoque",
    dashboard: "Painel",
  },
  get: {
    title: "Visão geral do estoque",
    titleShort: "Visão geral",
    description:
      "O que há em estoque, o que está acabando e quais transferências estão a caminho.",
    companyId: {
      label: "Empresa",
      description: "Empresa que você quer consultar no painel",
    },
    period: "Período",
    noCompany:
      "Você ainda não faz parte de nenhuma empresa. Crie uma ou peça um convite.",
    noWarehouses: {
      title: "Nenhum depósito ainda",
      message: "Crie um depósito para começar a receber e movimentar estoque.",
    },
    actions: {
      createProduct: "Adicionar produto",
      reorder: "Repor estoque",
      newTransfer: "Nova transferência",
      receiveStock: "Receber estoque",
      createWarehouse: "Criar depósito",
    },
    links: {
      stock: "Níveis de estoque",
      transfers: "Transferências",
      warehouses: "Depósitos",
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
