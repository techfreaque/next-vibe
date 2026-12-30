import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    validation: {
      title: "Solicitação de estatísticas inválida",
      description: "Confira o período e as datas",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Entre na sua conta para ver as estatísticas",
    },
    forbidden: {
      title: "Acesso exclusivo para administradores",
      description:
        "Você precisa do perfil de administrador para ver as estatísticas",
    },
    notFound: {
      title: "Sem dados",
      description: "Não há dados para o período selecionado",
    },
    server: {
      title: "Não foi possível calcular as estatísticas",
      description:
        "O servidor não conseguiu calcular as estatísticas de usuários",
    },
    network: {
      title: "Erro de conexão",
      description: "Não foi possível acessar o servidor",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Ocorreu um erro ao calcular as estatísticas",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações que ainda não salvou",
    },
    conflict: {
      title: "Conflito",
      description: "A solicitação está em conflito com os dados atuais",
    },
  },
  title: "Visão geral das contas",
  description:
    "Acompanhe os cadastros de clientes e a confirmação de e-mail. As estatísticas excluem contas de funcionários e de teste.",
  accounts: "Contas de clientes",
  signupsInPeriod: "Novas contas",
  reviewAccounts: "Rever contas",
  pendingVerification: "Novas contas a aguardar verificação",
  signups: "Cadastros nos últimos 7 dias",
  verified: "E-mail confirmado",
  unverified: "E-mail pendente de confirmação",
  reviewUnverified: "Novas contas com confirmação pendente ({{count}})",
  attention: "Revisão pendente",
  clear: "Todas as novas contas já confirmaram o e-mail.",
  unavailable: "Não foi possível consultar a confirmação de e-mail.",
  recent: "Atividade recente",
  loading: "Carregando visão geral das contas…",
};
