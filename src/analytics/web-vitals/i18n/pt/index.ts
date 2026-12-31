import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/pt";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    measurements: "Medições de velocidade das páginas",
  },
  ...analyticsTranslations,
  category: "Análises",
  tags: {
    performance: "Desempenho",
    seo: "SEO",
  },

  enums: {
    metric: {
      lcp: "Largest Contentful Paint",
      inp: "Interaction to Next Paint",
      cls: "Cumulative Layout Shift",
      ttfb: "Time to First Byte",
      fcp: "First Contentful Paint",
    },
    rating: {
      good: "Bom",
      needsImprovement: "Precisa melhorar",
      poor: "Ruim",
    },
    device: {
      mobile: "Celular",
      desktop: "Computador",
    },
    pageType: {
      storyHome: "Início",
      storyPage: "Página de história",
      blogIndex: "Índice do blog",
      blogPost: "Post do blog",
      storyCompare: "Página de comparação",
      models: "Lista de modelos",
      modelDetail: "Página do modelo",
      modelCompare: "Comparativo entre modelos",
      modelChangelog: "Histórico de alterações do modelo",
      skill: "Página da habilidade",
      skills: "Lista de habilidades",
      docs: "Documentação",
      help: "Ajuda",
      pricing: "Preços",
      create: "Criação de mídia",
      threads: "Chat",
      account: "Conta",
      tools: "Ferramentas",
      other: "Outro",
    },
  },

  fields: {
    metric: "Métrica",
    value: "Valor",
    rating: "Classificação",
    navigationType: "Tipo de navegação",
    path: "Caminho da página",
    device: "Dispositivo",
    metrics: "Medições",
    days: "Dias",
    pageType: "Tipo de página",
    samples: "Amostras",
    p75: "p75",
    goodShare: "Bom",
    poorShare: "Ruim",
  },

  post: {
    title: "Registrar Web Vitals",
    titleShort: "Registrar métricas",
    description:
      "Registra os Core Web Vitals (LCP, INP, CLS, TTFB, FCP) de uma visita real à página.",
    recorded: "Registrado",
    success: {
      title: "Métricas registradas",
      description: "Medições registradas.",
    },
  },

  get: {
    title: "Web Vitals",
    titleShort: "Web Vitals",
    description:
      "Core Web Vitals de visitas reais por tipo de página, com p75 e a proporção de visitas nas faixas boa e ruim.",
    empty: "Ainda não há medições para este período.",
    since: "Desde",
    total: "Medições",
    targets:
      "Metas para o p75: LCP abaixo de 2,5 s, INP abaixo de 200 ms e CLS abaixo de 0,1.",
    success: {
      title: "Web Vitals carregados",
      description: "Medições de visitas reais por tipo de página.",
    },
  },

  errors: {
    validation: {
      title: "Medições inválidas",
      description: "Confira os valores enviados.",
    },
    network: {
      title: "Erro de rede",
      description: "A solicitação não chegou ao servidor.",
    },
    unauthorized: {
      title: "Entre na sua conta",
      description: "Entre para ver este relatório.",
    },
    forbidden: {
      title: "Sem acesso",
      description: "Apenas administradores.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Nenhum resultado.",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível processar as medições.",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Algo inesperado aconteceu.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro.",
    },
    conflict: {
      title: "Conflito",
      description: "Os dados mudaram nesse meio-tempo.",
    },
  },
  figures: {
    title: "Velocidade das páginas",
    description:
      "Com que rapidez as páginas carregam e respondem para visitantes reais, por tipo de página.",
    phones: "Velocidade das páginas no celular",
    desktop: "Velocidade das páginas no computador",
    visible: "Tempo de carregamento",
    reaction: "Tempo de resposta",
    shift: "Mudança de layout",
  },
};
