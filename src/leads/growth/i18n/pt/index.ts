import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  referrer: {
    noneSentFrom: "nenhum enviado (origem: {{source}})",
  },
  acquisition: {
    title: "Aquisição de leads",
    description:
      "As chegadas usam a origem de cada visita. A atividade de leads e conversões usa a origem registrada do lead e o código de indicação creditado. A receita mostra pagamentos brutos aprovados na moeda selecionada. Contagens históricas de chegadas usam os registros de entrada que foi possível recuperar.",
    sources: {
      all: "Todas as origens",
      creator: "Código de criador",
      referral: "Código de indicação",
      campaign: "Campanha UTM",
      search: "Busca orgânica",
      aiAssistant: "Assistente de IA",
      referrer: "Referência externa",
      direct: "Direto",
      unattributed: "Sem atribuição",
    },
    metrics: {
      visits: "Visitas",
      leads: "Leads",
      signups: "Cadastros",
      firstChats: "Primeiros chats",
      payers: "Pagantes",
      revenue: "Receita",
    },
    fields: {
      type: "Tipo de origem",
      source: "Origem UTM",
      medium: "Mídia UTM",
      campaign: "Campanha UTM",
      referrerHost: "Domínio de referência",
      refCode: "Código de indicação",
      currency: "Moeda da receita",
      metric: "Métrica",
      excludeBots: "Excluir bots",
      excludeBotsDescription:
        "Somente visitas: remove acessos de bots e crawlers conhecidos, usando a mesma regra do funil de leads.",
    },
    series: "Aquisição de leads ao longo do tempo",
    empty: "Nenhuma atividade de aquisição neste período.",
    page: "Página",
    previous: "Anterior",
    next: "Próxima",
    apply: "Aplicar filtros",
  },
  category: "Crescimento",
  tags: {
    vibeSense: "vibe-sense",
    growth: "crescimento",
    campaigns: "campanhas",
    spend: "gastos",
  },
  enums: {
    currency: { eur: "EUR", usd: "USD", pln: "PLN" },
    funnelStep: {
      visit: "Primeira visita",
      chat: "Primeira mensagem no chat",
      signup: "Cadastro",
      newsletter: "Newsletter confirmada",
      paid: "Primeiro pagamento",
      retained: "Renovação no segundo mês",
    },
    attributionTouch: {
      first: "Primeiro toque",
      last: "Último toque",
    },
    channelType: {
      all: "Todos os canais",
      campaign: "Campanha (UTM)",
      referral: "Código de indicação",
      organic: "Referência orgânica",
      aiAssistant: "Assistente de IA",
      direct: "Direto",
    },
    paidKind: {
      subscription: "Assinatura",
      pack: "Pacote de créditos",
    },
    signupFlow: {
      chat: "Chat",
      skill: "Página de skill",
      blog: "Artigo do blog",
      compare: "Página de comparação",
      models: "Página de modelos",
      pricing: "Página de preços",
      checkout: "Tela de checkout",
      story: "Página institucional",
      signupPage: "Página de cadastro (sem origem)",
      other: "Outra página",
    },
  },
  links: {
    get: {
      search: "Buscar links de campanha",
      searchSubmit: "Buscar",
      noMatches: "Nenhum link de campanha corresponde à busca",
      title: "Links de campanha",
      titleShort: "Links de campanha",
      description:
        "Links rastreados por canal de marketing, com visitas, cadastros e usuários pagantes gerados por cada link.",
      response: {
        links: "Links",
      },
      widget: {
        title: "Links de campanha",
        create: "Novo link",
        refresh: "Atualizar",
        loading: "Carregando links…",
        empty: {
          title: "Nenhum link de campanha ainda",
          hint: "Crie um link para cada teste de canal. Cada visita, cadastro e pagamento gerado aparece aqui.",
          cta: "Criar primeiro link",
        },
        visits: "Visitas",
        signups: "Cadastros",
        paid: "Pagantes",
        funnel:
          "{{visits}} visitas → {{signups}} cadastros → {{paid}} pagantes",
        paidRate: "{{rate}} das visitas pagaram",
        refCode: "Ref {{code}}",
        landsOn: "Abre em {{path}}",
        copy: "Copiar link",
        copied: "Copiado",
        spend: "Gastos por canal",
      },
    },
    post: {
      title: "Criar link de campanha",
      titleShort: "Novo link",
      description:
        "Monte um link com parâmetros UTM para um canal, com opção de vincular a um código de indicação.",
      fields: {
        name: {
          label: "Nome",
          description:
            "Nome interno, ex.: 'Post de lançamento no Reddit r/LocalLLaMA'",
          placeholder: "Post de lançamento no Reddit",
        },
        channel: {
          label: "Origem (utm_source)",
          description: "De onde vem o tráfego: reddit, youtube, x",
          placeholder: "reddit",
        },
        medium: {
          label: "Mídia (utm_medium)",
          description: "Tipo de tráfego: social, cpc, email, video",
          placeholder: "social",
        },
        campaign: {
          label: "Campanha (utm_campaign)",
          description: "Teste ao qual este link pertence",
          placeholder: "launch-nov",
        },
        content: {
          label: "Conteúdo (utm_content)",
          description: "Opcional. Qual criativo ou posicionamento",
          placeholder: "top-comment",
        },
        term: {
          label: "Termo (utm_term)",
          description: "Opcional. Palavra-chave paga",
          placeholder: "ia sem censura",
        },
        destinationPath: {
          label: "Caminho de destino",
          description:
            "Caminho neste site aberto pelo link, ex.: / ou /pt-BR/story",
          placeholder: "/",
        },
        refCode: {
          label: "Código de indicação",
          description:
            "Opcional. Passa a visita por /track para creditar o código de indicação também",
          placeholder: "FRIEND2024",
        },
      },
      response: {
        id: "ID do link",
        url: "URL da campanha",
      },
      widget: {
        back: "Voltar",
        hint: "Use sempre o mesmo nome de origem para o mesmo canal. Os gastos e o custo por usuário pagante são agrupados por origem.",
        created: "Link pronto. Compartilhe exatamente esta URL:",
        copy: "Copiar link",
        copied: "Copiado",
      },
    },
  },
  spend: {
    get: {
      title: "Gastos por canal",
      titleShort: "Gastos por canal",
      description:
        "Gasto por canal e período, com cadastros, usuários pagantes e custo por pagante.",
      response: {
        rows: "Registros de gasto",
      },
      widget: {
        title: "Gastos por canal",
        subtitle: "Quanto cada canal custa e quanto sai cada usuário pagante.",
        add: "Registrar gasto",
        refresh: "Atualizar",
        loading: "Carregando gastos…",
        empty: {
          title: "Nenhum gasto registrado",
          hint: "Registre quanto custou o teste de um canal. O custo por pagante aparece assim que o canal trouxer alguém que paga.",
          cta: "Registrar primeiro gasto",
        },
        period: "{{from}} a {{to}}",
        signups: "Cadastros",
        paid: "Usuários pagantes",
        costPerPaid: "Custo / pagante",
        costPerSignup: "Custo / cadastro",
        none: "–",
        attribution:
          "Os usuários contam para o canal que os trouxe primeiro (primeiro toque), dentro do período.",
      },
    },
    post: {
      title: "Registrar gasto do canal",
      titleShort: "Registrar gasto",
      description:
        "Registre quanto um canal custou em um período. Mesmo canal e data inicial sobrescrevem o registro.",
      fields: {
        channel: {
          label: "Canal",
          description:
            "utm_source do canal ou ref:CODE para parceiro de indicação",
          placeholder: "reddit",
        },
        periodStart: {
          label: "De",
          description: "Primeiro dia do período de gasto",
        },
        periodEnd: {
          label: "Até",
          description: "Último dia do período de gasto",
        },
        amount: {
          label: "Valor",
          description: "Total gasto no período",
        },
        currency: {
          label: "Moeda",
          description: "Moeda do valor informado",
        },
        note: {
          label: "Observação",
          description: "Opcional. O que o valor comprou",
          placeholder: "2 posts impulsionados",
        },
      },
      response: {
        id: "ID do registro",
      },
      widget: {
        back: "Voltar",
        hint: "Use o mesmo nome de origem dos seus links de campanha, senão o gráfico não consegue cruzar gastos com usuários.",
      },
    },
  },
  dataSources: {
    fields: {
      resolution: { label: "Resolução", description: "Tamanho do intervalo" },
      range: {
        label: "Período",
        description: "Intervalo de tempo da consulta",
      },
      lookback: {
        label: "Histórico anterior",
        description: "Barras extras antes do início do período",
      },
      meta: { label: "Meta", description: "Metadados de execução do nó" },
      touch: {
        label: "Atribuição",
        description: "Agrupar pelo primeiro ou pelo último toque",
      },
      channelType: {
        label: "Tipo de canal",
        description: "Campanha, indicação, orgânico, direto ou todos",
      },
      channel: {
        label: "Canal",
        description:
          "Chave exata do canal: utm_source, ref:CODE, domínio de referência ou direct. Vazio = qualquer",
      },
      currency: {
        label: "Moeda",
        description: "Soma apenas gastos registrados nesta moeda",
      },
      convertToUsd: {
        label: "Todas as moedas em USD",
        description:
          "Soma todas as moedas convertidas para USD pela taxa de câmbio do financeiro. Ignora o filtro de moeda.",
      },
    },
    funnelStep: {
      post: {
        title: "Etapa do funil",
        titleShort: "Etapa do funil",
        description:
          "Fluxos que alcançam uma etapa do funil de crescimento por intervalo, com filtro por canal",
        fields: {
          step: {
            label: "Etapa",
            description:
              "Etapa do funil: visit, chat, signup, newsletter, paid, retained",
          },
          result: {
            label: "Fluxos",
            description: "Contagem da etapa por intervalo",
          },
        },
      },
    },
    channelSpend: {
      post: {
        title: "Gastos por canal",
        titleShort: "Gastos por canal",
        description:
          "Gasto de marketing registrado por intervalo, distribuído igualmente ao longo de cada período",
        fields: {
          result: { label: "Gasto", description: "Gasto por intervalo" },
        },
      },
    },
  },
  errors: {
    validation: {
      title: "Dados inválidos",
      description: "Verifique os campos destacados",
    },
    unauthorized: {
      title: "Sessão não iniciada",
      description: "Entre como administrador",
    },
    forbidden: {
      title: "Somente administradores",
      description:
        "As ferramentas de crescimento exigem perfil de administrador",
    },
    notFound: {
      title: "Não encontrado",
      description: "Esse registro não existe",
    },
    conflict: {
      title: "Conflito",
      description: "O registro mudou enquanto isso. Recarregue e tente de novo",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível concluir a solicitação",
    },
    network: {
      title: "Erro de rede",
      description: "A solicitação não chegou ao servidor",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Algo inesperado falhou",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro",
    },
    invalidRefCode: "O código de indicação {{code}} não existe ou está inativo",
    invalidPeriod:
      "A data final do período deve ser igual ou posterior à inicial",
    invalidDestination:
      "O caminho de destino deve começar com / e permanecer neste site",
  },
  success: {
    title: "Pronto",
    description: "Salvo",
  },
};
