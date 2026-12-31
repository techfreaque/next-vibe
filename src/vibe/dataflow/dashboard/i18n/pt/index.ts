import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    dashboard: "painel",
  },
  view: {
    period: "Período",
    periodOwn: "Períodos predefinidos",
    periods: {
      today: "Hoje",
      "this-month": "Este mês",
      "last-month": "Mês passado",
      "this-quarter": "Este trimestre",
      "last-quarter": "Trimestre passado",
      "this-year": "Este ano",
      "last-year": "Ano passado",
      "last-7-days": "Últimos 7 dias",
      "last-30-days": "Últimos 30 dias",
      "last-12-months": "Últimos 12 meses",
    },
    readAt: "Atualizado: {{time}}",
    allRows: "Mostrar todos ({{count}})",
    firstRows: "Mostrar os primeiros {{count}}",
    fewerRows: "Mostrar menos",
    sortBy: "Ordenar por {{column}}",
    more: "Mostrar mais números",
    less: "Mostrar menos números",
    empty: "Ainda não há nada aqui",
    comparedWith: {
      previous: "Em comparação com o período anterior",
      "last-year": "Em comparação com o ano passado",
    },
    target: "de {{target}}",
    size: "Início",
    states: {
      ok: "Tudo certo",
      warning: "Confira",
      critical: "Aja agora",
      unknown: "Desconhecido",
    },
    noBlocks: "Este painel está vazio",
    noBlocksHint: "Adicione os números que você quer ver todos os dias.",
  },
  edit: {
    start: "Personalizar",
    done: "Pronto",
    add: "Adicionar bloco",
    addTitle: "Qual número você quer ver?",
    search: "Buscar números",
    noFigures: "Nenhum número corresponde à sua busca.",
    undo: "Desfazer",
    reset: "Redefinir",
    resetHint: "Voltar à visão de antes das suas mudanças",
    resetCompany: "Padrão para toda a empresa",
    share: "Usar para toda a empresa",
    shared: "Toda a empresa agora vê esta visão.",
    companyLayout: "Você está vendo a visão da sua empresa.",
    defaultLayout: "Você está vendo a visão padrão.",
    ownLayout: "Você está vendo a sua própria visão.",
    drag: "Arraste para mover",
    earlier: "Mover {{name}} para a frente",
    later: "Mover {{name}} para trás",
    remove: "Remover {{name}}",
    settings: "Ajustes de {{name}}",
    place: "Lugar",
    placeFirst: "Sempre visível",
    placeMore: "Em “Mostrar mais números”",
    display: "Mostrar como",
    width: "Largura",
    heading: "Título",
    period: "Período",
    dashboardPeriod: "Período do painel",
    topRows: "Linhas",
    allRows: "Todas as linhas",
    compare: "Comparar com",
    compareNone: "Nada",
    comparisons: {
      previous: "O período anterior",
      "last-year": "O mesmo período do ano passado",
    },
    windowSize: "Quantos valores",
    limitColumn: "Marcar linhas por",
    noColumn: "Nenhuma coluna",
    limit: "Me avise quando o valor estiver",
    noLimit: "Nunca",
    above: "acima de",
    below: "abaixo de",
    limitValue: "Limite",
    smooth: "Calcular",
    smoothNone: "Como está",
    indicators: {
      average: "Média dos últimos {{count}}",
      sum: "Soma dos últimos {{count}}",
      trend: "Tendência dos últimos {{count}}",
    },
    widths: {
      "3": "Um quarto",
      "4": "Um terço",
      "6": "Metade",
      "8": "Dois terços",
      "12": "Largura total",
    },
    displays: {
      tile: "Número",
      progress: "Barra de progresso",
      alert: "Aviso",
      bar: "Barras",
      line: "Linha",
      area: "Área",
      stacked: "Barras empilhadas",
      ranking: "Ranking",
      share: "Participação",
      funnel: "Funil",
      heatmap: "Mapa de calor",
      list: "Lista",
      table: "Tabela",
    },
  },
  save: {
    title: "Salvar visão do painel",
    titleShort: "Salvar visão",
    description:
      "Escolha quais números um painel mostra, em que ordem e tamanho. Para você ou para toda a empresa.",
    fields: {
      dashboard: {
        label: "Painel",
        description:
          "Nome da ferramenta do painel, por exemplo sales-dashboard.",
      },
      companyId: {
        label: "Empresa",
        description: "A empresa a que a visão pertence.",
      },
      forCompany: {
        label: "Para toda a empresa",
        description: "Quem não tem visão própria vê esta.",
      },
      blocks: {
        label: "Blocos",
        description:
          "Os blocos em ordem: fonte, forma de mostrar e largura. Deixe vazio para voltar à visão anterior.",
      },
      origin: {
        label: "Visão em uso",
      },
    },
    errors: {
      validation: {
        title: "Este bloco não serve",
        description:
          "Um bloco cita um número que não existe aqui ou uma forma de mostrar que não serve.",
      },
      unauthorized: {
        title: "Entre primeiro",
        description: "Entre para mudar o seu painel.",
      },
      forbidden: {
        title: "Só para administradores da empresa",
        description:
          "Só um proprietário ou administrador da empresa muda a visão de todos.",
      },
      notFound: {
        title: "Painel não encontrado",
        description: "Não há painel com este nome que você possa mudar.",
      },
      conflict: {
        title: "A visão mudou",
        description: "A visão mudou nesse meio-tempo. Recarregue a página.",
      },
      network: {
        title: "Sem conexão",
        description: "Verifique sua conexão com a internet e tente de novo.",
      },
      server: {
        title: "Visão não salva",
        description:
          "O servidor não conseguiu salvar a sua visão. Tente de novo.",
      },
      unknown: {
        title: "Algo deu errado",
        description: "A sua visão não foi salva. Tente de novo.",
      },
      unsavedChanges: {
        title: "Mudanças não salvas",
        description: "Salve ou descarte primeiro as suas mudanças.",
      },
    },
    success: {
      title: "Visão salva",
      description: "O painel mostra os seus blocos.",
    },
  },
};
