import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Framework IA sem censura: API, MCP, self-host | next-vibe",
    description:
      "Stack de IA sem censura para auto-hospedar: API compatível com OpenAI e Anthropic, servidor MCP nativo e um endpoint TypeScript para web, CLI, mobile e IA.",
    category: "Desenvolvedores",
    imageAlt: "unbottled.ai para desenvolvedores: API, MCP e self-hosting",
    keywords:
      "API de IA sem censura, API compatível com OpenAI, API compatível com Anthropic, API de modelo abliterado, API UncensoredLM, servidor MCP, IA self-hosted, next-vibe",
  },
  hero: {
    eyebrow: "next-vibe, open source desde 2023",
    title: "Um definition.ts.",
    titleAccent: "Todas as superfícies.",
    subtitle:
      "next-vibe é o framework TypeScript do {{appName}}. Reuse campos, validação e permissões na web, CLI, MCP e IA. Ponha a lógica de negócio em um handler.",
    stats: {
      endpoints: "endpoints tipados em todo o repo",
      languages: "idiomas integrados",
    },
    ctaSource: "Veja o endpoint",
    ctaGithub: "Clonar no GitHub",
    ctaApi: "Usar a API hospedada",
    meta: "MIT + GPL-3.0 para o núcleo do framework. TypeScript, Bun, Drizzle, Zod.",
    fanout: {
      gen: "registra em {{count}} superfícies",
      native: "Tela Expo, beta",
      more: "E também:",
    },
  },
  modules: {
    eyebrow: "Feito com ele",
    title: "Produtos inteiros, mesmo padrão.",
    intro:
      "Contabilidade, faturamento, CRM e mensagens seguem o mesmo padrão do formulário de contato acima. Cada endpoint é um comando de CLI, uma ferramenta MCP e uma ferramenta de IA, a não ser que a definição desative. Abra qualquer pasta: definition, repository, route.",
    source: "Ver os módulos no GitHub",
    items: {
      accounting: "Contabilidade de partidas dobradas",
      documents: "Faturas, contas, orçamentos",
      purchasing: "Compras",
      pos: "Ponto de venda",
      inventory: "Estoque",
      crm: "CRM e leads",
      newsletter: "Newsletter",
      messaging: "Caixa de entrada e mensagens",
    },
    total: "dos {{total}} endpoints ficam nestes {{count}} módulos de negócio",
  },
  quickstart: {
    eyebrow: "API hospedada",
    title: "{{modelCount}} modelos de chat públicos na API",
    intro:
      "Modelos mainstream e sem censura numa API só. Ela fala OpenAI Chat Completions e Responses, e Anthropic Messages. Seu código muda em três pontos: a URL base, a chave e um ID de modelo.",
    step1: {
      title: "Assine um plano e crie uma chave",
      description:
        "A API vem com qualquer plano a partir de {{subPrice}} por mês. Depois abra Chaves de API, dê um nome à chave e copie. Ela só aparece uma vez.",
      catalog:
        "O seletor do aplicativo também tem opções fora deste catálogo da API.",
      ctaPlans: "Ver planos",
      ctaKeys: "Abrir chaves de API",
    },
    step2: {
      title: "Aponte seu cliente para nós",
      description:
        "Clientes OpenAI usam a primeira URL. Claude Code e os SDKs da Anthropic usam a segunda.",
      baseUrl: "URL base OpenAI",
      baseUrlNote:
        "Qualquer locale funciona no caminho. Ele só muda o idioma das mensagens de erro.",
      anthropicBaseUrl: "URL base Anthropic",
      anthropicNote:
        "Sem `/v1` no final: os clientes Anthropic adicionam `/v1/messages` sozinhos.",
    },
    step3: {
      title: "Envie uma requisição",
      description:
        "Coloque sua chave e rode. `{{model}}` é um ID de modelo. `GET /v1/models` lista todos os IDs que sua chave pode chamar.",
    },
    agents: {
      title: "Agentes de código funcionam de cara",
      link: "Configurações de agentes de código",
    },
    reference: "Referência completa da API",
  },
  pricing: {
    title: "Quanto custa",
    unlockPlan: "Liberada por qualquer plano, a partir de {{subPrice}} por mês",
    unlockGrant:
      "Ou com créditos que adicionamos à sua conta, por exemplo como tester",
    never:
      "O plano grátis não. Sem plano ou créditos concedidos, `/v1` responde 402 `paid_plan_required`.",
    bill: "Custo do provedor mais a nossa margem, cobrado em créditos por chamada. `GET /v1/models` mostra o preço de cada modelo.",
    topup:
      "Precisa de mais? Assinantes recarregam com pacotes de créditos a partir de {{packPrice}}. Créditos de pacote nunca expiram.",
    facts: {
      credit: "1 crédito = {{creditValue}}",
      rate: "Sem limite fixo de requisições (cobrança por requisição)",
      keys: "Até {{maxKeys}} chaves por conta",
      preflight: "Créditos insuficientes: 402 antes de qualquer execução",
    },
  },
  uncensored: {
    title: "Dois tipos de IA sem censura. Os dois na API.",
    intro:
      "A maior parte da IA sem censura é um modelo mainstream com as recusas cortadas ou removidas no treino. Rodamos esses e mais um treinado de outro jeito desde o início. Escolha a cada requisição pelo ID do modelo.",
    abliterated: {
      label: "Abliterados e fine-tunes",
      title: "Modelos mainstream que param de fugir da pergunta",
      body: "Recusas cortadas dos pesos ou removidas no treino. Mesmo conhecimento, respostas diretas.",
    },
    worldview: {
      label: "Realmente sem censura",
      title: "Um modelo com visão de mundo própria",
      body: "O {{model}} é treinado com livros e documentos banidos da internet mainstream, o que resulta num modelo com opiniões políticas contrárias.",
    },
    more: "+{{count}} outros",
    consent:
      "Confirme 18+ uma vez na página de chaves de API. Até lá, os modelos sem censura respondem 403 `uncensored_consent_required` e nada é cobrado.",
    allModels: "Todos os modelos sem censura",
    titleOne: "Modelos sem censura com a mesma chave.",
  },
  agentSubscriptions: {
    title: "Rode agentes com suas assinaturas",
    intro:
      "Na sua própria instância, o loop de agentes do next-vibe usa Claude Code, Codex CLI e Gemini no Antigravity para chats e subagentes com suas contas.",
    cta: "Configurar a assinatura na sua instância",
  },
  mcp: {
    title: "Endpoints como ferramentas do seu agente de código",
    intro:
      "`bun i` grava a configuração MCP para Claude Code, Cursor, VS Code, OpenCode e Codex. Abra o repositório no seu agente e as ferramentas já estão lá.",
    points: {
      stdio: "MCP via stdio. Sem servidor extra, sem porta.",
      roles:
        "Mesmos papéis e validação da interface web. Os modelos só alcançam o que o seu papel permite.",
      connect:
        "Conecte a instalação à sua conta {{appName}} e os agentes dela rodam nos nossos modelos.",
      help: "Todo comando se documenta sozinho: `vibe <command> --help`.",
    },
    configNote:
      "A entrada `atlas` que o `bun i` grava, resumida. O arquivo real também tem um servidor `hermes` e usa o caminho do seu clone.",
  },
  selfHost: {
    eyebrow: "Rode você mesmo",
    title: "Três comandos. Sem Docker.",
    intro:
      "A plataforma inteira por trás do {{appName}}, na sua máquina. Clone, instale, inicie. A configuração termina no navegador.",
    terminal: "Terminal",
    db: "Postgres embutido (PGlite) por padrão. Aponte `DATABASE_URL` para o seu próprio Postgres quando ele não der mais conta.",
    guide: "Guia completo de self-hosting",
  },
  framework: {
    eyebrow: "Como funciona",
    title: "Acompanhe um endpoint.",
    intro:
      "O formulário de contato do {{appName}}, resumido mas real. Três arquivos, e ele roda em todas as superfícies.",
    call: {
      cli: "CLI",
      mcp: "MCP",
      ai: "Ferramenta de IA",
      cron: "Cron",
    },
    source: "Código completo no GitHub",
    moreSurfaces: {
      webApi: "API REST",
      websocket: "Eventos WebSocket",
      adminPanel: "Painel de administração",
      vibeFrame: "Widget incorporável",
    },
    surfaces: {
      web: {
        title: "Interface web",
        body: "O formulário no fim desta página. Campos, validação e o alerta de sucesso vêm da definição.",
      },
      cli: {
        title: "Comando de CLI",
        body: "`vibe contact-form`, uma flag por campo, texto de ajuda incluído.",
      },
      mcp: {
        title: "Ferramenta MCP",
        body: "Agentes acessam via `vibe mcp` pela ferramenta `execute-tool`. Schema de entrada direto do Zod.",
      },
      ai: {
        title: "Ferramenta de IA",
        body: "Os modelos podem chamar. `requiresConfirmation` faz o usuário aprovar antes.",
      },
      native: {
        title: "Tela nativa",
        body: "O app Expo renderiza o mesmo widget com inputs nativos. Beta.",
      },
      cron: {
        title: "Cron job",
        body: "Qualquer endpoint roda em agendamento. Mesmo handler, sem segundo caminho de código.",
      },
    },
    maturity: {
      stable: {
        title: "Em produção",
        body: "{{appName}} usa TanStack Start no desenvolvimento local e Next.js em produção. Web, comandos da CLI, MCP, ferramentas de IA, tarefas agendadas, recursos em tempo real e pagamentos compartilham o mesmo código.",
      },
      beta: {
        title: "Beta",
        body: "As telas em React Native, a sincronização entre instâncias e as skills remotas estão em beta.",
      },
      fork: {
        title: "Adapte o código ao seu projeto",
        body: "Crie um fork do next-vibe e adapte o código às suas necessidades. As atualizações do framework chegam como commits do Git. Você escolhe quais entram no seu fork.",
        link: "Atualize seu fork",
      },
      title: "O que já é estável e o que ainda não é",
    },
    steps: {
      define: {
        title: "Defina uma vez",
        body: "Campos, schemas Zod, papéis, erros e exemplos ficam em `definition.ts`. Toda superfície lê esse arquivo.",
      },
      implement: {
        title: "Escreva a lógica",
        body: "TypeScript comum, em dois arquivos. O repository guarda a lógica e o `route.ts` liga tudo à definição.",
        points: {
          types: "Os tipos de entrada e saída vêm da definição.",
          noThrow: "Sem `throw`: todo caminho retorna `success()` ou `fail()`.",
          db: "As consultas passam pelo Drizzle na tabela de `db.ts`.",
          route: "O `route.ts` liga cada método HTTP a um handler. Só isso.",
        },
      },
      call: {
        title: "Chame de qualquer lugar",
        body: "O `vibe gen` registra o endpoint. Mesmo handler, mesma validação, mesmos papéis em todas as superfícies.",
      },
      add: {
        title: "Crie o seu",
        body: "Um recurso é uma pasta. Crie uma, rode `vibe gen` e o recurso aparece em todas as superfícies. Apague a pasta e ele some de todas de uma vez.",
      },
    },
    webLive: {
      open: "Abrir o formulário de contato",
      widget:
        "O mesmo arquivo widget.tsx renderiza este formulário na web, no app nativo e nas interfaces de CLI, MCP e IA.",
      badge: "Ao vivo",
      body: "Renderizado direto da definição. Envie e a mensagem chega à nossa equipe.",
    },
  },
  faq: {
    title: "Perguntas frequentes",
    free: {
      q: "Existe um plano grátis da API?",
      a: "Não. A API é liberada com qualquer plano, a partir de {{subPrice}} por mês, ou com créditos concedidos pela nossa equipe. A cota grátis do chat não libera a API.",
    },
    sdks: {
      q: "Quais SDKs e ferramentas funcionam?",
      a: "Os SDKs oficiais da OpenAI e da Anthropic, qualquer biblioteca compatível com OpenAI e agentes de código como Claude Code, Codex CLI, OpenCode, Aider, Cline e Continue. Troque a URL base e a chave.",
    },
    uncensored: {
      q: "Posso chamar modelos sem censura pela API?",
      a: "Sim. Confirme uma vez na página de chaves de API que você tem 18 anos ou mais e chame como qualquer outro modelo. Modelos abliterados e o UncensoredLM usam os mesmos endpoints.",
    },
    media: {
      q: "Imagens, voz, vídeo e música também?",
      a: "Mesma chave. `/v1/images`, `/v1/audio`, `/v1/videos` e `/v1/music` seguem os formatos da OpenAI quando existem. A referência da API cobre todos os endpoints.",
    },
    limits: {
      q: "Quais são os limites de requisições?",
      a: "Sem rate limit fixo. Cada requisição é cobrada dos seus créditos. Proteções contra picos e streams simultâneos barram abuso. Erros 429 dos provedores chegam até você com o header `Retry-After`. Planeja um volume muito alto? Use o formulário de contato abaixo.",
    },
    selfHost: {
      q: "Hospedar por conta própria é grátis?",
      a: "Sim. O código é open source: MIT, com GPL-3.0 para o núcleo do framework. Use suas próprias chaves de provedor ou conecte a instalação à sua conta {{appName}} e pague pelo que usar.",
    },
    eyebrow: "Perguntas frequentes",
  },
  code: {
    copy: "Copiar",
    copied: "Copiado",
    wrap: "Quebrar linhas",
    anthropic: "Anthropic",
    show: "Ver código: {{name}}",
  },
  finalCta: {
    title: "Comece com um endpoint.",
    subtitle:
      "Clone o repo, adicione uma pasta, rode `vibe gen`. Ou pule a instalação e chame a API hospedada com uma única chave.",
  },
};
