import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "SSH",

  enums: {
    shell: {
      bash: "/bin/bash",
      zsh: "/usr/bin/zsh",
      sh: "/bin/sh",
      fish: "/usr/bin/fish",
      dash: "/bin/dash",
      nologin: "Sem shell de login",
    },
  },

  errors: {
    localModeOnly: {
      title: "Disponível só no modo local",
    },
    invalidUsername:
      "Nome de usuário inválido. Comece com uma letra. Depois, use letras minúsculas, dígitos ou hífens. Limite de 32 caracteres.",
    userAlreadyExists: "Já existe um usuário com esse nome",
    connectionNotFound: "Conexão SSH não encontrada",
    encryptionFailed:
      "Falha na criptografia. A JWT_SECRET_KEY pode ser inválida",
    connectTimeout: "A conexão excedeu o limite de tempo",
    sshAuthFailed: "Falha na autenticação SSH",
    sshConnectionFailed: "Falha na conexão SSH",
    sudoAuthFailed:
      "Falha na autenticação do sudo. Confira a senha e as permissões do sudo",
    permissionDenied:
      "Permissão negada. Informe sua senha do sudo para criar usuários do sistema",
    fingerprintMismatch:
      "A impressão digital do host mudou. Pode ser um ataque de interceptação (MITM). Confirme o aviso para continuar.",
  },

  post: {
    title: "Criar usuário no Linux",
    titleShort: "Criar usuário",
    description:
      "Cria uma conta de usuário do sistema operacional. Executa useradd no host de destino. Exige acesso de administrador.",
    fields: {
      connectionId: {
        label: "Conexão SSH",
        description:
          "Selecione o servidor em que o usuário será criado. Deixe em branco para usar a conexão padrão ou o modo local.",
        placeholder: "Selecione uma conexão…",
      },
      username: {
        label: "Nome de usuário",
        description:
          "Comece com uma letra. Depois, use letras minúsculas, dígitos ou hífens. Limite de 32 caracteres.",
        placeholder: "alice",
      },
      groups: {
        label: "Grupos adicionais",
        description:
          "Grupos opcionais aos quais o usuário deve pertencer, separados por vírgula. Exemplo: docker, www-data.",
        placeholder: "docker,www-data",
      },
      shell: {
        label: "Shell de login",
        description:
          "Shell que abre quando o usuário entra em uma sessão interativa.",
      },
      homeDir: {
        label: "Diretório pessoal",
        description:
          "Caminho do diretório pessoal do usuário. Se ficar em branco, usa /home/<username>.",
        placeholder: "/home/alice",
      },
      sudoAccess: {
        label: "Conceder acesso ao sudo",
        description:
          "Adiciona o usuário ao grupo sudo para que ele possa executar comandos como root. Use com cuidado.",
      },
      sudoPassword: {
        label: "Senha do sudo",
        description:
          "Senha do sudo para executar useradd com privilégios elevados. Deixe em branco se o sudo dispensar senha.",
        placeholder: "Informe a senha do sudo…",
      },
    },
    response: {
      ok: { title: "Sucesso" },
      uid: { title: "UID" },
      gid: { title: "GID" },
      homeDirectory: { title: "Diretório pessoal" },
      shell: { title: "Shell" },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os campos do formulário e tente de novo",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Acesso de administrador necessário",
      },
      forbidden: {
        title: "Acesso negado",
        description: "O modo local está desativado neste servidor",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível criar a conta de usuário",
      },
      notFound: {
        title: "Não encontrado",
        description: "Conexão SSH não encontrada",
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
        title: "Nome de usuário já existe",
        description: "Já existe um usuário com esse nome no servidor",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      timeout: {
        title: "Tempo limite excedido",
        description: "A solicitação excedeu o limite de tempo",
      },
    },
    success: {
      title: "Usuário criado",
      description: "A conta de usuário do sistema operacional foi criada",
    },
    submitButton: {
      text: "Criar usuário",
      loadingText: "Criando…",
    },
  },
  widget: {
    title: "Criar usuário no Linux",
    createButton: "Criar usuário",
    creating: "Criando…",
    sudoWarning:
      "O acesso ao sudo concede privilégios de root. Conceda-o só se você confiar plenamente neste usuário.",
  },
};
