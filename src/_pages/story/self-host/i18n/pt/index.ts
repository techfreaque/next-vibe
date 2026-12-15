import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Chat de IA no seu servidor com ChatGPT, Claude e Gemini",
    description:
      "Use ChatGPT, Claude ou Gemini no seu próprio chat de IA, com subagentes e tarefas agendadas. Conecte {{appName}} para usar modelos sem censura.",
    category: "Auto-hospedagem",
    imageAlt: "Hospede o {{appName}} na sua própria máquina",
    keywords:
      "auto-hospedagem, self-host, chat de IA auto-hospedado, next-vibe, {{appName}}, open source, IA privada, IA local, IA sem censura, contabilidade auto-hospedada, ERP open source, CRM auto-hospedado",
  },
  hero: {
    badge: "Grátis e open source",
    title: "Seus planos de IA.",
    titleHighlight: "Seu próprio chat.",
    subtitle:
      "Hospede seu chat de IA e conecte uma conta {{appName}} para usar modelos sem censura. Com Codex (ChatGPT), Claude Code (Claude) ou Gemini (Google) na conta que você já tem, dá para conversar, rodar subagentes e agendar tarefas sem pagar a mais por token nas execuções cobertas pelo plano.",
    ctaStart: "Baixar o instalador",
    ctaGithub: "Ver no GitHub",
  },
  subscriptions: {
    heroCta: "Ver o que cada conta roda",
    title: "Comece pela conta que você tem",
    intro:
      "O aplicativo abre a ferramenta de linha de comando no seu computador. O provedor da conta em que você entra fornece o modelo e define a cota.",
    table: {
      account: "Conta",
      models: "Modelo e CLI",
      work: "O que dá para fazer",
      activities: "Conversar, rodar subagentes, programar e agendar tarefas",
      rows: {
        chatgpt: {
          account: "Plano do ChatGPT",
          model: "GPT-6.2 Sol",
          cli: "Codex CLI",
        },
        claude: {
          account: "Plano do Claude",
          model: "Claude Haiku 5.5",
          cli: "Claude Code",
        },
        google: {
          account: "Conta Google",
          model: "Gemini 4 Neon",
          cli: "Antigravity",
        },
      },
    },
    setup: {
      title: "Conecte a conta pelo terminal",
      steps: {
        login: {
          title: "Entre na conta na máquina",
          body: "Instale a CLI e faça login com o usuário do sistema que roda o aplicativo. Use `codex login` para o ChatGPT, faça login no Claude Code para o Claude ou use `agy acp --login` para o Google.",
        },
        wizard: {
          title: "Conclua a configuração",
          body: "O assistente verifica se o Claude Code está instalado. Ele não confere se há uma sessão ativa em nenhuma CLI. Se for usar só esses modelos, pule a etapa da conta e das chaves de API.",
        },
        pick: {
          title: "Escolha o modelo no chat",
          body: "Abra uma conversa privada como administrador e selecione um modelo do Codex, do Claude Code ou do Gemini no Antigravity.",
        },
      },
      cta: "Baixar e configurar o aplicativo",
    },
    usage: {
      title: "Confira o consumo por resposta",
      body: "Abaixo da resposta, o dono da instância vê a origem, o custo da execução (US$ 0 na assinatura) e quanto a cota semanal mudou, quando dá para medir.",
      alt: "Registro de uso do Codex abaixo de uma resposta. A execução custou zero dólar.",
      caption:
        "Captura do Atlas ao reproduzir uma resposta gravada do Codex no chat.",
      pacing:
        "Defina o ritmo de uso e separe uma reserva para você em cada assinatura. A cota que sobrar pode ser usada até o próximo reinício do limite.",
    },
    limits:
      "Esses modelos exigem conta de administrador. Os termos e as cotas do provedor se aplicam. Testamos ao vivo o Claude Code, o Codex e o Gemini no Antigravity. Os testes do OpenCode e do Claude no Antigravity usaram gravações.",
  },
  subscriptionGuide: {
    meta: {
      title: "Use ChatGPT, Claude ou Gemini no seu próprio chat",
      description:
        "Conecte seu plano do ChatGPT ou do Claude, ou sua conta Google, ao seu chat de IA. Veja como entrar pela CLI, quais cotas valem e quem tem acesso.",
    },
    title: "Sua assinatura de IA no seu próprio chat",
    intro:
      "Já tem conta no ChatGPT, no Claude ou no Google? Entre pela CLI correspondente e escolha o modelo na sua própria instância.",
    link: "Ler o guia de configuração",
    cta: "Comparar contas e configurar o chat",
    faqTitle: "Como usar a assinatura",
    framework: "Ver como funciona o loop de agentes",
    faq: {
      chatgpt: {
        q: "Posso usar um plano do ChatGPT no meu próprio chat?",
        a: "Sim. Instale o Codex CLI no computador que roda o aplicativo. Execute `codex login`, entre no ChatGPT e escolha um modelo do Codex em um chat privado como administrador.",
      },
      claude: {
        q: "Como uso minha assinatura do Claude?",
        a: "Instale o Claude Code na máquina e faça login. O assistente confere se o Claude Code está instalado. Depois da configuração, escolha um modelo do Claude Code no seletor.",
      },
      gemini: {
        q: "Como uso o Gemini com minha conta Google?",
        a: "Instale a CLI do Antigravity na máquina e execute `agy acp --login`. Entre com o Google e escolha o Gemini do Antigravity no seletor de modelos.",
      },
      charges: {
        q: "Tenho que pagar pelos tokens de novo?",
        a: "A execução consome a cota do provedor. O saldo local do dono fica intacto e o chat mostra o custo de US$ 0 abaixo da resposta. Quando é possível medir, também mostra quanto a cota semanal mudou.",
      },
      access: {
        q: "Outros usuários podem usar esses modelos?",
        a: "Para escolher esses modelos e rodá-los no chat é preciso ter uma conta de administrador. As regras de uso guardam permissões por usuário. Mesmo com uma permissão, esses modelos exigem uma conta de administrador.",
      },
      models: {
        q: "Dá para usar modelos sem censura no mesmo chat?",
        a: "Sim. Conecte uma conta {{appName}} e selecione um modelo sem censura no catálogo. Codex, Claude e Gemini mantêm o comportamento de seus modelos e seguem os termos dos respectivos provedores.",
      },
    },
  },
  diagram: {
    link: "Um único login",
    instance: {
      label: "Roda na sua máquina",
      title: "Sua instância",
      points: {
        chats: "Conversas, contabilidade e clientes no seu próprio Postgres",
        files: "Uploads e mídia gerada no seu disco",
        tools: "Thea, tarefas agendadas e todas as ferramentas de IA",
        admin: "Seu admin, suas regras.",
      },
    },
    account: {
      label: "Roda no {{appName}}",
      title: "Sua conta",
      points: {
        models: "{{modelCount}} modelos, cobrados dos seus créditos",
        keys: "Nenhuma chave de provedor",
      },
    },
  },
  suite: {
    eyebrow: "O que você instala",
    title: "Muito mais que um app de chat.",
    intro:
      "Um código. Um banco de dados. Um admin. Todos os módulos vêm na mesma instalação.",
    link: "Ver a suíte de negócios completa",
    cards: {
      ai: {
        title: "Chat de IA",
        body: "{{modelCount}} modelos, memória, busca na web e chats anônimos. Imagens, vídeo, música e voz.",
      },
      agents: {
        title: "Um agente que trabalha",
        body: "A Thea, o agente integrado, roda tarefas agendadas e usa SSH, um navegador e seu e-mail como ferramentas.",
      },
      books: {
        title: "Contabilidade e ERP",
        body: "Razão em partidas dobradas, faturas, contas a pagar, compras, estoque e ponto de venda.",
      },
      customers: {
        title: "Clientes",
        body: "CRM com importação de CSV, newsletters com double opt-in, uma caixa de entrada para e-mail, SMS, Telegram e WhatsApp.",
      },
      payments: {
        title: "Pagamentos",
        body: "Checkout com Stripe e cripto para planos de assinatura, com webhooks e reembolsos.",
      },
      build: {
        title: "Seus próprios recursos",
        body: "Um arquivo de definição vira página web, comando de CLI, ferramenta MCP e ferramenta de IA.",
      },
    },
  },
  start: {
    eyebrow: "Para desenvolvedores",
    title: "Prefere o terminal?",
    intro:
      "Clone, instale, rode. Três comandos e o navegador assume. Nenhum arquivo de configuração para editar.",
    terminal: {
      eyebrow: "No terminal",
      title: "Inicie sua instância",
      copyAll: "Copiar tudo",
      copy: "Copiar",
      copied: "Copiado",
      rows: {
        clone: "Baixe o código",
        install: "Abra a pasta next-vibe no terminal e instale",
        dev: "Inicie. Banco de dados e dados iniciais se configuram sozinhos.",
      },
      facts: {
        docker: "Sem Docker",
        postgres: "Sem instalar Postgres",
        config: "Sem editar .env",
      },
    },
    prereqs: {
      summary: "Máquina nova? Instale git e Bun primeiro",
      body: "Uma vez por máquina. Você precisa de git e Bun 1.4. Escolha seu sistema.",
      newTerminal:
        "Depois abra um terminal novo, para que git e bun estejam no seu PATH.",
    },
    browser: {
      eyebrow: "No navegador",
      title: "O assistente de configuração faz o resto",
      recommended: "Recomendado",
      steps: {
        open: {
          title: "Abra {{url}}",
          body: 'Uma instância nova abre o assistente de configuração sozinha. Clique em "Iniciar configuração".',
        },
        admin: {
          title: "Crie seu login de admin",
          body: "Seu e-mail, sua senha. Substitui o padrão de fábrica. As chaves de segurança já foram geradas.",
        },
        ai: {
          title: "Use a conta de IA que você já tem",
          body: "Para usar uma assinatura via CLI, entre na conta na máquina e pule esta etapa. Para usar o catálogo da {{appName}}, entre na sua conta aqui.",
        },
        extras: {
          title: "Extras, quando precisar",
          body: "E-mail, pagamentos via Stripe, armazenamento S3. Tudo opcional. Pule e volte depois.",
        },
      },
      done: "Conclua a configuração. Comece a conversar.",
    },
  },
  ai: {
    eyebrow: "Conectar IA",
    title: "Conecte outros provedores de IA",
    intro:
      "Conecte sua conta {{appName}} para acessar o catálogo, com modelos sem censura, ou use sua própria chave de API.",
    account: {
      badge: "Recomendado",
      title: "Sua conta {{appName}}",
      body: "Entre uma vez no assistente de configuração. Cada chat roda na sua instância, cada chamada de modelo roda no {{appName}} e é cobrada dos seus créditos.",
      points: {
        models: {
          title: "{{modelCount}} modelos",
          body: "Populares, abertos e sem censura. A mesma seleção do {{appName}}.",
        },
        local: {
          title: "O histórico fica local",
          body: "As conversas ficam no seu banco de dados. Só as chamadas de modelo passam pelo {{appName}}. A sincronização de conversas fica desligada até você ativar.",
        },
        sync: {
          title: "Sua configuração vai com você",
          body: "Memórias, documentos, habilidades e favoritos sincronizam por padrão. Um botão para cada.",
        },
        paid: {
          title: "Qualquer compra libera",
          body: "Uma assinatura ou qualquer pacote de créditos. Até três instâncias por conta.",
        },
      },
      cta: "Criar sua conta {{appName}}",
      pricing: "Ver planos",
    },
    keys: {
      title: "Suas próprias chaves de provedor",
      body: "Sem conta {{appName}}. Cole uma chave na mesma etapa e pague o provedor diretamente.",
      providers: {
        openrouter: "OpenRouter",
        venice: "Venice AI",
        nanogpt: "NanoGPT",
      },
      cta: "Pegar uma chave do OpenRouter",
    },
  },
  own: {
    eyebrow: "Seu servidor, suas regras",
    title: "Seja dono da stack. E do filtro.",
    subtitle:
      "Seu Postgres, seus arquivos, seus logs. Você escolhe os modelos e quanto filtro fica entre você e eles.",
    cards: {
      api: {
        title: "Sua API também",
        body: "Cada módulo é um comando de CLI e uma ferramenta MCP na sua instância. Automatize com scripts ou aponte seu agente para ele.",
      },
      filter: {
        title: "Seu nível de filtro",
        body: "Modelos populares, abertos ou sem censura. Você decide por habilidade e por conversa. Nenhuma equipe de políticas no meio.",
      },
      code: {
        title: "Código aberto, sem amarras",
        body: "O mesmo código do {{appName}}, público no GitHub. Leia, altere, faça um fork.",
      },
    },
  },
  server: {
    eyebrow: "Colocando no ar",
    title: "Coloque num servidor.",
    intro:
      "Mesmo clone e mesma instalação. Depois um build de produção em vez do servidor de desenvolvimento.",
    terminalTitle: "No seu servidor",
    rows: {
      start: "Primeira inicialização: build de produção",
      update: "Depois de puxar mudanças: atualização sem downtime",
    },
    points: {
      proxy: "Aponte o Caddy ou o nginx para a porta 3000 para ter HTTPS.",
      env: "O mesmo assistente de configuração na primeira visita. Prefere variáveis de ambiente? Defina no seu deploy e reinicie.",
      connect:
        "Conecte sua conta {{appName}} a partir do servidor, exatamente como no notebook.",
      db: "Postgres embutido (PGlite) por padrão. Aponte DATABASE_URL para o seu próprio Postgres em produção.",
    },
  },
  developers: {
    title: "Quer construir em cima?",
    body: "Cada módulo é TypeScript puro no repositório. Faça um fork, estenda ou escreva o seu.",
    cta: "Veja como o next-vibe funciona",
  },
  help: {
    title: "Travou, ou vai rodar para uma equipe?",
    description:
      "Ajuda na configuração, instalações para equipes, integrações sob medida. Uma pessoa lê cada mensagem.",
  },
};
