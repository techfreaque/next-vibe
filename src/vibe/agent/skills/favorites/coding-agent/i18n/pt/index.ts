import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "IA",
  tags: {
    setup: "Configuração",
  },
  get: {
    title: "Seu agente de código",
    description:
      "Configure um agente de código que roda no seu próprio plano do Claude, ChatGPT ou Gemini.",
    intro:
      "Use o plano que você já paga. O agente trabalha na pasta do seu projeto e as respostas não gastam créditos.",
  },
  post: {
    title: "Salvar agente de código",
    description:
      "Salva um agente no seu próprio plano como favorito do Vibe Coder.",
    saved: "Agente salvo",
  },
  fields: {
    provider: {
      label: "Seu plano",
      description: "O plano em que o agente roda.",
    },
    cwd: {
      label: "Pasta do projeto",
      description:
        "Caminho completo da pasta deste computador em que o agente trabalha.",
    },
    sandbox: {
      label: "O que ele pode fazer?",
      description: "Quanto o agente pode mudar neste computador.",
    },
    effort: {
      label: "Esforço de raciocínio",
      description:
        "Quanto maior, mais ele pensa e mais rápido gasta seu plano. O padrão serve para a maioria das tarefas.",
    },
  },
  subscriptions: {
    "claude-code": {
      name: "Claude",
      plan: "Claude Pro ou Max",
    },
    codex: {
      name: "ChatGPT",
      plan: "ChatGPT Plus ou Pro",
    },
    antigravity: {
      name: "Gemini",
      plan: "Google AI Pro ou Ultra",
    },
  },
  access: {
    "read-only": {
      label: "Só ler",
      description: "Ele lê seus arquivos e responde. Não muda nada.",
    },
    "workspace-write": {
      label: "Editar este projeto",
      description: "Ele só edita arquivos da pasta do projeto.",
    },
    "danger-full-access": {
      label: "Acesso total",
      description:
        "Ele pode mudar qualquer arquivo e rodar qualquer comando neste computador.",
    },
  },
  effort: {
    auto: "Padrão",
    low: "Baixo",
    medium: "Médio",
    high: "Alto",
    xhigh: "Muito alto",
    max: "Máximo",
    ultra: "Ultra",
  },
  state: {
    signedInAs: "Conectado como {{email}}",
    signedIn: "Conectado",
    signedOut: "Não conectado",
    notInstalled: "Não instalado",
  },
  setup: {
    installHint:
      "{{name}} ainda não está neste computador. Instale e abra esta página de novo.",
    install: "Instalar {{name}}",
    signIn: "Entrar",
    signInHint: "Entre com sua conta {{plan}}. Leva cerca de um minuto.",
    save: "Salvar e usar",
    saving: "Salvando…",
    ready: "{{name}} está pronto e selecionado para seu próximo chat.",
    startChat: "Começar um chat",
    edit: "Mudar configurações",
  },
  errors: {
    validation: {
      title: "Requisição inválida",
      description: "Confira a pasta e o nível de acesso.",
    },
    network: {
      title: "Erro de conexão",
      description: "Nada foi salvo. Confira sua conexão e tente de novo.",
    },
    unauthorized: {
      title: "Faça login",
      description: "Entre para configurar um agente.",
    },
    forbidden: {
      title: "Sem permissão",
      description: "Só administradores podem configurar um agente.",
    },
    notFound: {
      title: "Agente não encontrado",
      description: "Esse agente não existe mais. Configure de novo.",
    },
    server: {
      title: "Algo deu errado",
      description: "Nada foi salvo. Tente de novo.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Nada foi salvo. Tente de novo.",
    },
    unsaved: {
      title: "Alterações não salvas",
      description: "Suas alterações ainda não foram salvas.",
    },
    conflict: {
      title: "O agente mudou",
      description:
        "O agente foi alterado em outro lugar. Recarregue e tente de novo.",
    },
    folderMissing:
      "A pasta {{folder}} não existe neste computador. Confira o caminho.",
    access:
      "Neste computador não dá para limitar {{name}} assim. Escolha outro nível de acesso.",
  },
};
