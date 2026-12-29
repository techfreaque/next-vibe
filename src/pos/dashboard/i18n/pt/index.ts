import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    pos: "PDV",
    dashboard: "Painel",
  },
  get: {
    title: "Caixas e vendas do dia",
    titleShort: "Visão geral",
    description:
      "Abra ou feche um caixa, confira um turno e veja vendas e reembolsos por moeda.",
    companyId: {
      label: "Empresa",
      description: "Empresa que você quer consultar no painel",
    },
    period: "Período",
    noCompany:
      "Você ainda não faz parte de nenhuma empresa. Crie uma ou peça um convite.",
    noTills: {
      title: "Nenhum caixa cadastrado",
      message: "Adicione um caixa para começar a vender no balcão.",
    },
    actions: {
      salesHistory: "Vendas e recibos",
      newTill: "Novo caixa",
      createTill: "Adicionar caixa",
    },
    links: {
      sales: "Vendas e recibos",
      tills: "Gerenciar caixas",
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
