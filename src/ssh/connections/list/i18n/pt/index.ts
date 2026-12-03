import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "SSH",

  enums: {
    authType: {
      password: "Senha",
      privateKey: "Chave privada (PEM)",
      keyAgent: "Agente SSH",
      local: "Máquina local",
    },
  },

  get: {
    title: "Conexões",
    titleShort: "Conexões",
    description:
      "Todas as opções de conexão disponíveis: shell local, servidores SSH e instâncias remotas",
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros inválidos",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Requer acesso de administrador",
      },
      forbidden: { title: "Acesso negado", description: "Sem permissão" },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível listar as conexões",
      },
      notFound: { title: "Não encontrado", description: "Não encontrado" },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: { title: "Alterações não salvas" },
      conflict: { title: "Conflito", description: "Ocorreu um conflito" },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      timeout: {
        title: "Tempo esgotado",
        description: "A solicitação excedeu o tempo limite",
      },
    },
    success: {
      title: "Conexões listadas",
      description: "Todas as conexões com máquinas foram consultadas",
    },
    response: {
      connections: {
        title: "Conexões",
      },
    },
  },
  widget: {
    title: "Conexões",
    back: "Voltar",
    addSsh: "Adicionar conexão SSH",
    connectRemote: "Conectar instância remota",
    openTerminal: "Terminal",
    viewRemote: "Detalhes",
    defaultBadge: "Padrão",
    localType: "Local",
    sshType: "SSH",
    remoteType: "Remota",
    healthHealthy: "Conectada",
    healthWarning: "Lenta",
    healthCritical: "Inacessível",
    healthDisconnected: "Offline",
    noConnections: "Nenhuma máquina configurada",
    noConnectionsHint:
      "Adicione uma conexão SSH ou conecte uma instância remota para começar.",
    emptyState:
      "Ainda não há conexões. Adicione uma para acessar máquinas remotas.",
  },
};
