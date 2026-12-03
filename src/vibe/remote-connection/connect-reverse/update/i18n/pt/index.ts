import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Conta",
  tags: {
    remoteConnection: "Conexão remota",
  },
  widget: {
    title: "Sincronização reversa",
    description:
      "Endpoint do sistema. A instância de origem o chama para replicar alterações de syncScope na instância remota.",
    note: "Endpoint interno, acionado automaticamente quando as configurações da conexão mudam.",
  },
  patch: {
    title: "Atualizar conexão reversa",
    titleShort: "Atualizar conexão reversa",
    description:
      "A instância de origem chama este endpoint para sincronizar as configurações com a instância remota",
    syncScope: {
      label: "Escopo de sincronização",
      description: "Domínios de dados que serão sincronizados nesta conexão",
    },
    newInstanceId: {
      label: "Novo nome da instância",
      description:
        "Novo nome da instância que iniciou a chamada. Atualiza o rótulo local dessa instância.",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Você precisa entrar",
        description: "Entre para atualizar a conexão",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para atualizar esta conexão",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhuma conexão reversa encontrada para esta instância",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao atualizar a conexão",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao atualizar a conexão",
      },
    },
    success: {
      title: "Conexão atualizada",
      description: "Configurações da conexão reversa atualizadas",
    },
  },
};
