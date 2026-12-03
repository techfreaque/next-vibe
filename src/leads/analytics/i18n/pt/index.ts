import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  leadAnalytics: {
    traffic: {
      label: "Tráfego",
      description:
        "Pessoas, bots ou tráfego desconhecido, conforme o agente do usuário",
      all: "Todo o tráfego",
      humans: "Pessoas",
      bots: "Bots",
      unknown: "Desconhecido (sem agente do usuário)",
      notBots: "Pessoas e tráfego desconhecido",
    },
    botFamily: {
      label: "Agente",
      description:
        "Família do agente do usuário. A categoria Pessoas inclui os agentes que não se encaixam em nenhuma regra de bot.",
      human: "Pessoa",
      meta: "Rastreador da Meta",
      google: "Googlebot",
      bing: "Bingbot",
      openai: "Bots da OpenAI",
      anthropic: "Bots do Claude",
      perplexity: "Bots da Perplexity",
      otherAi: "Outros rastreadores de IA",
      socialPreview: "Prévias de links",
      automation: "Scripts e navegadores sem interface",
      otherBot: "Outros bots",
      noUa: "Sem agente do usuário",
    },
    channel: {
      label: "Tipo de canal",
      description: "Como o lead chegou pela primeira vez",
      all: "Todos os canais",
      campaign: "Campanha",
      referral: "Indicação",
      organic: "Orgânico",
      aiAssistant: "Assistente de IA",
      direct: "Direto",
      unattributed: "Sem rastreamento",
    },
    device: {
      label: "Dispositivo",
      description: "Tipo de dispositivo identificado pelo agente do usuário",
      desktop: "Computador",
      mobile: "Celular",
      tablet: "Tablet",
      bot: "Bot",
      unknown: "Desconhecido",
    },
    reach: {
      label: "Etapa alcançada",
      description: "Só os leads que chegaram pelo menos a esta etapa",
      any: "Qualquer etapa",
      visited: "Visita registrada",
      signedUp: "Conta criada",
      emailConfirmed: "E-mail confirmado",
      firstChat: "Primeira conversa",
      paid: "Pagamento realizado",
    },
    dimension: {
      label: "Detalhar por",
      description: "Critério de detalhamento da tabela",
      channelType: "Tipo de canal",
      channel: "Canal",
      source: "Origem UTM",
      medium: "Meio UTM",
      campaign: "Campanha UTM",
      referrerHost: "Site de origem",
      landingPath: "Página de entrada",
      refCode: "Código de indicação",
      country: "País do visitante",
      localeCountry: "Região do idioma",
      device: "Dispositivo",
      browser: "Navegador",
      os: "Sistema operacional",
      browserLanguage: "Idioma do navegador",
      botFamily: "Agente",
    },
    abuse: {
      groupBy: {
        label: "Agrupar por",
        description:
          "Agrupe leads pelo prefixo da rede ou pelo agente do usuário exato",
        ipPrefix: "Prefixo de IP (/24, /48)",
        uaFingerprint: "Agente do usuário",
      },
    },
    filters: {
      channel: {
        label: "Canal",
        description:
          "Canal do primeiro contato, por exemplo, direct ou ref:CODE",
      },
      source: {
        label: "Origem UTM",
        description: "utm_source do primeiro contato, por exemplo, google",
      },
      medium: {
        label: "Meio UTM",
        description: "utm_medium do primeiro contato, por exemplo, cpc",
      },
      campaign: {
        label: "Campanha UTM",
        description: "utm_campaign do primeiro contato",
      },
      referrerHost: {
        label: "Site de origem",
        description:
          "Domínio de origem do primeiro contato, por exemplo, reddit.com",
      },
      landingPath: {
        label: "Página de entrada",
        description: "Primeira página visitada, por exemplo, /en-US/story",
      },
      refCode: {
        label: "Código de indicação",
        description: "Código de indicação do primeiro contato ou do lead",
      },
      country: {
        label: "País do visitante",
        description:
          "País do visitante a partir do IP, por exemplo, DE (ZZ = desconhecido)",
      },
      localeCountry: {
        label: "Região do idioma",
        description:
          "Região associada ao idioma escolhido no site, por exemplo, DE ou GLOBAL",
      },
      browser: {
        label: "Navegador",
        description: "Nome do navegador, por exemplo, Chrome",
      },
      os: {
        label: "Sistema operacional",
        description: "Sistema operacional, por exemplo, Android",
      },
      browserLanguage: {
        label: "Idioma do navegador",
        description:
          "Idioma principal do navegador na primeira visita, por exemplo, hi",
      },
      ipPrefix: {
        label: "Prefixo de IP",
        description: "Rede, por exemplo, 203.0.113.0/24 ou 2001:db8:1::/48",
      },
      uaFingerprint: {
        label: "ID do agente do usuário",
        description:
          "Identificador de 10 caracteres do agente do usuário exato",
      },
      createdFrom: {
        label: "Criado a partir de",
        description:
          "Leads criados a partir desta data, inclusive (YYYY-MM-DD)",
      },
      createdTo: {
        label: "Criado até",
        description: "Leads criados até esta data, inclusive (YYYY-MM-DD)",
      },
      reachedFrom: {
        label: "Etapa a partir de",
        description: "A etapa foi alcançada nesta data ou depois",
      },
      reachedTo: {
        label: "Etapa até",
        description: "A etapa foi alcançada nesta data ou antes",
      },
    },
    metrics: {
      visits: "Visitas",
      visitors: "Visitantes",
      leads: "Leads",
      humanLeads: "Leads humanos",
      notBotLeads: "Leads sem bots",
      botLeads: "Leads de bots",
      signups: "Contas criadas",
      emailConfirmed: "E-mails confirmados",
      firstChats: "Iniciaram conversa",
      payers: "Pagantes",
      signupRate: "Taxa de criação de conta",
      payRate: "Taxa de pagamento",
      botShare: "Proporção de bots",
      distinctUas: "Agentes",
      freeCredits: "Créditos grátis",
      firstSeen: "Primeira atividade",
      lastSeen: "Última atividade",
    },
    unknownCountry: "Desconhecido",
    none: "(nenhum)",
    noneHint: "Sem rastreamento: lead criado pela API ou sem agente do usuário",
    overviewFailed: "Não foi possível calcular o resumo de aquisição.",
  },
};
