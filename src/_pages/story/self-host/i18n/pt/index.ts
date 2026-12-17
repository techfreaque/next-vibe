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
    badge: "Open source desde {{sinceYear}}",
    title: "Seu próprio chat de IA.",
    titleHighlight: "No plano de IA que você já paga.",
    subtitle:
      "Conversas, agentes e tarefas agendadas rodam no seu plano do ChatGPT, do Claude ou do Google, sem pagar nada por token. Os modelos sem censura estão a um login de distância.",
    ctaStart: "Baixar",
    ctaGithub: "Ver no GitHub",
    copyLink: "Copiar o link para o computador",
    copied: "Copiado. Abra no seu computador.",
    ctaMeta:
      "Grátis para Windows, macOS e Linux. Pronto em 5 a 15 minutos, cerca de 5 GB.",
    noPlan:
      "Não tem plano de IA? Use uma conta {{appName}} com modelos sem censura, a partir de {{subPrice}} por mês",
    receipt: {
      caption:
        "Exemplo de recibo do proprietário: {{cost}} de custo extra no plano do ChatGPT, {{value}} pelo preço da API.",
      question:
        "Confira minha caixa de entrada toda manhã às {{time}} {{timezone}}. Me diga quais e-mails precisam de resposta e prepare os rascunhos.",
      answer:
        "Salvei {{count}} respostas na pasta Rascunhos do seu e-mail. Amanhã, às {{time}} {{timezone}}, vou conferir a caixa de entrada de novo.",
      taskName: "Revisão matinal da caixa de entrada",
      taskPrompt:
        "Confira as mensagens não lidas das últimas 24 horas. Abra as que precisarem de mais contexto. Salve as respostas necessárias na pasta Rascunhos do e-mail e informe quantas foram salvas.",
      drafts: {
        dentist: {
          subject: "Consulta com o dentista",
          snippet:
            "Precisamos remarcar sua consulta. Pode ser na próxima terça?",
          reply:
            "Agradeço o aviso. Quais horários estão disponíveis na próxima terça?",
        },
        school: {
          subject: "Voluntários para o passeio da escola",
          snippet:
            "Você pode ajudar no passeio da escola? Avise a gente até sexta-feira.",
          reply: "Agradeço o convite. Em que horário vocês precisam de ajuda?",
        },
      },
    },
  },
  proof: {
    same: "O mesmo código que roda o {{appName}}",
    license: "MIT + GPL-3.0 (núcleo do framework)",
  },
  power: {
    eyebrow: "Escolha sua IA",
    title: "Use o plano que você já tem. Complete com o que falta.",
    intro:
      "Cada opção funciona sozinha. Combine várias na mesma instância e escolha o modelo em cada conversa.",
    shot: {
      alt: "Assistente de configuração do {{appName}}, passo 3: conectar um provedor de IA",
      caption:
        "Assistente de configuração, passo 3 de 3. Ele achou o Claude Code nesta máquina, então não precisa de chave de API.",
    },
    plans: {
      title: "ChatGPT, Claude ou Google",
      body: "O app abre a CLI do próprio provedor no seu computador. Você faz login uma vez e a CLI traz os modelos.",
      cli: "via {{cli}}",
      rows: {
        chatgpt: { account: "Plano do ChatGPT", cli: "Codex CLI" },
        claude: { account: "Plano do Claude", cli: "Claude Code" },
        google: {
          account: "Conta Google",
          cli: "Antigravity",
        },
      },
      cost: "Nada por token nessas execuções. Vale a cota do seu plano.",
      admin:
        "Roda pela CLI oficial do provedor, conectada à sua conta. Só o seu login de admin pode usar.",
    },
    account: {
      badge: "Sem censura",
      title: "Uma conta {{appName}}",
      body: "Um login no assistente de configuração e sua instância ganha o catálogo inteiro, com os modelos sem censura. As chamadas de modelo saem dos seus créditos.",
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
        body: "Embaixo de cada resposta: qual plano ou chave pagou, o custo real e o preço de tabela.",
      },
      pace: {
        title: "Tarefas noturnas não acabam com a sua semana",
        body: "As tarefas em segundo plano recebem uma fatia diária de cada plano. O que sobrar hoje fica para depois.",
      },
      reserve: {
        title: "Suas conversas sempre têm espaço",
        body: "Reserve uma parte de cada plano para você. As tarefas em segundo plano param antes de mexer nela.",
      },
      override: {
        title: "Precisa de mais hoje? Suba o limite.",
        body: "Pause um plano, aumente a fatia diária dele até meia-noite ou libere o resto antes do reset.",
      },
    },
    data: {
      title: "Seus dados ficam na sua instância.",
      body: "Sua instância guarda os dados no próprio banco, no seu disco ou no seu servidor.",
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
            "Comandos e anexos que você envia ao provedor do modelo que escolheu",
          sync: "Dados que você escolhe sincronizar com outra instância do {{appName}}",
        },
      },
    },
  },
  suite: {
    eyebrow: "O que você instala",
    title: "Chat, agente e gestão do negócio numa instalação só.",
    intro:
      "Um código, um banco de dados, um login de admin. Tudo abaixo vem no download.",
    link: "Ver a suíte de negócios",
    modules: {
      title: "Também vem na instalação",
    },
    chat: {
      title: "Chat com IA",
      stat: "modelos com uma conta {{appName}}",
      body: "Populares, abertos e sem censura. Troque de modelo em cada chat sem perder a conversa.",
      rows: {
        memory: {
          label: "Memória e arquivos",
          text: "Lembra do que você contou em outras conversas e pode ler, criar e editar seus arquivos.",
        },
        browserDesktop: {
          label: "Navegador e área de trabalho",
          text: "Pesquisa na web, opera o próprio navegador e controla sua área de trabalho no Windows ou no Linux com KDE Wayland.",
        },
        media: {
          label: "Mídia",
          text: "Imagens, vídeo e música na mesma conversa",
        },
      },
    },
    agent: {
      title: "Thea, o agente embutido",
      body: "Agende tarefas recorrentes com suas próprias palavras. A Thea acessa seu e-mail, trabalha por SSH e inicia agentes para editar código e rodar testes.",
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
      note: "A tarefa pode rodar aqui ou em outra instância que você conectou. A Thea conta o resultado no chat.",
    },
    cards: {
      books: {
        title: "Contabilidade e ERP",
        body: "Razão, faturas, contas a pagar, estoque e ponto de venda.",
      },
      customers: {
        title: "Clientes",
        body: "CRM, newsletters e uma caixa de entrada só para e-mail, SMS e WhatsApp.",
      },
      payments: {
        title: "Pagamentos",
        body: "Checkout com Stripe e cripto, com reembolso incluso.",
      },
      build: {
        title: "Seus próprios recursos",
        body: "Um arquivo vira página, comando de CLI e ferramenta de IA.",
      },
    },
  },
  downloadMobile:
    "O instalador é um app para computador. Abra esta página no seu computador para instalar.",
  start: {
    eyebrow: "Para desenvolvedores",
    title: "Três comandos e pronto, o resto é no navegador.",
    intro:
      "Clone, instale, rode. O assistente de configuração abre sozinho em {{url}}. Nenhum arquivo de configuração para editar.",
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
  },
  server: {
    title: "Num servidor",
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
      tokens: {
        q: "Vou pagar de novo pelos tokens do meu plano do ChatGPT ou do Claude?",
        a: "Não. A execução usa a cota do seu plano e registra US$ 0 de custo. O recibo abaixo da resposta mostra quanto da cota semanal foi usado, quando a CLI informa.",
      },
      terms: {
        q: "Posso usar meu plano do ChatGPT ou do Claude desse jeito?",
        a: "O app roda a CLI oficial do provedor (Codex, Claude Code ou Antigravity), logada na sua conta, do mesmo jeito que você faria no terminal. Os termos do provedor valem normalmente. Por isso só o seu login de admin pode usar esses planos.",
      },
      gpu: {
        q: "Preciso de GPU?",
        a: "Não. Os modelos rodam nos servidores do provedor: OpenAI, Anthropic, Google ou o catálogo do {{appName}}. Um notebook comum dá conta.",
      },
      updates: {
        q: "Como recebo as atualizações?",
        a: "No computador, o launcher tem um botão Atualizar que baixa o código mais recente do GitHub. No servidor, rode `git pull` e depois `vibe rebuild` para atualizar sem downtime.",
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
    title: "Seu próprio chat de IA em 15 minutos.",
    subtitle:
      "Instale no seu computador, conecte sua IA no assistente de configuração e mande a primeira pergunta.",
  },
  help: {
    title: "Travou, ou vai rodar para uma equipe?",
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
