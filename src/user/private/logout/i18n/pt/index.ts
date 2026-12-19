import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Sair da conta",
  titleShort: "Sair",
  description:
    "Encerra a sessão do usuário atual e invalida o acesso por essa sessão",
  category: "Gerenciamento de usuários",
  tag: "sair",
  logoutButton: "Sair",
  loggingOut: "Saindo…",
  retry: {
    title: "Não foi possível sair",
    description:
      "Você continua conectado. Tentaremos de novo assim que sua conexão voltar.",
    action: "Tentar de novo",
  },
  response: {
    title: "Resultado da saída",
    description: "Resposta que confirma o encerramento da sessão",
    success: "Sucesso",
    message: "Mensagem",
    sessionsCleaned: "Sessões removidas",
    nextSteps: "Próximos passos após sair",
  },
  errors: {
    validation: {
      title: "Erro de validação",
      description: "A solicitação de saída contém dados inválidos",
    },
    unauthorized: {
      title: "Não autorizado",
      description: "Você precisa estar conectado para sair",
    },
    internal: {
      title: "Erro interno do servidor",
      description: "Ocorreu um erro interno ao sair",
      detail: "Falha ao sair: {{error}} (usuário {{userId}})",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado ao sair",
    },
    session_deletion_failed: {
      title: "Falha ao excluir a sessão",
      description: "Não foi possível excluir a sessão do usuário",
    },
    conflict: {
      title: "Conflito ao sair",
      description: "Ocorreu um conflito ao sair",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Você não tem permissão para encerrar esta sessão",
    },
    network_error: {
      title: "Erro de rede",
      description: "Erro de rede ao sair",
    },
    not_found: {
      title: "Não encontrado",
      description: "Sessão não encontrada",
    },
    server_error: {
      title: "Erro no servidor",
      description: "Erro interno do servidor ao sair",
    },
    unsaved_changes: {
      title: "Alterações não salvas",
      description: "Há alterações não salvas",
    },
    invalid_user: {
      title: "Usuário inválido",
      description: "O usuário é inválido ou não existe",
    },
  },
  success: {
    title: "Sessão encerrada",
    description: "Você saiu da conta",
    message: "O usuário saiu da conta",
  },
};
