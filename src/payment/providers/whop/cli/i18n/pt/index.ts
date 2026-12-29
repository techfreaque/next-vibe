import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Monitor de eventos da sandbox da Whop",
  titleShort: "Monitor de eventos da sandbox da Whop",
  description: "Encaminha eventos da sandbox da Whop para o webhook local.",
  tags: {
    whop: "Whop",
    cli: "CLI",
    webhook: "Webhook",
  },
  form: {
    fields: {
      checkouts: {
        label: "IDs de pedidos",
        description:
          "Recupere somente os pedidos informados, separados por vírgulas.",
      },
      command: {
        label: "Comando",
      },
      events: {
        label: "Tipos de evento",
        description:
          "Lista opcional de eventos da Whop separados por vírgulas.",
      },
      port: {
        label: "Porta local",
        description: "Porta do servidor de desenvolvimento.",
      },
    },
  },
  errors: {
    validation: {
      title: "Opções inválidas",
      description:
        "Informe os tipos de evento da Whop compatíveis, separados por vírgulas.",
    },
    network: {
      title: "Falha na conexão",
      description:
        "Não foi possível consultar a sandbox da Whop (HTTP {{status}}).",
    },
    unauthorized: {
      title: "É preciso entrar",
      description:
        "Use um servidor de desenvolvimento e as credenciais da sandbox da Whop.",
    },
    forbidden: {
      title: "Acesso negado",
      description:
        "Use um servidor de desenvolvimento e as credenciais da sandbox da Whop.",
    },
    notFound: {
      title: "Monitor indisponível",
      description:
        "Configure WHOP_SANDBOX_API_KEY e WHOP_SANDBOX_WEBHOOK_SECRET.",
    },
    serverError: {
      title: "Falha no monitor",
      description:
        "Não foi possível atualizar o estado local do monitor da Whop.",
    },
    unknown: {
      title: "Erro inesperado",
      description:
        "Não foi possível atualizar o estado local do monitor da Whop.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Monitor encerrado",
    },
    conflict: {
      title: "O monitor já está ativo",
      description: "Já existe um monitor da Whop ativo na porta {{port}}.",
    },
    sandboxOnly:
      "Use um servidor de desenvolvimento e as credenciais da sandbox da Whop.",
    credentials:
      "Configure WHOP_SANDBOX_API_KEY e WHOP_SANDBOX_WEBHOOK_SECRET.",
    events:
      "Informe os tipos de evento da Whop compatíveis, separados por vírgulas.",
    running: "Já existe um monitor da Whop ativo na porta {{port}}.",
    state: "Não foi possível atualizar o estado local do monitor da Whop.",
    account:
      "Não foi possível ler a conta da sandbox da Whop (HTTP {{status}}).",
    poll: "Não foi possível consultar a sandbox da Whop (HTTP {{status}}).",
  },
  success: {
    title: "Monitor encerrado",
    description: "O monitor da sandbox da Whop foi encerrado.",
  },
  status: {
    filtered:
      "Monitorando os pedidos selecionados da sandbox da Whop na porta {{port}}.",
    conflict:
      "Há vários pedidos pagos na sandbox que precisam de revisão antes da recuperação: {{checkouts}}.",
    started: "Monitorando a sandbox da Whop na porta {{port}}.",
    snapshots:
      "Monitorando a sandbox da Whop na porta {{port}} por meio de pagamentos e assinaturas (registro ou consulta do webhook: HTTP {{status}}).",
    stopped: "O monitor da sandbox da Whop foi encerrado.",
    missingBody:
      "Uma entrega da Whop está com o corpo ilegível. Consultando pagamentos e assinaturas.",
    event: "{{event}} {{id}} → HTTP {{status}}",
    unreachable: "{{event}} {{id}} → sem confirmação do webhook local",
  },
};
