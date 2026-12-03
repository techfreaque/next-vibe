import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "SSH",
  type: "SSH",

  enums: {
    authType: {
      password: "Senha",
      privateKey: "Chave privada (PEM)",
      keyAgent: "Agente SSH",
      local: "Máquina local",
    },
    clusterRole: {
      none: "Sem função no cluster",
      controlPlane: "Plano de controle",
      worker: "Worker",
      storage: "Armazenamento",
    },
    shell: {
      bash: "/bin/bash",
      zsh: "/usr/bin/zsh",
      sh: "/bin/sh",
      fish: "/usr/bin/fish",
      dash: "/bin/dash",
      nologin: "/usr/sbin/nologin",
    },
  },

  errors: {
    localModeOnly: {
      title: "Somente em modo local",
      description: "Este recurso só está disponível em LOCAL_MODE",
    },
    adminOnly: {
      title: "Somente administradores",
      description: "Apenas administradores podem acessar recursos da máquina",
    },
    connectionNotFound: "Conexão não encontrada",
    sessionNotFound: "Sessão não encontrada",
    fileNotFound: "Arquivo não encontrado",
    directoryNotFound: "Diretório não encontrado",
    permissionDenied: "Permissão negada",
    sshSecretKeyNotSet:
      "Variável de ambiente JWT_SECRET_KEY não definida. Adicione um valor hexadecimal de 32 bytes para ativar o modo SSH.",
    encryptionFailed: "Falha na criptografia: JWT_SECRET_KEY pode ser inválida",
    noRowReturned: "Nenhuma linha retornada pela inserção",
    notImplemented: {
      test: "Backend SSH ainda não implementado. Ainda não é possível testar conexões remotas.",
      local:
        "Backend SSH ainda não implementado. Deixe connectionId vazio para executar localmente.",
      fileList: "Backend SSH ainda não implementado para listagem de arquivos",
      fileRead: "Backend SSH ainda não implementado para leitura de arquivos",
      fileWrite: "Backend SSH ainda não implementado para gravação de arquivos",
      session:
        "Sessões PTY SSH ainda não implementadas. Use ssh_exec_POST para comandos remotos.",
    },
    fingerprintMismatch:
      "A impressão digital do host mudou. Possível ataque MITM. Use acknowledgeNewFingerprint=true para continuar.",
    noDefaultConnection:
      "Nenhuma conexão SSH padrão configurada. Crie uma conexão e defina-a como padrão.",
    sshConnectionFailed: "Falha na conexão SSH",
    sshAuthFailed: "Falha na autenticação SSH",
    connectTimeout: "Tempo limite de conexão excedido",
    invalidWorkingDir:
      "Diretório de trabalho inválido: deve ser um caminho absoluto sem segmentos '..'",
    invalidPath: "Caminho inválido: deve ser absoluto sem segmentos '..'",
    parentDirNotFound:
      "Diretório pai não encontrado. Defina createDirs=true para criá-lo.",
    commandTimedOut: "Tempo limite do comando excedido",
    cannotDeleteCurrentUser:
      "Não é possível excluir o usuário do processo atual",
    cannotDeleteSystemUser:
      "Não é possível excluir usuários do sistema (uid < 1000)",
    userNotFound: "Usuário não encontrado",
    userAlreadyExists: "Usuário já existe",
    invalidUsername:
      "Nome de usuário inválido: deve ter apenas letras minúsculas, números e hifens, começando por uma letra",
  },

  session: {
    read: {
      get: {
        title: "Ler saída da sessão SSH",
        description: "Lê a saída em buffer de uma sessão SSH ativa",
        fields: {
          sessionId: {
            label: "ID da sessão",
            description: "ID da sessão SSH para leitura",
          },
          waitMs: {
            label: "Espera (ms)",
            description: "Milissegundos para aguardar saída",
          },
          maxBytes: {
            label: "Máximo de bytes",
            description: "Quantidade máxima de bytes para ler",
          },
        },
        response: {
          output: { title: "Saída" },
          eof: { title: "EOF" },
          status: { title: "Status" },
        },
        success: {
          title: "Saída da sessão lida",
          description: "Saída da sessão lida com sucesso",
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "Parâmetros inválidos para leitura da sessão",
          },
          unauthorized: {
            title: "Não autorizado",
            description: "Autenticação necessária",
          },
          forbidden: { title: "Acesso negado", description: "Acesso negado" },
          server: {
            title: "Erro no servidor",
            description: "Falha ao ler a saída da sessão",
          },
          notFound: {
            title: "Sessão não encontrada",
            description: "Sessão SSH não encontrada",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro inesperado",
          },
          unsavedChanges: {
            title: "Alterações não salvas",
            description: "Alterações não salvas detectadas",
          },
          conflict: { title: "Conflito", description: "Ocorreu um conflito" },
          network: {
            title: "Erro de rede",
            description: "Ocorreu um erro de rede",
          },
        },
      },
    },
    close: {
      post: {
        title: "Encerrar sessão SSH",
        description: "Encerra uma sessão SSH ativa",
        fields: {
          sessionId: {
            label: "ID da sessão",
            description: "ID da sessão SSH para encerrar",
          },
        },
        response: {
          ok: { title: "Sucesso" },
        },
        success: {
          title: "Sessão encerrada",
          description: "Sessão SSH encerrada com sucesso",
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "Parâmetros inválidos para encerramento da sessão",
          },
          unauthorized: {
            title: "Não autorizado",
            description: "Autenticação necessária",
          },
          forbidden: { title: "Acesso negado", description: "Acesso negado" },
          server: {
            title: "Erro no servidor",
            description: "Falha ao encerrar a sessão",
          },
          notFound: {
            title: "Sessão não encontrada",
            description: "Sessão SSH não encontrada",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro inesperado",
          },
          unsavedChanges: {
            title: "Alterações não salvas",
            description: "Alterações não salvas detectadas",
          },
          conflict: { title: "Conflito", description: "Ocorreu um conflito" },
          network: {
            title: "Erro de rede",
            description: "Ocorreu um erro de rede",
          },
        },
      },
    },
    write: {
      post: {
        title: "Enviar entrada para sessão SSH",
        description: "Envia entrada para uma sessão SSH ativa",
        fields: {
          sessionId: {
            label: "ID da sessão",
            description: "ID da sessão SSH de destino",
          },
          input: {
            label: "Entrada",
            description: "Texto de entrada a enviar para a sessão",
          },
          raw: {
            label: "Bruto",
            description: "Enviar entrada como bytes brutos sem quebra de linha",
          },
        },
        response: {
          ok: { title: "Sucesso" },
        },
        success: {
          title: "Entrada enviada",
          description: "Entrada gravada na sessão com sucesso",
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "Parâmetros de gravação inválidos",
          },
          unauthorized: {
            title: "Não autorizado",
            description: "Autenticação necessária",
          },
          forbidden: { title: "Acesso negado", description: "Acesso negado" },
          server: {
            title: "Erro no servidor",
            description: "Falha ao enviar entrada para a sessão",
          },
          notFound: {
            title: "Sessão não encontrada",
            description: "Sessão SSH não encontrada",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro inesperado",
          },
          unsavedChanges: {
            title: "Alterações não salvas",
            description: "Alterações não salvas detectadas",
          },
          conflict: { title: "Conflito", description: "Ocorreu um conflito" },
          network: {
            title: "Erro de rede",
            description: "Ocorreu um erro de rede",
          },
        },
      },
    },
    open: {
      post: {
        title: "Abrir sessão SSH",
        description: "Abre uma sessão interativa de terminal SSH",
        fields: {
          connectionId: {
            label: "ID da conexão",
            description: "ID da conexão SSH a usar",
          },
          name: {
            label: "Nome da sessão",
            description: "Nome opcional para a sessão",
          },
          cols: {
            label: "Colunas",
            description: "Largura do terminal em colunas",
          },
          rows: {
            label: "Linhas",
            description: "Altura do terminal em linhas",
          },
        },
        disconnected: "Desconectado",
        response: {
          sessionId: { title: "ID da sessão" },
          status: { title: "Status" },
          shell: { title: "Shell" },
        },
        success: {
          title: "Sessão aberta",
          description: "Sessão SSH aberta com sucesso",
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "Parâmetros de sessão inválidos",
          },
          unauthorized: {
            title: "Não autorizado",
            description: "Autenticação necessária",
          },
          forbidden: { title: "Acesso negado", description: "Acesso negado" },
          server: {
            title: "Erro no servidor",
            description: "Falha ao abrir a sessão",
          },
          notFound: {
            title: "Conexão não encontrada",
            description: "Conexão SSH não encontrada",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro inesperado",
          },
          unsavedChanges: {
            title: "Alterações não salvas",
            description: "Alterações não salvas detectadas",
          },
          conflict: { title: "Conflito", description: "Ocorreu um conflito" },
          network: {
            title: "Erro de rede",
            description: "Ocorreu um erro de rede",
          },
        },
      },
    },
  },

  terminal: {
    get: {
      title: "Terminal SSH",
      description: "Widget interativo de terminal SSH",
      response: {
        ok: { title: "Terminal pronto" },
      },
      success: {
        title: "Terminal pronto",
        description: "O terminal SSH está pronto",
      },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação necessária",
        },
        server: { title: "Erro no servidor", description: "Erro no terminal" },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Alterações não salvas detectadas",
        },
        notFound: {
          title: "Não encontrado",
          description: "Recurso não encontrado",
        },
        conflict: { title: "Conflito", description: "Ocorreu um conflito" },
        network: {
          title: "Erro de rede",
          description: "Ocorreu um erro de rede",
        },
        validation: {
          title: "Erro de validação",
          description: "Falha na validação",
        },
        forbidden: { title: "Acesso negado", description: "Acesso negado" },
      },
    },
  },

  files: {
    read: {
      get: {
        title: "Ler arquivo remoto",
        description: "Lê o conteúdo de um arquivo via SSH",
        fields: {
          connectionId: {
            label: "ID da conexão",
            description: "Conexão SSH a usar",
            placeholder: "uuid",
          },
          path: {
            label: "Caminho do arquivo",
            description: "Caminho absoluto até o arquivo",
            placeholder: "/etc/hosts",
          },
          maxBytes: {
            label: "Máximo de bytes",
            description: "Quantidade máxima de bytes para ler",
            placeholder: "102400",
          },
          offset: {
            label: "Deslocamento",
            description: "Deslocamento em bytes onde iniciar a leitura",
            placeholder: "0",
          },
        },
        response: {
          content: { title: "Conteúdo" },
          size: { title: "Tamanho" },
          truncated: { title: "Truncado" },
          encoding: { title: "Codificação" },
        },
        success: {
          title: "Arquivo lido",
          description: "Conteúdo do arquivo obtido com sucesso",
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "Parâmetros inválidos para leitura do arquivo",
          },
          unauthorized: {
            title: "Não autorizado",
            description: "Autenticação necessária",
          },
          forbidden: { title: "Acesso negado", description: "Acesso negado" },
          server: {
            title: "Erro no servidor",
            description: "Falha ao ler o arquivo",
          },
          notFound: {
            title: "Arquivo não encontrado",
            description: "Arquivo ou conexão não encontrados",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro inesperado",
          },
          unsavedChanges: {
            title: "Alterações não salvas",
            description: "Alterações não salvas detectadas",
          },
          conflict: { title: "Conflito", description: "Ocorreu um conflito" },
          network: {
            title: "Erro de rede",
            description: "Ocorreu um erro de rede",
          },
        },
      },
    },
    list: {
      get: {
        title: "Listar arquivos remotos",
        description: "Lista arquivos em um diretório remoto via SSH",
        fields: {
          connectionId: {
            label: "ID da conexão",
            description: "Conexão SSH a usar",
            placeholder: "uuid",
          },
          path: {
            label: "Caminho do diretório",
            description: "Caminho absoluto até o diretório",
            placeholder: "/",
          },
        },
        response: {
          entries: { title: "Itens" },
          currentPath: { title: "Caminho atual" },
        },
        success: {
          title: "Diretório listado",
          description: "Conteúdo do diretório obtido com sucesso",
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "Parâmetros de listagem inválidos",
          },
          unauthorized: {
            title: "Não autorizado",
            description: "Autenticação necessária",
          },
          forbidden: { title: "Acesso negado", description: "Acesso negado" },
          server: {
            title: "Erro no servidor",
            description: "Falha ao listar o diretório",
          },
          notFound: {
            title: "Não encontrado",
            description: "Diretório ou conexão não encontrados",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro inesperado",
          },
          unsavedChanges: {
            title: "Alterações não salvas",
            description: "Alterações não salvas detectadas",
          },
          conflict: { title: "Conflito", description: "Ocorreu um conflito" },
          network: {
            title: "Erro de rede",
            description: "Ocorreu um erro de rede",
          },
        },
      },
    },
    write: {
      post: {
        title: "Gravar arquivo remoto",
        description: "Grava conteúdo em um arquivo via SSH",
        fields: {
          connectionId: {
            label: "ID da conexão",
            description: "Conexão SSH a usar",
            placeholder: "uuid",
          },
          path: {
            label: "Caminho do arquivo",
            description: "Caminho absoluto de destino",
            placeholder: "/tmp/file.txt",
          },
          content: {
            label: "Conteúdo",
            description: "Conteúdo a gravar no arquivo",
            placeholder: "conteúdo do arquivo",
          },
          createDirs: {
            label: "Criar diretórios",
            description: "Criar diretórios pai se não existirem",
          },
        },
        response: {
          ok: { title: "Sucesso" },
          bytesWritten: { title: "Bytes gravados" },
        },
        success: {
          title: "Arquivo gravado",
          description: "Arquivo gravado com sucesso",
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "Parâmetros inválidos para gravação do arquivo",
          },
          unauthorized: {
            title: "Não autorizado",
            description: "Autenticação necessária",
          },
          forbidden: { title: "Acesso negado", description: "Acesso negado" },
          server: {
            title: "Erro no servidor",
            description: "Falha ao gravar o arquivo",
          },
          notFound: {
            title: "Não encontrado",
            description: "Caminho ou conexão não encontrados",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro inesperado",
          },
          unsavedChanges: {
            title: "Alterações não salvas",
            description: "Alterações não salvas detectadas",
          },
          conflict: { title: "Conflito", description: "Ocorreu um conflito" },
          network: {
            title: "Erro de rede",
            description: "Ocorreu um erro de rede",
          },
        },
      },
    },
  },

  linux: {
    users: {
      list: {
        get: {
          title: "Listar usuários Linux",
          description: "Lista usuários Linux em um servidor remoto via SSH",
          response: {
            users: { title: "Usuários" },
          },
          success: {
            title: "Usuários listados",
            description: "Usuários Linux obtidos com sucesso",
          },
          errors: {
            validation: {
              title: "Erro de validação",
              description: "Falha na validação",
            },
            unauthorized: {
              title: "Não autorizado",
              description: "Autenticação necessária",
            },
            forbidden: { title: "Acesso negado", description: "Acesso negado" },
            server: {
              title: "Erro no servidor",
              description: "Falha ao listar usuários",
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
              description: "Alterações não salvas detectadas",
            },
            conflict: {
              title: "Conflito",
              description: "Ocorreu um conflito",
            },
            network: {
              title: "Erro de rede",
              description: "Ocorreu um erro de rede",
            },
          },
        },
      },
      username: {
        delete: {
          title: "Excluir usuário Linux",
          description: "Exclui um usuário Linux de um servidor remoto via SSH",
          fields: {
            removeHome: {
              label: "Remover diretório home",
              description: "Também remover o diretório home do usuário",
            },
          },
          response: {
            ok: { title: "Sucesso" },
          },
          success: {
            title: "Usuário excluído",
            description: "Usuário Linux excluído com sucesso",
          },
          errors: {
            validation: {
              title: "Erro de validação",
              description: "Falha na validação",
            },
            unauthorized: {
              title: "Não autorizado",
              description: "Autenticação necessária",
            },
            forbidden: { title: "Acesso negado", description: "Acesso negado" },
            server: {
              title: "Erro no servidor",
              description: "Falha ao excluir usuário",
            },
            notFound: {
              title: "Usuário não encontrado",
              description: "Usuário Linux não encontrado",
            },
            unknown: {
              title: "Erro desconhecido",
              description: "Ocorreu um erro inesperado",
            },
            unsavedChanges: {
              title: "Alterações não salvas",
              description: "Alterações não salvas detectadas",
            },
            conflict: {
              title: "Conflito",
              description: "Ocorreu um conflito",
            },
            network: {
              title: "Erro de rede",
              description: "Ocorreu um erro de rede",
            },
          },
        },
      },
      create: {
        post: {
          title: "Criar usuário Linux",
          description: "Cria um usuário Linux em um servidor remoto via SSH",
          fields: {
            username: {
              label: "Nome de usuário",
              description: "Nome de usuário para a nova conta",
              placeholder: "deploy",
            },
            groups: {
              label: "Grupos",
              description: "Grupos adicionais para incluir o usuário",
              placeholder: "sudo,docker",
            },
            shell: {
              label: "Shell",
              description: "Shell de entrada do usuário",
              placeholder: "/bin/bash",
            },
            homeDir: {
              label: "Diretório home",
              description: "Caminho do diretório home",
              placeholder: "/home/deploy",
            },
            sudoAccess: {
              label: "Acesso sudo",
              description: "Conceder permissão sudo ao usuário",
            },
          },
          response: {
            ok: { title: "Sucesso" },
            uid: { title: "UID" },
            gid: { title: "GID" },
            homeDirectory: { title: "Diretório home" },
            shell: { title: "Shell" },
          },
          success: {
            title: "Usuário criado",
            description: "Usuário Linux criado com sucesso",
          },
          errors: {
            validation: {
              title: "Erro de validação",
              description: "Falha na validação",
            },
            unauthorized: {
              title: "Não autorizado",
              description: "Autenticação necessária",
            },
            forbidden: { title: "Acesso negado", description: "Acesso negado" },
            server: {
              title: "Erro no servidor",
              description: "Falha ao criar usuário",
            },
            notFound: {
              title: "Não encontrado",
              description: "Conexão não encontrada",
            },
            unknown: {
              title: "Erro desconhecido",
              description: "Ocorreu um erro inesperado",
            },
            unsavedChanges: {
              title: "Alterações não salvas",
              description: "Alterações não salvas detectadas",
            },
            conflict: {
              title: "Conflito",
              description: "Ocorreu um conflito",
            },
            network: {
              title: "Erro de rede",
              description: "Ocorreu um erro de rede",
            },
          },
        },
      },
    },
  },

  exec: {
    post: {
      title: "Executar comando SSH",
      description: "Executa um comando em um servidor remoto via SSH",
      fields: {
        connectionId: {
          label: "ID da conexão",
          description: "Conexão SSH a usar",
          placeholder: "uuid",
        },
        command: {
          label: "Comando",
          description: "Comando a executar",
          placeholder: "ls -la",
        },
        workingDir: {
          label: "Diretório de trabalho",
          description: "Diretório de trabalho para o comando",
          placeholder: "/home/user",
        },
        timeoutMs: {
          label: "Tempo limite (ms)",
          description: "Tempo limite do comando em milissegundos",
          placeholder: "30000",
        },
      },
      response: {
        stdout: { title: "Stdout" },
        stderr: { title: "Stderr" },
        exitCode: { title: "Código de saída" },
        status: { title: "Status" },
        durationMs: { title: "Duração (ms)" },
        backend: { title: "Backend" },
        truncated: { title: "Truncado" },
      },
      success: {
        title: "Comando executado",
        description: "Comando executado com sucesso",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Parâmetros do comando inválidos",
        },
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação necessária",
        },
        forbidden: { title: "Acesso negado", description: "Acesso negado" },
        server: {
          title: "Erro no servidor",
          description: "Falha ao executar o comando",
        },
        notFound: {
          title: "Conexão não encontrada",
          description: "Conexão SSH não encontrada",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Alterações não salvas detectadas",
        },
        conflict: { title: "Conflito", description: "Ocorreu um conflito" },
        network: {
          title: "Erro de rede",
          description: "Ocorreu um erro de rede",
        },
      },
    },
  },

  connections: {
    id: {
      get: {
        title: "Obter conexão SSH",
        description: "Obtém detalhes de uma conexão SSH",
        response: {
          id: { title: "ID" },
          label: { title: "Rótulo" },
          host: { title: "Host" },
          port: { title: "Porta" },
          username: { title: "Nome de usuário" },
          authType: { title: "Tipo de autenticação" },
          isDefault: { title: "Padrão" },
          fingerprint: { title: "Impressão digital" },
          notes: { title: "Observações" },
          createdAt: { title: "Criado em" },
        },
        success: {
          title: "Conexão encontrada",
          description: "Conexão SSH obtida com sucesso",
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "Falha na validação",
          },
          unauthorized: {
            title: "Não autorizado",
            description: "Autenticação necessária",
          },
          forbidden: { title: "Acesso negado", description: "Acesso negado" },
          server: {
            title: "Erro no servidor",
            description: "Falha ao obter a conexão",
          },
          notFound: {
            title: "Conexão não encontrada",
            description: "Conexão SSH não encontrada",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro inesperado",
          },
          unsavedChanges: {
            title: "Alterações não salvas",
            description: "Alterações não salvas detectadas",
          },
          conflict: { title: "Conflito", description: "Ocorreu um conflito" },
          network: {
            title: "Erro de rede",
            description: "Ocorreu um erro de rede",
          },
        },
      },
    },
    list: {
      get: {
        title: "Listar conexões SSH",
        description: "Lista todas as conexões SSH",
        response: {
          connections: { title: "Conexões" },
        },
        success: {
          title: "Conexões listadas",
          description: "Conexões SSH obtidas com sucesso",
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "Falha na validação",
          },
          unauthorized: {
            title: "Não autorizado",
            description: "Autenticação necessária",
          },
          forbidden: { title: "Acesso negado", description: "Acesso negado" },
          server: {
            title: "Erro no servidor",
            description: "Falha ao listar conexões",
          },
          notFound: {
            title: "Não encontrado",
            description: "Nenhuma conexão encontrada",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro inesperado",
          },
          unsavedChanges: {
            title: "Alterações não salvas",
            description: "Alterações não salvas detectadas",
          },
          conflict: { title: "Conflito", description: "Ocorreu um conflito" },
          network: {
            title: "Erro de rede",
            description: "Ocorreu um erro de rede",
          },
        },
      },
    },
    create: {
      post: {
        title: "Criar conexão SSH",
        description: "Cria uma nova conexão SSH",
        fields: {
          label: {
            label: "Rótulo",
            description: "Nome amigável para a conexão",
            placeholder: "prod-web-01",
          },
          host: {
            label: "Host",
            description: "Hostname ou IP do servidor SSH",
            placeholder: "192.168.1.1",
          },
          port: {
            label: "Porta",
            description: "Porta do servidor SSH",
            placeholder: "22",
          },
          username: {
            label: "Nome de usuário",
            description: "Nome de usuário SSH",
            placeholder: "deploy",
          },
          authType: {
            label: "Tipo de autenticação",
            description: "Método de autenticação",
          },
          secret: {
            label: "Segredo",
            description: "Senha ou chave privada",
          },
          passphrase: {
            label: "Frase secreta",
            description: "Frase secreta da chave privada (se houver)",
          },
          isDefault: {
            label: "Padrão",
            description: "Definir como conexão padrão",
          },
          clusterRole: {
            label: "Função no cluster",
            description: "Função deste servidor no cluster k8s",
          },
          notes: {
            label: "Observações",
            description: "Observações opcionais sobre esta conexão",
          },
        },
        response: {
          id: { title: "ID" },
        },
        success: {
          title: "Conexão criada",
          description: "Conexão SSH criada com sucesso",
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "Parâmetros de conexão inválidos",
          },
          unauthorized: {
            title: "Não autorizado",
            description: "Autenticação necessária",
          },
          forbidden: { title: "Acesso negado", description: "Acesso negado" },
          server: {
            title: "Erro no servidor",
            description: "Falha ao criar a conexão",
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
            description: "Alterações não salvas detectadas",
          },
          conflict: { title: "Conflito", description: "Ocorreu um conflito" },
          network: {
            title: "Erro de rede",
            description: "Ocorreu um erro de rede",
          },
        },
      },
    },
    test: {
      post: {
        title: "Testar conexão SSH",
        description: "Testa uma conexão SSH",
        fields: {
          connectionId: {
            label: "ID da conexão",
            description: "ID da conexão SSH a testar",
            placeholder: "uuid",
          },
          acknowledgeNewFingerprint: {
            label: "Confirmar impressão digital",
            description: "Confirmar a nova impressão digital do host",
            placeholder: "false",
          },
        },
        response: {
          ok: { title: "Sucesso" },
          latencyMs: { title: "Latência (ms)" },
          fingerprint: { title: "Impressão digital" },
          fingerprintChanged: { title: "Impressão digital alterada" },
        },
        success: {
          title: "Conexão bem-sucedida",
          description: "Teste de conexão SSH aprovado",
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "Parâmetros de teste inválidos",
          },
          unauthorized: {
            title: "Não autorizado",
            description: "Autenticação necessária",
          },
          forbidden: { title: "Acesso negado", description: "Acesso negado" },
          server: {
            title: "Erro no servidor",
            description: "Falha no teste de conexão",
          },
          notFound: {
            title: "Conexão não encontrada",
            description: "Conexão SSH não encontrada",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro inesperado",
          },
          unsavedChanges: {
            title: "Alterações não salvas",
            description: "Alterações não salvas detectadas",
          },
          conflict: { title: "Conflito", description: "Ocorreu um conflito" },
          network: {
            title: "Erro de rede",
            description: "Ocorreu um erro de rede",
          },
        },
      },
    },
  },
};
