import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Chat de IA no seu servidor com ChatGPT, Claude e Gemini",
    description:
      "Use sua conta do ChatGPT, Claude ou Google num chat de IA próprio, com agentes e tarefas agendadas. Conecte o {{appName}} para modelos sem censura.",
    category: "Auto-hospedagem",
    imageAlt: "Hospede o {{appName}} na sua própria máquina",
    keywords:
      "auto-hospedagem, self-host, chat de IA auto-hospedado, next-vibe, {{appName}}, open source, IA privada, IA local, IA sem censura, contabilidade auto-hospedada, ERP open source, CRM auto-hospedado",
  },
  hero: {
    badge: "Grátis e open source",
    title: "Seu próprio chat de IA.",
    titleHighlight: "No plano de IA que você já paga.",
    subtitle:
      "Conversas, agentes e tarefas agendadas rodam no seu plano do ChatGPT, do Claude ou do Google, sem pagar nada por token, no seu notebook ou servidor. Modelos sem censura a partir de {{subPrice}} por mês.",
    ctaStart: "Baixar o instalador",
    ctaGithub: "Ver no GitHub",
    copyLink: "Copiar o link para o computador",
    copied: "Copiado. Abra no seu computador.",
    ctaMeta: "Windows, macOS e Linux. Pronto em 5 a 15 minutos, cerca de 5 GB.",
    facts: {
      free: "Instalação grátis",
      noKey: "Sem chave de API",
      uncensored: "Modelos sem censura a um login de distância",
      data: "As conversas ficam no seu banco de dados",
    },
    receipt: {
      caption:
        "A linha cinza é o recibo que só você vê: US$ 0 pagos no seu plano do ChatGPT, {{value}} a preço de API.",
      question:
        "Meu container do Postgres reinicia toda noite às 3:00 e o log fala em falta de memória. A máquina tem 4 GB. Por onde eu começo?",
      answer:
        "Se é sempre às 3:00, o culpado é uma tarefa agendada, não o tráfego normal. Confira nesta ordem:\n\n1. **O que roda às 3:00.** `crontab -l` e `systemctl list-timers`. Backups e rotinas de `VACUUM` são os suspeitos de sempre.\n2. **A memória do Postgres.** Com 4 GB, deixe `shared_buffers` perto de 1 GB e `maintenance_work_mem` em no máximo 256 MB.\n3. **O limite do container.** Sem `mem_limit`, o kernel escolhe quem vai morrer. Defina um limite para que a tarefa falhe, e não o banco.\n\nMe manda o crontab que eu acho a tarefa.",
    },
  },
  proof: {
    since: "Código aberto desde {{sinceYear}} (next-vibe)",
    same: "O mesmo código que roda o {{appName}}",
    license: "MIT + GPL-3.0 (núcleo do framework)",
  },
  power: {
    ctaNote: "Instale primeiro, escolha sua IA no assistente de configuração",
    eyebrow: "Escolha sua IA",
    title: "Use o plano que você já tem. Complete com o que falta.",
    intro:
      "Cada opção funciona sozinha. Combine várias na mesma instância e escolha o modelo em cada conversa.",
    plans: {
      title: "ChatGPT, Claude ou Google",
      body: "O app abre a CLI do próprio provedor no seu computador. Você faz login uma vez e a CLI traz os modelos.",
      cli: "via {{cli}}",
      modelCount: "{{count}} modelos",
      signIn: "Faça login na máquina",
      rows: {
        chatgpt: { account: "Plano do ChatGPT", cli: "Codex CLI" },
        claude: { account: "Plano do Claude", cli: "Claude Code" },
        google: {
          account: "Conta Google",
          cli: "Antigravity",
          note: "O Antigravity também roda modelos do Claude na sua cota do Google.",
        },
      },
      cost: "Nada por token nessas execuções. Vale a cota do seu plano.",
      admin:
        "Só o seu login de admin usa esses planos. Valem os termos do provedor.",
    },
    account: {
      badge: "Sem censura",
      title: "Uma conta {{appName}}",
      body: "Um login no assistente de configuração e sua instância ganha o catálogo inteiro, com os modelos sem censura. As chamadas de modelo saem dos seus créditos.",
      points: {
        models: "Modelos populares, abertos e sem censura num catálogo só",
        local:
          "As conversas ficam no seu banco. A sincronização delas vem desligada.",
        sync: "Memórias, documentos, habilidades e favoritos sincronizam. Um botão para cada.",
        paid: "Liberada com qualquer assinatura {{appName}} ou pacote de créditos. Até {{maxConnections}} instâncias por conta.",
      },
      cta: "Modelos sem censura a partir de {{subPrice}}",
    },
    keys: {
      title: "Suas próprias chaves de API",
      body: "Sem conta com a gente. Cole uma chave no assistente e pague direto ao provedor.",
      providers: {
        openrouter: "OpenRouter",
        venice: "Venice AI",
        nanogpt: "NanoGPT",
      },
    },
  },
  control: {
    eyebrow: "Você no controle",
    title: "Defina os limites uma vez. Veja quanto custa cada resposta.",
    intro:
      "Com agentes trabalhando de madrugada, a cota semanal acaba rápido. Quatro controles seguram o consumo.",
    cards: {
      receipt: {
        title: "Cada resposta mostra quanto custou",
        body: "Embaixo de cada resposta: qual plano ou chave pagou, o custo real e o preço de tabela. E a fatia da sua cota semanal, quando a CLI informa.",
      },
      pace: {
        title: "Tarefas noturnas não acabam com a sua semana",
        body: "Dê às tarefas em segundo plano uma fatia diária de cada plano. O que elas não usam hoje fica disponível até o reset.",
      },
      reserve: {
        title: "Suas conversas sempre têm espaço",
        body: "Reserve uma parte de cada plano para você. As tarefas em segundo plano param antes de chegar nela.",
      },
      override: {
        title: "Precisa de mais hoje? Suba o limite.",
        body: "Pause um plano, aumente a fatia diária até meia-noite ou deixe as tarefas usarem o resto antes do reset.",
      },
    },
    data: {
      title: "O que sai da sua máquina",
      local: {
        label: "Fica na sua máquina",
        points: {
          chats: "Conversas, memórias e uploads",
          books: "Contabilidade, clientes e faturas",
          logs: "Logs, tarefas e configurações",
        },
      },
      remote: {
        label: "Sai",
        points: {
          calls:
            "O prompt de cada chamada de modelo, para o provedor que você escolheu",
          sync: "Os itens sincronizados, se você conectar uma conta {{appName}}",
        },
      },
    },
  },
  suite: {
    eyebrow: "O que você instala",
    title: "Chat, agente e gestão do negócio numa instalação só.",
    intro:
      "Um código, um banco de dados, um login de admin. Tudo abaixo vem no download.",
    link: "Ver a suíte de negócios completa",
    chat: {
      title: "Chat com IA",
      stat: "modelos com uma conta {{appName}}",
      body: "Populares, abertos e sem censura. Troque de modelo em cada chat sem perder a conversa.",
      rows: {
        memory: {
          label: "Memória",
          text: "Lembra o que você contou, de uma conversa para outra",
        },
        search: { label: "Busca na web", text: "Responde com fontes atuais" },
        media: {
          label: "Mídia",
          text: "Imagens, vídeo e música na mesma conversa",
        },
      },
    },
    agent: {
      title: "Thea, o agente embutido",
      body: "Dê à Thea uma tarefa e um horário. A Thea trabalha com SSH, um navegador e seu e-mail, e depois avisa no chat.",
      jobs: {
        inbox: {
          when: "Todo dia 07:00",
          task: "Organizar a caixa de entrada, rascunhar respostas",
        },
        server: {
          when: "Toda noite 03:30",
          task: "Checar disco e backups via SSH",
        },
        prices: {
          when: "Seg 09:00",
          task: "Comparar preços da concorrência no navegador",
        },
      },
      note: "São exemplos. Você escreve a tarefa com suas palavras e escolhe o horário.",
    },
    cards: {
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
        body: "Checkout com Stripe e cripto para o que você vende, com webhooks e reembolsos.",
      },
      build: {
        title: "Seus próprios recursos",
        body: "Um arquivo de definição vira página web, comando de CLI, ferramenta MCP e ferramenta de IA.",
      },
    },
  },
  downloadMobile:
    "O instalador é um app para computador. Abra esta página no seu computador para instalar.",
  start: {
    eyebrow: "Para desenvolvedores",
    title: "Três comandos e pronto, o resto é no navegador.",
    intro:
      "Clone, instale, rode. O assistente de configuração abre sozinho. Nenhum arquivo de configuração para editar. Num servidor, troque o último comando por um build de produção.",
    local: "No seu notebook",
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
          title: "Conecte sua IA",
          body: "Vai usar um plano via CLI? Faça login na máquina e pule esta etapa. Para os modelos sem censura, entre aqui com sua conta {{appName}}.",
        },
        extras: {
          title: "Extras, quando precisar",
          body: "E-mail, pagamentos via Stripe, armazenamento S3. Tudo opcional. Pule e volte depois.",
        },
      },
      done: "Conclua a configuração. Comece a conversar.",
    },
  },
  server: {
    title: "Coloque num servidor",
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
  faq: {
    eyebrow: "Perguntas",
    title: "Antes de instalar",
    items: {
      free: {
        q: "É grátis mesmo?",
        a: "É. O código está aberto no GitHub: MIT, com GPL-3.0 no núcleo do framework. Você paga só pela IA que usar: seu plano ChatGPT, Claude ou Google, suas chaves de API ou créditos do {{appName}}.",
      },
      tokens: {
        q: "Vou pagar de novo pelos tokens do meu plano do ChatGPT ou do Claude?",
        a: "Não. A execução usa a cota do seu plano e registra US$ 0 de custo. O recibo abaixo da resposta mostra quanto da cota semanal foi usado, quando a CLI informa.",
      },
      team: {
        q: "Outras pessoas na minha instância podem usar o meu plano?",
        a: "No chat, não. Os modelos da assinatura exigem login de admin. Os outros usuários conversam com os modelos do {{appName}} ou com as suas chaves de API e pagam com créditos na sua instância.",
      },
      uncensored: {
        q: "Como consigo os modelos sem censura?",
        a: "Conecte uma conta {{appName}} no assistente de configuração. Qualquer assinatura {{appName}} ou pacote de créditos libera o catálogo completo de {{modelCount}} modelos na sua instância.",
      },
      requirements: {
        q: "Do que eu preciso para rodar?",
        a: "Windows 10 ou 11, macOS ou Linux, com uns 5 GB livres em disco. O instalador baixa o git, o Bun e o app. O Postgres já vem embutido.",
      },
    },
  },
  final: {
    title: "Seu próprio chat de IA está a um download de distância.",
    subtitle:
      "Baixe, conecte sua IA no assistente e mande a primeira pergunta. Suas conversas ficam no seu próprio banco de dados.",
  },
  help: {
    title: "Travou, ou vai rodar para uma equipe?",
    description:
      "Ajuda na configuração, instalações para equipes, integrações sob medida. Uma pessoa lê cada mensagem.",
    cta: "Fale com a gente",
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
        a: "Sim. Instale o Codex CLI no computador que roda o aplicativo. Execute `codex login`, entre no ChatGPT e escolha {{models}} em um chat privado como administrador.",
      },
      claude: {
        q: "Como uso minha assinatura do Claude?",
        a: "Instale o Claude Code na máquina e faça login. O assistente confere se o Claude Code está instalado. Depois da configuração, escolha {{models}} no seletor.",
      },
      google: {
        q: "Como uso minha conta do Google com o Antigravity?",
        a: "Instale a CLI do Antigravity na máquina e execute `agy acp --login`. Entre com o Google e escolha {{models}} no seletor.",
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
};
