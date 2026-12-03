import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "SSH",

  errors: {
    localModeOnly: {
      title: "Só no modo local",
    },
    connectionNotFound: "Conexão não encontrada",
    encryptionFailed:
      "Falha na criptografia. A JWT_SECRET_KEY pode ser inválida",
    connectTimeout: "A conexão excedeu o tempo limite",
    sshAuthFailed: "Falha na autenticação por SSH",
    sshConnectionFailed: "Falha na conexão SSH",
    fingerprintMismatch:
      "A impressão digital do host mudou. Pode ser um ataque de intermediário (MITM). Use acknowledgeNewFingerprint=true para continuar.",
  },

  get: {
    title: "Listar usuários do Linux",
    titleShort: "Usuários do Linux",
    description: "Liste as contas de usuário do sistema no host (uid >= 1000)",
    fields: {
      connectionId: {
        label: "Conexão",
        description:
          "Conexão SSH a usar. Deixe em branco para usar o ambiente local",
        placeholder: "uuid",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros inválidos",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Acesso de administrador necessário",
      },
      forbidden: {
        title: "Acesso negado",
        description: "É preciso ativar LOCAL_MODE",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível listar os usuários",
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
        title: "Tempo limite excedido",
        description: "A solicitação excedeu o tempo limite",
      },
    },
    response: {
      users: { title: "Usuários" },
    },
    success: {
      title: "Usuários listados",
      description: "Contas de usuário do sistema carregadas",
    },
  },
  widget: {
    title: "Usuários do Linux",
    createButton: "Criar usuário",
    lockButton: "Bloquear",
    unlockButton: "Desbloquear",
    deleteButton: "Excluir",
    usernameCol: "Nome de usuário",
    uidCol: "UID",
    homeDirCol: "Pasta pessoal",
    shellCol: "Shell",
    groupsCol: "Grupos",
    statusCol: "Status",
    locked: "Bloqueado",
    active: "Ativo",
    localModeOnly: "Disponível apenas em LOCAL_MODE",
    noUsers: "Nenhum usuário encontrado",
    confirmDelete: "Excluir o usuário {username}? A exclusão é definitiva.",
  },
};
