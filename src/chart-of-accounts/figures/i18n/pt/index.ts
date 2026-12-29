import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Contabilidade",
  },
  get: {
    title: "Números da contabilidade",
    titleShort: "Números",
    description:
      "Saldo de caixa e bancos, lucro e situação dos livros em números para painéis.",
    fields: {
      companyId: {
        label: "Empresa",
        description: "Empresa que você quer consultar no painel",
      },
      range: "Período",
      figures: "Só estes números",
    },
    figures: {
      cashBalance: {
        label: "Caixa e bancos",
        description: "Saldo efetivado hoje de todas as contas de caixa e banco",
        lastPosted:
          "Último lançamento efetivado em caixa ou bancos em {{timestamp}}",
      },
      profit: {
        label: "Lucro",
        description:
          "Receitas menos custos dos lançamentos efetivados até hoje",
      },
      income: {
        label: "Receitas",
        description: "Receitas efetivadas até hoje",
      },
      costs: {
        label: "Custos",
        description: "Custos efetivados até hoje",
      },
      resultByMonth: {
        label: "Receitas e custos por mês",
        description: "Receitas, custos e lucro efetivados por mês",
      },
      books: {
        label: "Situação dos livros",
        description:
          "O período aberto hoje e os lançamentos ainda não efetivados",
        currentPeriod: "Período atual",
        noPeriod: "Nenhum período aberto",
        noPeriodHint: "Abra um período contábil antes de efetivar lançamentos.",
        reviewPeriods: "Revisão e fechamento",
        drafts: "Lançamentos em rascunho",
      },
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre para continuar.",
      },
      validation: {
        title: "Erro de validação",
        description: "Confira os dados informados",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem acesso a esta empresa.",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível carregar o painel.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      conflict: {
        title: "Conflito",
        description: "Conflito de dados",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Empresa não encontrada",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas.",
      },
    },
    success: {
      title: "Sucesso",
      description: "Os dados do painel foram carregados.",
    },
  },
};
