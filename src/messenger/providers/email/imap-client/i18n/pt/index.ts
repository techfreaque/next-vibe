import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Cliente IMAP",
  tag: "Cliente IMAP",
  tags: {
    health: "Integridade",
    monitoring: "Monitoramento",
    sync: "Sincronização",
    accounts: "Contas",
    folders: "Pastas",
    messages: "Mensagens",
    config: "Configuração",
  },
  messages: {
    tag: "Mensagens",
    id: {
      widget: {
        markRead: "Marcar como lida",
        markUnread: "Marcar como não lida",
        flag: "Sinalizar",
        unflag: "Retirar sinalização",
      },
    },
    errors: {
      server: { title: "Erro no servidor" },
      notFound: { title: "Mensagem não encontrada" },
      accountNotFound: { title: "Conta não encontrada" },
      syncFailed: { title: "Falha na sincronização" },
      syncSuccess: { message: "Mensagens sincronizadas" },
      list: {
        get: {
          errors: {
            server: { title: "Erro no servidor ao listar as mensagens" },
          },
        },
      },
    },
  },
  sync: {
    category: "Cliente IMAP",

    title: "Sincronização IMAP",
    description: "Serviço de sincronização IMAP",
    container: {
      title: "Configuração da sincronização IMAP",
      description: "Ajuste os parâmetros da sincronização IMAP",
    },
    accountIds: {
      label: "IDs das contas",
      description: "IDs das contas IMAP que você quer sincronizar",
      placeholder: "Digite os IDs das contas separados por vírgula",
    },
    force: {
      label: "Forçar sincronização",
      description: "Sincroniza mesmo que a última sincronização seja recente",
    },
    dryRun: {
      label: "Simular",
      description: "Teste a operação sem aplicar alterações",
    },
    maxMessages: {
      label: "Máximo de mensagens",
      description: "Limite de mensagens para sincronizar em cada pasta",
      placeholder: "Digite o número máximo de mensagens",
    },
    post: {
      title: "Sincronizar",
      description: "Endpoint de sincronização",
      form: {
        title: "Configuração da sincronização",
        description: "Ajuste os parâmetros da sincronização",
      },
      response: {
        title: "Resposta",
        description: "Dados retornados pela sincronização",
        result: {
          title: "Resultados da sincronização",
          description: "Detalhes da sincronização",
          accountsProcessed: "Contas processadas",
          foldersProcessed: "Pastas processadas",
          messagesProcessed: "Mensagens processadas",
          messagesAdded: "Mensagens adicionadas",
          messagesUpdated: "Mensagens atualizadas",
          messagesDeleted: "Mensagens excluídas",
          duration: "Duração",
        },
        errors: {
          error: {
            title: "Erro de sincronização",
            description: "Detalhes do erro",
            code: "Código do erro",
            message: "Mensagem de erro",
          },
        },
      },
      errors: {
        unauthorized: {
          title: "Autenticação necessária",
          description: "É preciso se autenticar",
        },
        validation: {
          title: "Erro de validação",
          description: "Parâmetros de solicitação inválidos",
        },
        server: {
          title: "Erro no servidor",
          description: "Ocorreu um erro interno no servidor",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro desconhecido",
        },
        network: {
          title: "Erro de rede",
          description: "Ocorreu um erro de rede",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Acesso negado",
        },
        notFound: {
          title: "Não encontrado",
          description: "Recurso não encontrado",
        },
        conflict: {
          title: "Conflito",
          description: "Ocorreu um conflito de dados",
        },
      },
      success: {
        title: "Sucesso",
        description: "Operação concluída",
      },
    },
    errors: {
      unauthorized: {
        title: "Autenticação necessária",
        description: "É preciso se autenticar",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de solicitação inválidos",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso negado",
      },
    },
    success: {
      title: "Sucesso",
      description: "Operação concluída",
    },
    widget: {
      title: "Sincronização IMAP completa",
      options: "Opções de sincronização",
      noAccounts: "Nenhuma conta IMAP configurada",
      result: "Resultado da sincronização",
      duration: "Duração",
      errors: "Erros",
      accountsProcessed: "Contas processadas",
      foldersProcessed: "Pastas processadas",
      messagesProcessed: "Mensagens processadas",
      messagesAdded: "Mensagens adicionadas",
      messagesUpdated: "Mensagens atualizadas",
      messagesDeleted: "Mensagens excluídas",
      submit: "Iniciar sincronização",
      submitting: "Sincronizando...",
    },
  },
  imapErrors: {
    accounts: {
      post: {
        error: {
          duplicate: {
            title: "A conta já existe",
          },
          server: {
            title: "Erro no servidor ao criar a conta",
          },
        },
      },
      get: {
        error: {
          not_found: {
            title: "Conta não encontrada",
          },
          server: {
            title: "Erro no servidor ao consultar a conta",
          },
        },
      },
      put: {
        error: {
          not_found: {
            title: "Conta não encontrada",
          },
          duplicate: {
            title: "Já existe uma conta com este e-mail",
          },
          server: {
            title: "Erro no servidor ao atualizar a conta",
          },
        },
      },
      delete: {
        error: {
          not_found: {
            title: "Conta não encontrada",
          },
          server: {
            title: "Erro no servidor ao excluir a conta",
          },
        },
        success: {
          title: "Conta excluída",
        },
      },
    },
    folders: {
      get: {
        error: {
          not_found: {
            title: "Pasta não encontrada",
          },
          server: {
            title: "Erro no servidor ao consultar a pasta",
          },
        },
      },
      sync: {
        error: {
          missing_account: {
            title:
              "Não foi possível sincronizar a pasta porque a conta não foi encontrada",
          },
        },
      },
    },
    messages: {
      get: {
        error: {
          not_found: {
            title: "Mensagem não encontrada",
          },
          server: {
            title: "Erro no servidor ao consultar a mensagem",
          },
        },
      },
    },
    connection: {
      failed: "Falha na conexão",
      timeout: {
        title: "A conexão excedeu o tempo limite",
      },
      test: {
        failed: "Falha no teste de conexão",
      },
      close: {
        failed: "Falha ao fechar a conexão",
      },
      folders: {
        list: {
          failed: "Falha ao listar as pastas",
        },
      },
      messages: {
        list: {
          failed: "Falha ao listar as mensagens",
        },
      },
    },
    sync: {
      failed: "Falha na sincronização",
      account: {
        failed: "Falha ao sincronizar a conta: {{error}}",
      },
      folder: {
        failed: "Falha ao sincronizar a pasta",
      },
      message: {
        failed: "Falha ao sincronizar a mensagem",
      },
      post: {
        error: {
          server: {
            title: "Erro no servidor durante a sincronização",
          },
        },
      },
    },
    validation: {
      account: {
        username: {
          required: "Informe o nome de usuário",
        },
        port: {
          invalid: "Número de porta inválido",
        },
        host: {
          invalid: "Host inválido",
        },
      },
    },
  },
  imap: {
    "example.com": "imap.example.com",
    "gmail.com": "imap.gmail.com",
    connection: {
      test: {
        success: "Teste de conexão concluído",
        failed: "Falha no teste de conexão",
        timeout: "O teste de conexão excedeu o tempo limite",
      },
    },
    sync: {
      messages: {
        accounts: {
          success: "Todas as contas foram sincronizadas",
          successWithErrors: "Contas sincronizadas com erros",
        },
        account: {
          success: "Conta sincronizada",
          successWithErrors: "Conta sincronizada com erros",
        },
        folders: {
          success: "Pastas sincronizadas",
          successWithErrors: "Pastas sincronizadas com erros",
        },
        messages: {
          success: "Mensagens sincronizadas",
          successWithErrors: "Mensagens sincronizadas com erros",
        },
      },
      errors: {
        default: "Falha na sincronização IMAP",
        account_failed: "Falha ao sincronizar a conta: {{error}}",
        folder_sync_failed: "Falha ao sincronizar a pasta: {{error}}",
        message_sync_error: "Erro ao sincronizar a mensagem",
        message_sync_failed: "Falha ao sincronizar a mensagem",
      },
    },
  },
  enums: {
    loggingLevel: {
      error: "Erro",
      warn: "Aviso",
      info: "Informação",
      debug: "Depuração",
    },
    syncStatus: {
      pending: "Pendente",
      syncing: "Sincronizando",
      synced: "Sincronizado",
      error: "Erro",
    },
    overallSyncStatus: {
      idle: "Ocioso",
      running: "Em andamento",
      completed: "Concluída",
      failed: "Falhou",
      cancelled: "Cancelada",
    },
    sortOrder: {
      asc: "Crescente",
      desc: "Decrescente",
    },
    authMethod: {
      plain: "Texto simples (PLAIN)",
      oauth2: "OAuth2",
      xoauth2: "XOAuth2",
    },
    imapAuthMethod: {
      plain: "Texto simples (PLAIN)",
      oauth2: "OAuth2",
      xoauth2: "XOAuth2",
    },
    specialUseType: {
      inbox: "Caixa de entrada",
      sent: "Enviadas",
      drafts: "Rascunhos",
      trash: "Lixeira",
      junk: "Spam",
      archive: "Arquivo",
    },
    folderSortField: {
      name: "Nome",
      displayName: "Nome de exibição",
      messageCount: "Total de mensagens",
      unseenCount: "Mensagens não lidas",
      createdAt: "Data de criação",
    },
    accountSortField: {
      name: "Nome",
      email: "E-mail",
      host: "Servidor",
      enabled: "Ativo",
      lastSyncAt: "Última sincronização",
      createdAt: "Data de criação",
    },
    connectionStatus: {
      disconnected: "Desconectado",
      connecting: "Conectando",
      connected: "Conectado",
      error: "Erro",
      timeout: "Tempo limite excedido",
    },
    syncStatusFilter: {
      all: "Todos os status de sincronização",
    },
    accountStatusFilter: {
      all: "Todos os status de conta",
      enabled: "Ativo",
      disabled: "Inativo",
    },
    accountFilter: {
      all: "Todas as contas",
    },
    messageSortField: {
      subject: "Assunto",
      senderName: "Nome do remetente",
      senderEmail: "E-mail do remetente",
      recipientEmail: "E-mail do destinatário",
      recipientName: "Nome do destinatário",
      isRead: "Status de leitura",
      isFlagged: "Sinalizadas",
      messageSize: "Tamanho da mensagem",
      sentAt: "Data de envio",
      createdAt: "Data de criação",
    },
    messageStatusFilter: {
      all: "Todas as mensagens",
      read: "Lidas",
      unread: "Não lidas",
      flagged: "Sinalizadas",
      unflagged: "Sem sinalização",
      draft: "Rascunhos",
      deleted: "Excluídas",
      hasAttachments: "Com anexos",
      noAttachments: "Sem anexos",
    },
    healthStatus: {
      healthy: "Normal",
      warning: "Aviso",
      error: "Erro",
      maintenance: "Em manutenção",
    },
    performanceStatus: {
      good: "Bom",
      warning: "Aviso",
      error: "Erro",
    },
  },
};
