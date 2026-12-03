import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "{{appName}} no seu servidor: IA, contabilidade e CRM",
    description:
      "Hospede o {{appName}}: git clone, bun i, vibe dev. Todos os {{modelCount}} modelos de IA pela sua conta, mais contabilidade e CRM. Dados no seu banco.",
    category: "Auto-hospedagem",
    imageAlt: "Hospede o {{appName}} na sua própria máquina",
    keywords:
      "auto-hospedagem, self-host, chat de IA auto-hospedado, next-vibe, {{appName}}, open source, IA privada, IA local, IA sem censura, contabilidade auto-hospedada, ERP open source, CRM auto-hospedado",
  },
  hero: {
    badge: "Grátis e open source",
    title: "Seu servidor.",
    titleHighlight: "Sua IA. Seu negócio.",
    subtitle:
      "Rode o {{appName}} na sua própria máquina. Entre com sua conta {{appName}} e todos os {{modelCount}} modelos funcionam. Sem chaves de provedor. Contabilidade, CRM, newsletters e agentes vêm no mesmo app.",
    ctaStart: "Baixar o instalador",
    ctaGithub: "Ver no GitHub",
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
          title: "Conecte sua conta {{appName}}",
          body: "Digite seu e-mail e sua senha do {{appName}}. Pronto.",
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
    title: "Um login. Todos os modelos.",
    intro: "Sua instância roda o app. O {{appName}} roda os modelos.",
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
    claude: {
      title: "Claude Code nesta máquina",
      body: "Já entrou pelo CLI claude? O assistente detecta. Os modelos Claude rodam na sua assinatura do Claude. Nada para digitar.",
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
