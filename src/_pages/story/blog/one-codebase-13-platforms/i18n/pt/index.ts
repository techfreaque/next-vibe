import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Uma base de código. 13 plataformas. Zero concessões.",
    category: "Arquitetura",
    description:
      "Como o princípio Unified Surface transforma três arquivos em app web, comando de CLI, ferramenta MCP, tela nativa e cron job, automaticamente.",
    imageAlt: "Arquitetura Unified Surface do next-vibe",
    keywords:
      "next-vibe, unified surface, padrão de endpoint, MCP, CLI, TypeScript, framework SaaS, full-stack",
  },
  readingTime: "12 min de leitura",
  category: "Arquitetura",
  backToBlog: "Voltar ao blog",

  hero: {
    eyebrow: "O princípio Unified Surface",
    title: "Uma base de código. 13 plataformas. Zero concessões.",
    subtitle:
      "Como três arquivos viram, ao mesmo tempo, formulário web, comando de CLI, ferramenta MCP, tela nativa e tarefa automatizada.",
    fileBarLabel: "definition.ts → web · cli · mcp · native · cron · mais 10",
    theaCardTitle: "Quem é a Thea?",
    fileTreePath: "~/src/explain-to-my-boss/",
    codeBlockLabel: "allowedRoles: [",
    closingBracket: "]",
    vibeCliCommand:
      "vibe analytics/indicators/ema --source=leads_created --period=7",
  },

  intro: {
    hook: "5.802 arquivos TypeScript. Cerca de 2,1 milhões de linhas. Zero `any`. Zero erros de tipo em runtime. Um padrão. Repetido 374 vezes.",
    para1:
      "Esse é o código por trás do {{appName}} e do framework que o move, o next-vibe. A mesma arquitetura roda um app web, um app mobile, uma CLI, uma interface para agentes de IA, um servidor MCP, um sistema de cron, um barramento de eventos via websocket e um motor de dataflow ao vivo.",
    para2:
      "O padrão se chama Unified Surface. Depois que você entende como funciona, fica difícil voltar atrás.",
  },

  fileTreeSection: {
    title: "Uma feature é uma pasta",
    intro:
      "Toda feature no next-vibe vive numa pasta. Três arquivos são obrigatórios. O resto é opcional.",
    fileTree: {
      line1: "explain-to-my-boss/",
      line2: "  definition.ts    ← o que faz",
      line3: "  repository.ts    ← como faz",
      line4: "  route.ts         ← faz existir em todo lugar",
      line5: "  widget.tsx       ← UI React própria (opcional)",
      line6: "  widget.cli.tsx   ← UI de terminal própria (opcional)",
    },
    explanation:
      "Só isso. Uma pasta. Três arquivos obrigatórios. E a partir desses três arquivos, a feature existe em até 13 plataformas ao mesmo tempo.",
  },

  platformsSection: {
    title: "13 plataformas a partir de 3 arquivos",
    subtitle:
      "Quando você adiciona uma feature ao next-vibe, ela não vira só um endpoint de API. Ela vira tudo de uma vez.",
    platforms: {
      webApi: {
        label: "API web",
        description:
          "Endpoint REST, validado automaticamente, totalmente tipado",
      },
      reactUi: {
        label: "UI React",
        description: "Gerada a partir da definição: nenhum JSX escrito",
      },
      cli: {
        label: "CLI",
        description:
          "Todo endpoint é um comando com flags geradas automaticamente",
      },
      aiTool: {
        label: "Schema de ferramenta de IA",
        description: "Schema de function calling gerado automaticamente",
      },
      mcpServer: {
        label: "Servidor MCP",
        description:
          "Conecte ao Claude Desktop, Cursor ou qualquer cliente MCP",
      },
      reactNative: {
        label: "React Native",
        description: "Telas iOS e Android a partir da mesma definição",
      },
      cron: {
        label: "Cron job",
        description: "Agende qualquer endpoint para rodar num timer",
      },
      websocket: {
        label: "Eventos WebSocket",
        description: "Envia atualizações aos clientes conectados ao concluir",
      },
      electron: {
        label: "Desktop com Electron",
        description: "App desktop nativo com os mesmos contratos de endpoint",
      },
      adminPanel: {
        label: "Painel admin",
        description:
          "UI de admin gerada automaticamente, sem código sob medida",
      },
      vibeFrame: {
        label: "Widget VibeFrame",
        description: "Widget em iframe para incorporar em qualquer site",
      },
      remoteSkill: {
        label: "Skill de agente",
        description: "Chamável por agentes de IA como uma skill estruturada",
      },
      vibeBoard: {
        label: "Nó do Vibe Sense",
        description: "Nó num grafo de dataflow ao vivo: o mesmo endpoint",
      },
    },
  },

  deleteFolderQuote:
    "Apague a pasta. A feature deixa de existir em todo lugar de uma vez.",

  platformMarkersSection: {
    title: "O acesso por plataforma é um array de enums",
    para1:
      "Você não escreve camadas de permissão separadas para cada plataforma. O acesso é declarado na própria definição: um array de enums que toda plataforma lê nativamente em runtime.",
    codeComment: "// Este único array controla onde a feature aparece",
    cliOff: "  CLI_OFF,         // bloqueia a CLI",
    mcpVisible: "  MCP_VISIBLE,     // entra na lista de ferramentas MCP",
    remoteSkill: "  REMOTE_SKILL,    // coloca no arquivo de skill do agente",
    productionOff: "  PRODUCTION_OFF,  // desativa em produção",
    para2:
      "Mesma definição. Mesmo lugar. Nenhum arquivo de config para sincronizar. Nenhum sistema de permissão separado por plataforma.",
  },

  noApiSplitQuote:
    "Não existe uma API para humanos e outra para IA. Existe só a ferramenta.",

  demoSection: {
    title: "A demo ao vivo: a Thea cria um endpoint",
    subtitle:
      "Em vez de explicar o padrão no abstrato, vou mostrar como ele funciona na prática.",
    theaIntro:
      "A Thea é a admin de IA desta plataforma. Ela roda em produção 24/7, pelos mesmos contratos de endpoint que qualquer usuário: mesma validação, mesmas permissões, nenhuma porta dos fundos. E ela consegue delegar trabalho para uma máquina local.",
    demoStory:
      "Pedi para a Thea criar um endpoint chamado explain-to-my-boss com o Claude Code rodando no meu PC. Você passa uma decisão técnica e ele devolve uma justificativa em que o seu gerente vai acreditar de verdade. Todo dev já precisou disso.",

    flow: {
      step1: {
        actor: "Você",
        label: "Você pede à Thea",
        description:
          "Digite a tarefa no chat: dois campos de entrada, uma resposta gerada por IA, todas as plataformas, MCP_VISIBLE, widgets próprios de React e CLI.",
      },
      step2: {
        actor: "Thea",
        label: "Cria a tarefa",
        description:
          'A Thea pensa em voz alta, cria uma tarefa com targetInstance="hermes" (a sua máquina local) e entra em espera.',
      },
      step3: {
        actor: "Hermes local",
        label: "Pega a tarefa",
        description:
          "A instância local sincroniza a cada 60 segundos. Nenhuma porta aberta. É a sua máquina que inicia a conexão.",
      },
      step4: {
        actor: "Claude Code",
        label: "Cria o endpoint",
        description:
          "Sessão interativa. Lê primeiro os padrões existentes, cria cinco arquivos, roda o vibe check. Zero erros.",
      },
      step5: {
        actor: "Claude Code",
        label: "Informa a conclusão",
        description:
          "Chama complete-task com o ID da tarefa. Status: completed. Resumo anexado.",
      },
      step6: {
        actor: "Thea",
        label: "Acorda",
        description:
          "O wakeUp dispara. A Thea retoma a conversa do ponto em que parou via websocket, transmite a resposta e o TTS fala.",
      },
      step7: {
        actor: "Resultado",
        label: "Existe em todo lugar",
        description:
          "Formulário web. Comando de CLI. Ferramenta MCP. Tela React Native. Tudo no ar. A partir de cinco arquivos.",
      },
    },

    proofTitle: "A prova",
    proofPara:
      "Assim que o Claude Code chamou complete-task, existiam três coisas que não existiam cinco minutos antes:",
    proof1:
      "Um widget React próprio: título dramático, gradiente animado na resposta da IA e uma falsa nota de alinhamento corporativo.",
    proof2:
      "Um widget de CLI: banner ASCII, spinner enquanto a IA pensa e a justificativa impressa linha a linha em verde.",
    proof3:
      "A ferramenta explain-to-my-boss_POST apareceu no MCP porque a definição incluía MCP_VISIBLE. Agora o Claude Desktop pode explicar suas decisões ao seu chefe por você.",
    proofClosing:
      "Uma definição. Cinco arquivos no total. Três UIs completamente diferentes. O contrato do endpoint não mudou. Só a camada de apresentação.",
  },

  underTheHoodSection: {
    title: "Por baixo do capô",
    definitionTitle: "definition.ts: o contrato vivo",
    definitionPara:
      "A definição é um contrato vivo que toda plataforma lê em runtime. Mude e tudo se atualiza. Apague a pasta e nada quebra mais adiante. Não sobra código gerado para limpar.",
    repositoryTitle: "repository.ts: nunca throw",
    repositoryPara:
      "Funções de repository nunca lançam exceção. Erros circulam como dados: tipados, explícitos e tratáveis por quem chama. A IA consegue raciocinar sobre os caminhos de falha. Nenhuma exceção surpresa.",
    repositoryCodeComment: "// Retorna ResponseType<T> - nunca lança exceção",
    routeTitle: "route.ts: a ponte inteira",
    routePara:
      "O route.ts liga a definição ao handler. O endpointsHandler cuida de validação, autenticação, logging e exposição para as 13 plataformas. A lógica de negócio em si é uma linha.",
    statsTitle: "Os números",
    statEndpoints: "374 endpoints",
    statEndpointsDetail: "Um padrão, aplicado 374 vezes",
    statAny: "Zero `any`",
    statAnyDetail: "Garantido no build, não por convenção",
    statLanguages: "Três idiomas",
    statLanguagesDetail:
      'Checado em compilação: t("typo.here") é um erro de compilação',
    statsClosing: "Isso não é convenção. É garantido no build.",
  },

  onePatternQuote: "Um padrão. Repetido 374 vezes.",

  vibeSenseTeaser: {
    eyebrow: "A seguir",
    title: "Vibe Sense: o pipeline é a plataforma",
    description:
      "Todo nó num grafo do Vibe Sense é um endpoint comum do next-vibe. O mesmo createEndpoint(). A mesma estrutura de 3 arquivos. Um indicador EMA é um endpoint. Um avaliador de limite é um endpoint. E por ser um endpoint, você pode chamá-lo da CLI, da IA, de qualquer lugar.",
    calloutLine: "O pipeline é a plataforma.",
    teaser:
      "O Vibe Sense é só... mais endpoints. A mesma coisa, aplicada a séries temporais. Funis de leads. Economia de créditos. Crescimento de usuários. Sua plataforma observando a si mesma.",
    cta: "Voltar ao blog",
  },

  closing: {
    title: "Defina uma vez. Existe em todo lugar.",
    para: "O WordPress deu a todo mundo o poder de publicar. O next-vibe deixa você criar plataformas para web, mobile, CLI, agentes de IA e automação. Elas monitoram a si mesmas, raciocinam sobre os próprios dados e agem com base no que encontram.",
    cta: "Dê uma estrela ao next-vibe no GitHub",
    frameworkCta: "Conheça o next-vibe",
  },
};
