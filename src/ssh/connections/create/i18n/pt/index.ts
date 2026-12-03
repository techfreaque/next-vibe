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

  errors: {
    sshSecretKeyNotSet:
      "A variável de ambiente JWT_SECRET_KEY não está definida. Adicione um valor hexadecimal de 32 bytes para ativar o modo SSH.",
    encryptionFailed:
      "A criptografia falhou. A variável JWT_SECRET_KEY pode conter um valor inválido.",
    noRowReturned: "A inserção não retornou nenhuma linha.",
  },

  post: {
    title: "Criar conexão SSH",
    titleShort: "Criar conexão",
    description:
      "Salve uma nova conexão SSH. As credenciais ficam armazenadas com criptografia AES-256-GCM.",
    fields: {
      label: {
        label: "Nome da conexão",
        description: "Um nome que ajude a identificar a conexão",
        placeholder: "prod-web-01",
      },
      host: {
        label: "Nome do host / IP",
        description: "Nome do host ou endereço IP do servidor SSH",
        placeholder: "192.168.1.1",
      },
      port: {
        label: "Porta",
        description: "Porta do servidor SSH (padrão: 22)",
        placeholder: "22",
      },
      username: {
        label: "Nome de usuário",
        description: "Usuário para autenticação via SSH",
        placeholder: "deploy",
      },
      authType: {
        label: "Método de autenticação",
        description:
          "Use uma senha, um arquivo de chave privada PEM ou o agente SSH do sistema (SSH_AUTH_SOCK).",
      },
      secret: {
        label: "Senha / Chave privada",
        description:
          "Informe a senha ou cole a chave PEM completa (-----BEGIN ... KEY-----). Se usar o agente SSH, deixe em branco.",
        placeholder: "",
      },
      passphrase: {
        label: "Frase secreta da chave",
        description:
          "Digite a frase secreta da chave privada. Se a chave não tiver criptografia, deixe em branco.",
        placeholder: "",
      },
      isDefault: {
        label: "Definir como conexão padrão",
        description:
          "Use esta conexão para sessões de IA, terminal e comandos exec quando você não indicar outra.",
      },
      notes: {
        label: "Observações",
        description: "Anotações internas sobre a conexão (opcional)",
        placeholder: "VPS atrás de NAT, exige um host intermediário",
      },
    },
    response: {
      id: { title: "ID da conexão" },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os campos do formulário e tente de novo.",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Acesso de administrador necessário",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para criar conexões.",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível salvar a conexão.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas.",
      },
      conflict: {
        title: "Esse nome já está em uso",
        description: "Já existe uma conexão com esse nome.",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor.",
      },
      timeout: {
        title: "Tempo limite",
        description: "A solicitação excedeu o tempo limite.",
      },
    },
    success: {
      title: "Conexão salva",
      description: "Conexão SSH salva.",
    },
    submitButton: {
      text: "Salvar conexão",
      loadingText: "Salvando...",
    },
  },
  widget: {
    title: "Nova conexão SSH",
    createButton: "Salvar conexão",
    creating: "Salvando...",
    testFirst: "Teste a conexão antes de salvar",
  },
};
