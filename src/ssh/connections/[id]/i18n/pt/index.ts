import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "SSH",

  enums: {
    clusterRole: {
      none: "Nenhum",
      controlPlane: "Control Plane",
      worker: "Worker",
      storage: "Storage",
    },
    authType: {
      password: "Senha",
      privateKey: "Chave privada (PEM)",
      keyAgent: "SSH Agent",
      local: "Máquina local",
    },
  },

  errors: {
    connectionNotFound: "Conexão não encontrada",
    encryptionFailed: "Falha na criptografia: JWT_SECRET_KEY pode ser inválida",
  },

  get: {
    title: "Conexão SSH",
    titleShort: "Conexão SSH",
    description: "Veja os detalhes da conexão SSH",
    fields: {
      id: { label: "ID da conexão", description: "A conexão a visualizar" },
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
      forbidden: { title: "Acesso negado", description: "Sem permissão" },
      server: {
        title: "Erro no servidor",
        description: "Falha ao carregar a conexão",
      },
      notFound: {
        title: "Não encontrada",
        description: "Conexão não encontrada",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: { title: "Conflito", description: "Ocorreu um conflito" },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
    },
    response: {
      label: { title: "Rótulo" },
      host: { title: "Host" },
      port: { title: "Porta" },
      username: { title: "Usuário" },
      authType: { title: "Tipo de autenticação" },
      isDefault: { title: "Padrão" },
      fingerprint: { title: "Impressão digital" },
      notes: { title: "Notas" },
      createdAt: { title: "Criada em" },
    },
    success: {
      title: "Conexão carregada",
      description: "Detalhes da conexão carregados",
    },
  },
  patch: {
    title: "Atualizar conexão SSH",
    titleShort: "Atualizar conexão",
    description: "Atualize as configurações da conexão SSH",
    fields: {
      id: { label: "ID da conexão", description: "A conexão a atualizar" },
      label: {
        label: "Rótulo",
        description: "Nome de exibição desta conexão",
        placeholder: "prod-web-01",
      },
      host: {
        label: "Host",
        description: "Nome do host ou endereço IP",
        placeholder: "1.2.3.4",
      },
      port: { label: "Porta", description: "Porta SSH", placeholder: "22" },
      username: {
        label: "Usuário",
        description: "Usuário de login SSH",
        placeholder: "deploy",
      },
      authType: {
        label: "Tipo de autenticação",
        description: "Método de autenticação",
      },
      secret: {
        label: "Senha / Chave privada",
        description: "Deixe em branco para manter o segredo atual",
      },
      passphrase: {
        label: "Frase secreta da chave",
        description:
          "Deixe em branco para manter a frase secreta atual ou limpá-la",
      },
      isDefault: {
        label: "Definir como padrão",
        description: "Usar esta conexão por padrão nas sessões de terminal",
      },
      clusterRole: {
        label: "Papel no cluster",
        description:
          "Papel deste servidor no cluster k8s (control-plane, worker, storage ou nenhum)",
      },
      notes: {
        label: "Notas",
        description: "Notas opcionais sobre esta conexão",
      },
    },
    response: {
      updatedAt: { title: "Atualizada em" },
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
      forbidden: { title: "Acesso negado", description: "Sem permissão" },
      server: {
        title: "Erro no servidor",
        description: "Falha ao atualizar a conexão",
      },
      notFound: {
        title: "Não encontrada",
        description: "Conexão não encontrada",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: { title: "Conflito", description: "Ocorreu um conflito" },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
    },
    success: {
      title: "Conexão atualizada",
      description: "Conexão atualizada com sucesso",
    },
  },
  delete: {
    title: "Excluir conexão SSH",
    titleShort: "Excluir conexão",
    description: "Exclua uma conexão SSH",
    fields: {
      id: { label: "ID da conexão", description: "A conexão a excluir" },
    },
    response: {
      deleted: { title: "Excluída" },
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
      forbidden: { title: "Acesso negado", description: "Sem permissão" },
      server: {
        title: "Erro no servidor",
        description: "Falha ao excluir a conexão",
      },
      notFound: {
        title: "Não encontrada",
        description: "Conexão não encontrada",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: { title: "Conflito", description: "Ocorreu um conflito" },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
    },
    success: {
      title: "Conexão excluída",
      description: "Conexão excluída com sucesso",
    },
  },
  widget: {
    title: "Detalhes da conexão",
    host: "Host",
    user: "Usuário",
    auth: "Autenticação",
    notes: "Notas",
    saveButton: "Salvar alterações",
    deleteButton: "Excluir conexão",
    testButton: "Testar conexão",
    confirmDelete: "Excluir esta conexão? Essa ação não pode ser desfeita.",
    mountsSection: "Diretórios montados",
    manageMounts: "Gerenciar montagens",
  },
};
