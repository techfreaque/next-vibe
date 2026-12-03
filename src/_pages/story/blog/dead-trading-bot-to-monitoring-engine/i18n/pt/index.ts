import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "De bot de trading abandonado a motor de monitoramento",
    description:
      "Abandonei um bot de trading anos atrás. O pipeline DataSource, Indicator, Evaluator, Action serve para qualquer negócio. Refiz tudo no next-vibe.",
    category: "Vibe Sense",
    imageAlt: "Pipeline de monitoramento do Vibe Sense: next-vibe",
    keywords:
      "vibe sense, monitoramento, bot de trading, endpoints, EMA, pipeline, next-vibe, TypeScript",
    ogTitle: "Meu bot de trading abandonado virou um motor de monitoramento",
    ogDescription:
      "O bot de trading acertou na arquitetura. Eu só errei onde construí.",
    twitterTitle: "Bot de trading morto → motor de monitoramento ao vivo",
    twitterDescription:
      "Cada nó é um endpoint. O pipeline é só endpoints chamando endpoints.",
  },
  backToBlog: "Voltar ao blog",
  hero: {
    eyebrow: "Vibe Sense",
    title: "Esta é a sua plataforma vigiando a si mesma.",
    subtitle:
      "Abandonei um bot de trading anos atrás. A arquitetura dele virou a parte mais interessante do next-vibe. Cada nó do grafo é um endpoint: chamável pela CLI, visível para a IA, conectado à sua plataforma.",
    readTime: "14 min de leitura",
  },
  origin: {
    title: "O bot de trading que eu abandonei",
    paragraph1:
      "Alguns anos atrás, fiz um fork do OctoBot e construí algo que chamei de Octane. Backend em Python, frontend em React. Dava para arrastar indicadores técnicos para um canvas, encadear avaliadores, configurar regras de execução, criar alertas, disparar ordens. Tinha um construtor visual de estratégias completo. Ainda uso para a minha própria carteira.",
    paragraph2:
      "Abandonei como base de código. O Python tinha se espalhado demais, a arquitetura acumulou tanta dívida que cada mudança parecia cara, e eu tinha outras coisas para construir.",
    paragraph3:
      "Mas continuei pensando nele. Mais precisamente, no que fazia ele funcionar como sistema.",
    quoteText:
      "O bot de trading acertou na arquitetura. O meu erro foi construí-lo isolado.",
    timeline: {
      octane: {
        label: "Octane (fork do OctoBot)",
        description:
          "Construtor visual de estratégias, indicadores de arrastar e soltar, backend em Python. Abandonado como base de código.",
      },
      insight: {
        label: "A sacada",
        description:
          "Essa estrutura não descreve trading. Descreve qualquer processo de negócio com dados ao longo do tempo.",
      },
      rebuilt: {
        label: "Refeito dentro do next-vibe",
        description:
          "Com tipagem de verdade. Cada nó é um endpoint padrão. Acessível em todo lugar onde a plataforma está.",
      },
    },
  },
  insight: {
    title: "Todo negócio é uma série temporal",
    intro:
      "Num bot de trading, as peças são simples. Uma fonte de dados: preço, volume, o que você estiver lendo. Um indicador: média móvel, RSI, MACD, pega dados brutos e produz um sinal derivado. Um avaliador: a média rápida está acima da lenta? Condição booleana. Uma ação: quando o avaliador dispara, faça algo.",
    realization:
      "Essa estrutura não descreve trading. Descreve qualquer processo de negócio em que você tem dados ao longo do tempo, condições que importam e ações que quer executar quando essas condições são atendidas.",
    examples: {
      userGrowth: {
        label: "Crescimento de usuários",
        description:
          "Isso é uma série temporal. Está em queda? Isso é um avaliador. Enviar uma campanha de reconquista? Isso é uma ação.",
      },
      emailHealth: {
        label: "Saúde das campanhas de e-mail",
        description:
          "Taxa de abertura, de bounce, de descadastro. Tudo série temporal. Tudo condição que dá para avaliar. Tudo acionável.",
      },
      creditEconomy: {
        label: "Economia de créditos",
        description:
          "Velocidade de gasto. Taxa de consumo vs. taxa de compra. Tudo isso.",
      },
      revenueAnomaly: {
        label: "Anomalias de receita",
        description:
          "A taxa de reembolso passa de 20% num dia: a Thea é avisada antes de você ver isso num dashboard.",
      },
    },
  },
  architecture: {
    title: "Os quatro tipos de nó",
    subtitle:
      "Três tipos de nó que você precisa entender para ler qualquer grafo. Mais um quarto que fecha o ciclo.",
    dataSource: {
      label: "DataSource",
      description:
        "Um endpoint do próprio domínio que consulta o banco de dados e retorna { timestamp, value }[] para um intervalo de tempo e uma resolução. Mora com o seu domínio. Conhece o próprio schema.",
    },
    indicator: {
      label: "Indicator",
      description:
        "Um endpoint de cálculo puro e reutilizável: EMA, RSI, MACD, Bandas de Bollinger, clamp, delta, média por janela. Sem SQL. Sem conhecimento de domínio. Use em qualquer fonte de dados.",
    },
    evaluator: {
      label: "Evaluator",
      description:
        "Um limite ou uma condição. Recebe uma série e faz uma pergunta. Este valor está abaixo de 0.7? Esta razão passou de 20%? Retorna um sinal: disparou ou não disparou.",
    },
    action: {
      label: "Action",
      description:
        "Quando o avaliador anterior dispara, um endpoint específico é chamado. No mesmo processo. Sem HTTP. Mesma validação, mesma autenticação, mesmo tipo de resposta de qualquer outra chamada no sistema.",
    },
    connector: "alimenta",
  },
  unified: {
    title: "Cada nó é um endpoint",
    intro: "Este é o ponto que eu quero deixar claro agora, antes de seguir.",
    oldApproach: {
      label: "Abordagem antiga (Octane)",
      description:
        "A EMA existe só como nó num grafo. Não dá para chamá-la pela CLI. Ela não aparece como ferramenta de IA. É um detalhe de implementação privado.",
    },
    newApproach: {
      label: "Abordagem do next-vibe",
      description:
        "Cada nó do Vibe Sense é um endpoint padrão, definido com createEndpoint(), registrado no mesmo registro de endpoints de todo o resto da plataforma.",
    },
    cliCaption:
      "Chame o mesmo endpoint de EMA pela CLI, sozinho. Ele usa a mesma definição, validação e autenticação do nó no grafo do funil de leads.",
    insight:
      "O MESMO endpoint que é um nó no seu grafo de funil de leads também é uma ferramenta independente em 13 plataformas.",
    keyLine: "O pipeline é só endpoints chamando endpoints.",
  },
  actionCallout: {
    title: "Mas ações não são trades",
    body: "Quando um sinal dispara, o motor chama qualquer endpoint. No mesmo processo. Sem ida e volta HTTP. Um alerta. O disparo de uma campanha. Uma escalada para a IA com contexto já preenchido. A Thea é avisada. Uma sequência de reconquista começa. O que estiver ligado àquele avaliador.",
    noWebhook: "Sem webhook.",
    noAlerting: "Sem serviço de alertas sob medida.",
    noZapier: "Sem Zapier.",
    punchline: "A plataforma chama a si mesma.",
    examples: {
      alert: {
        label: "Alerta",
        description: "Chame complete-task: a Thea pega na hora.",
      },
      campaign: {
        label: "Campanha",
        description:
          "Dispare uma sequência de conversão quando a velocidade de leads cruzar um limite.",
      },
      ai: {
        label: "Escalada para a IA",
        description:
          "Dispare uma execução de IA com contexto já preenchido sobre o sinal que a acionou.",
      },
    },
  },
  funnel: {
    title: "Percorrendo o grafo do funil de leads",
    subtitle:
      "Este é o Lead Acquisition Funnel. Ele roda a cada seis horas. Vamos segui-lo de cima a baixo.",
    column1: {
      label: "Coluna 1: Fontes de dados",
      description:
        "Endpoints reais. Cada um fica em leads/data-sources/. Recebem um intervalo de tempo e uma resolução, rodam a consulta SQL e retornam { timestamp, value }[].",
      nodes: {
        created: {
          name: "leads.created",
          description:
            "Consulta leads por created_at. Esparso: horas sem leads novos não geram ponto de dado.",
        },
        converted: {
          name: "leads.converted",
          description:
            "Agrupado por converted_at, conta os leads que chegaram ao status SIGNED_UP.",
        },
        bounced: {
          name: "leads.bounced",
          description: "Leads com e-mail com bounce por intervalo de tempo.",
        },
        active: {
          name: "leads.active",
          description:
            "Indicador de snapshot na resolução ONE_DAY. Conta o total de leads fora de estados finais.",
        },
      },
    },
    column2: {
      label: "Coluna 2: Indicadores",
      description:
        'Cálculo puro. O endpoint de EMA fica em analytics/indicators/ema. A configuração dele no grafo é só { type: "indicator", indicatorId: "ema", params: { period: 7 } }.',
      nodes: {
        ema7: {
          name: "leads_created_ema7",
          description:
            "Indicador EMA, period=7. Estende automaticamente o intervalo buscado acima para o aquecimento.",
        },
        conversionRate: {
          name: "conversion_rate",
          description:
            "Transformador: divide leads.converted por leads.created em cada intervalo de tempo. Limitado entre 0 e 1.",
        },
      },
    },
    column3: {
      label: "Coluna 3: Avaliadores",
      description:
        "Condições de limite. Cada um retorna um sinal: disparou ou não disparou.",
      nodes: {
        leadDrop: {
          name: "eval_lead_drop",
          description:
            "EMA(7) < 0.7 na resolução ONE_WEEK. A velocidade de criação de leads, suavizada em 7 períodos, cai abaixo de 70%.",
        },
        zeroLeads: {
          name: "eval_zero_leads",
          description:
            "leads.created < 1/dia. Um dia inteiro passa sem nenhum lead novo.",
        },
        lowConversion: {
          name: "eval_low_conversion",
          description:
            "conversion_rate < 5%/semana. A conversão do funil cai abaixo de 5%.",
        },
      },
    },
  },
  domainOwned: {
    title: "Fontes de dados que pertencem ao domínio",
    subtitle:
      "Uma das decisões de arquitetura de que mais me orgulho: as fontes de dados moram no próprio domínio, não num diretório central vibe-sense/.",
    leadsLabel: "Domínio de leads",
    leadsCount: "... 15 fontes de dados no total",
    creditsLabel: "Domínio de créditos",
    creditsCount: "... 17 fontes de dados no total",
    explanation:
      "leads/data-sources/leads-created conhece a tabela de leads. Importa de leads/db. Usa LeadStatus de leads/enum. Se você apaga o módulo de leads, as fontes de dados vão junto. Nada fica órfão.",
    indicators: {
      label: "Indicadores em analytics/indicators/",
      description:
        "Cálculo puro: EMA, RSI, MACD, Bandas de Bollinger, clamp, delta, média por janela. Sem conhecimento de domínio. Use em qualquer fonte de dados.",
    },
    registration:
      "Na inicialização, o registro de indicadores descobre os dois sozinho. Endpoints de fonte de dados se registram como definições de nó. Endpoints de indicador também. Você adiciona um domínio novo, adiciona endpoints em data-sources/, exporta graphSeeds. Eles aparecem.",
    keyLine: "O domínio cuida da própria observabilidade.",
  },
  safety: {
    title: "Versionamento, backtest, persistência",
    subtitle:
      "Três coisas que deixam o Vibe Sense seguro para rodar em produção.",
    versioning: {
      label: "Versionamento",
      description:
        "Os grafos são versionados. Quando você edita um grafo, cria uma versão nova. Nunca altera a ativa. A versão nova é um rascunho. Você a promove de forma explícita. Fazer rollback é trivial.",
    },
    backtest: {
      label: "Backtest",
      description:
        "Antes de promover, você pode rodar um backtest num intervalo histórico. As condições são avaliadas. Os sinais são registrados. Os endpoints nunca disparam. Portão fechado.",
    },
    persist: {
      label: "Modos de persistência",
      always: {
        label: "always",
        description:
          "Cada ponto calculado é gravado no armazenamento de datapoints. Para indicadores baseados em eventos: leads criados por minuto, créditos gastos por minuto.",
      },
      snapshot: {
        label: "snapshot",
        description:
          "Calculado sob demanda e guardado em cache, mas não gravado na tabela principal. Totais diários, contagens acumuladas.",
      },
      never: {
        label: "never",
        description:
          "Sempre recalculado ao vivo a partir das entradas. Saídas de EMA, razões: zero custo de armazenamento. O lookback se estende sozinho para o aquecimento.",
      },
    },
  },
  ships: {
    title: "O que já está pronto e o que vem aí",
    prodReady: {
      label: "Pronto para produção hoje",
      items: {
        engine:
          "Motor completo: endpoints de fonte de dados, endpoints de indicador (EMA, RSI, MACD, Bollinger, clamp, delta, janela), avaliadores de limite, nós transformadores, nós de ação por endpoint.",
        execution:
          "Execução topológica pelo graph walker. Suporte a múltiplas resoluções com escala automática para cima e para baixo. Extensão de intervalo que considera o lookback.",
        versioning:
          "Versionamento, modo backtest com histórico completo de execuções, persistência de sinais como trilha de auditoria.",
        cli: "Acesso pela CLI: vibe vibe-sense-ema, vibe vibe-sense-rsi, qualquer endpoint de indicador, chamável de forma independente.",
        mcp: "Registro no MCP: os endpoints de indicador aparecem na lista de ferramentas. A Thea pode chamar indicadores direto.",
        seeds:
          "Grafos de seed: 29 grafos em 9 domínios, leads, créditos, usuários, assinaturas, indicações, newsletters, pagamentos, messenger, chat de IA e saúde do sistema. Todos rodam de cara com vibe dev.",
      },
    },
    coming: {
      label: "Próximos passos",
      items: {
        builder:
          "Construtor visual de grafos com arrastar e soltar. O motor está pronto. O editor em canvas é o próximo capítulo.",
        trading:
          "Endpoints de trading. Endpoints de fonte de dados de preço, endpoints de API de corretoras, execução de ordens ligada como nós de endpoint. Um grafo de trading é só mais um grafo.",
        marketplace:
          "Marketplace de estratégias. Quando dá para montar grafos visualmente, dá para compartilhá-los. Importe uma estratégia pronta de monitoramento de leads. Faça um fork, modifique.",
      },
    },
  },
  vision: {
    title: "O que isso realmente é",
    paragraph1:
      "Todo processo de negócio que pode ser descrito como: com estes dados, quando estas condições forem atendidas, faça isto. Isso é um grafo do Vibe Sense. Monitoramento, sim. Alertas, sim. Mas também: qualificação automática de leads, detecção de anomalias de receita, equilíbrio da economia de créditos, automação de marketing.",
    paragraph2:
      "O bot de trading acertou na arquitetura. Indicadores, avaliadores, ações, modo backtest. O meu erro foi construí-lo isolado. No Octane, a EMA ficava presa dentro do pipeline. No next-vibe, a EMA é um endpoint de primeira classe.",
    keyLine:
      "Você não constrói um sistema de monitoramento. Você constrói sua plataforma. O sistema de monitoramento já está lá.",
    closeTagline:
      "Defina uma vez. Existe em todo lugar. O pipeline é só endpoints chamando endpoints.",
    cta: {
      primary: "Ver no GitHub",
      secondary: "Voltar ao blog",
    },
    quickstart: {
      label: "Início rápido",
      description:
        "vibe dev sobe o PostgreSQL no Docker, roda as migrations, popula os dados, cria os grafos do Vibe Sense, preenche 365 dias de dados históricos e inicia o servidor de desenvolvimento. Abra localhost:3000. Os grafos já estão rodando.",
    },
  },
  ui: {
    emaFunctionLabel: "computeEma()",
  },
};
