import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Cliente IMAP",

  title: "Sincronização IMAP",
  titleShort: "Sincronização IMAP",
  description: "Serviço de sincronização IMAP",
  container: {
    title: "Configuração da sincronização IMAP",
    description: "Defina os parâmetros de sincronização IMAP.",
  },
  accountIds: {
    label: "IDs das contas",
    description: "IDs das contas IMAP que você quer sincronizar",
    placeholder: "Separe os IDs das contas por vírgula",
  },
  force: {
    label: "Forçar sincronização",
    description: "Sincronize mesmo que a última sincronização seja recente.",
  },
  dryRun: {
    label: "Simular",
    description: "Teste a operação sem aplicar alterações.",
  },
  maxMessages: {
    label: "Máximo de mensagens",
    description: "Limite de mensagens a sincronizar por pasta",
    placeholder: "Informe o limite de mensagens",
  },
  post: {
    title: "Sincronizar",
    description: "Endpoint de sincronização",
    form: {
      title: "Configuração da sincronização",
      description: "Defina os parâmetros de sincronização.",
    },
    response: {
      title: "Resposta",
      description: "Dados retornados pela sincronização",
      result: {
        title: "Resultados da sincronização",
        description: "Resultados detalhados da sincronização",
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
        title: "Acesso não autorizado",
        description: "Entre para continuar.",
      },
      validation: {
        title: "Erro de validação",
        description: "Os parâmetros da solicitação são inválidos.",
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
        description: "Você não tem permissão para acessar este recurso.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de dados.",
      },
    },
    success: {
      title: "Sucesso",
      description: "A operação foi concluída.",
    },
  },
  errors: {
    unauthorized: {
      title: "Acesso não autorizado",
      description: "Entre para continuar.",
    },
    validation: {
      title: "Erro de validação",
      description: "Os parâmetros da solicitação são inválidos.",
    },
    server: {
      title: "Erro no servidor",
      description: "Ocorreu um erro interno no servidor",
      detail_sync: "A sincronização falhou: {{error}}",
      detail_status:
        "Não foi possível consultar o status da sincronização: {{error}}",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro desconhecido",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Você não tem permissão para acessar este recurso.",
    },
  },
  success: {
    title: "Sucesso",
    description: "A operação foi concluída.",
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
};
