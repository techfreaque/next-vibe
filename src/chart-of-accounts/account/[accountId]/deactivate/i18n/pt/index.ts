import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Desativar conta",
    titleShort: "Desativar",
    description:
      "Desative uma conta sem excluí-la. Contas do sistema ou com lançamentos já contabilizados precisam ficar ativas.",
    accountId: {
      label: "Conta",
      description: "Conta que será desativada",
      placeholder: "Escolha uma conta",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Você precisa entrar",
      },
      validation: {
        title: "Erro de validação",
        description: "ID da conta inválido",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Contas do sistema precisam ficar ativas",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível desativar a conta",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      conflict: {
        title: "Conta com lançamentos",
        description: "Contas com partidas contábeis precisam ficar ativas",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      notFound: {
        title: "Não encontrado",
        description: "Conta não encontrada",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
    },
    success: {
      title: "Conta desativada",
      description: "A conta está inativa",
    },
    widget: {
      confirmWarning:
        "A conta será desativada. Para contas com lançamentos contabilizados, essa ação é irreversível.",
      doneLabel: "Concluído",
      confirmTitle: "Desativar a conta?",
      confirmDescription:
        "A conta ficará indisponível para novos lançamentos. Os lançamentos existentes serão preservados.",
      confirmButton: "Sim, desativar",
      cancelButton: "Cancelar",
    },
  },
  title: "Desativar conta",
  description: "Desative uma conta sem excluí-la",
  category: "Plano de contas",
  tag: "Conta",
};
