import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/pt";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  margin: {
    title: "Valor e margem",
    description:
      "Quanto valem os créditos usados, quanto custam e quem pagou por eles.",
  },
  get: {
    title: "Uso e custos",
    titleShort: "Uso e custos",
    description: "Quem usa a IA, com qual modelo e quanto custa, dia a dia.",
    tags: {
      usage: "uso de créditos",
      margin: "margem",
    },
    fields: {
      actor: {
        label: "Quem consumiu",
        description: "Contas, visitantes sem conta ou ambos",
      },
      creditKind: {
        label: "Créditos",
        description: "Cota grátis mensal, créditos de pacotes ou ambos",
      },
      model: {
        label: "Modelo",
        description: "Apenas consumo com este ID de modelo",
      },
      feature: {
        label: "Recurso",
        description:
          "Apenas consumo neste recurso (chat, geração de imagens etc.)",
      },
      provider: {
        label: "Provedor",
        description:
          "Apenas o consumo que este provedor nos cobra, pela chave dele, como openrouter",
      },
      person: {
        label: "Pessoa",
        description: "Só o que esta pessoa usou",
      },
      peopleBy: {
        label: "Ordenar pessoas por",
        description: "A coluna que ordena a lista de pessoas.",
      },
      peopleDescending: {
        label: "Do maior para o menor",
        description: "Desligado: o menor valor primeiro.",
      },
      includeInternal: {
        label: "Incluir contas de administradores",
        description: "Contar também o que os administradores usam",
      },
    },
    response: {
      personLimits: "Limites da pessoa",
      window: "Período",
      appliedFilters: "Filtros aplicados",
      kpis: "Indicadores",
      spendByActor: "Consumo por público",
      spendByKind: "Consumo por tipo de crédito",
      costVsSpend: "Valor do consumo e custo do provedor",
      byModel: "Por modelo",
      byFeature: "Por recurso",
      byProvider: "Provedores",
      featureLabels: "Nomes dos recursos",
      topSpenders: "Quem mais consumiu",
    },
    errors: {
      validation: {
        title: "Filtros inválidos",
        description: "Confira o período e os filtros e tente de novo.",
      },
      unauthorized: {
        title: "É preciso entrar na conta",
        description: "Entre como administrador para ver o uso de créditos.",
      },
      forbidden: {
        title: "Apenas administradores",
        description: "Só administradores podem ver o uso de créditos.",
      },
      notFound: {
        title: "Nenhum resultado",
        description: "Nenhum dado de uso corresponde a esta consulta.",
      },
      server: {
        title: "Falha no relatório",
        description:
          "Não foi possível gerar o relatório de uso de créditos. Tente de novo.",
      },
      unknown: {
        title: "Erro inesperado",
        description: "Ocorreu um erro ao carregar o relatório.",
      },
      network: {
        title: "Erro de conexão",
        description: "Não foi possível conectar ao servidor.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Aplique ou descarte as alterações nos filtros primeiro.",
      },
      conflict: {
        title: "Conflito de dados",
        description:
          "Os dados mudaram durante o carregamento. Atualize o relatório.",
      },
    },
    success: {
      title: "Relatório pronto",
      description: "Uso de créditos carregado",
    },
  },
  widget: {
    counted: "São contados: {{groups}}",
    group: {
      admins: "Administradores",
      noAdmins: "sem administradores",
    },
    extra: {
      creditsPurchased: "Créditos comprados",
      creditsUnused: "Créditos pagos ainda disponíveis",
      nothingRecorded: "Nenhum registro",
      paidShareHint2:
        "Consumo de pacotes comprados e assinaturas entre os gastos de origem conhecida. Falta a origem de {{missing}} do consumo",
      costedPct: "% com custo registrado",
      paidShare: "Parcela paga",
      paidShareHint:
        "Consumo de pacotes comprados e assinaturas, no valor total de {{value}}",
      freeCostHint3:
        "Custo cobrado pelo provedor por {{credits}} créditos grátis, com registro para {{coverage}} do consumo",
      fundGrants: "Créditos concedidos",
      boughtPct: "% de créditos comprados",
      subPct: "% de assinaturas",
      grantsPct: "% de créditos concedidos",
      unknownPct: "% sem origem registrada",
      fundingChart: "Consumo por origem dos créditos",
      fundingNote:
        "Origem dos créditos usados em cada cobrança: cota grátis, bônus de cadastro ou newsletter, pacotes comprados, assinatura, créditos por indicação ou créditos concedidos pela administração. A origem fica registrada na cobrança. Só cobranças antigas podem não ter esse dado.",
      fundAllowance: "Cota grátis",
      fundPurchased: "Comprados",
      fundSubscription: "Assinatura",
      fundBonus: "Bônus concedidos",
      fundEarned: "Ganhos por indicação",
      fundUnknown: "Origem sem registro",
      fundFreeBonus: "Bônus de cadastro ou newsletter",
      fundFreeUnknown: "Grátis, modalidade sem registro",
      fundAdminGrant: "Concessão administrativa",
      change: "vs. período anterior",
      paidPct: "% pago",
      freeCostHint2:
        "Custo cobrado pelo provedor pelo uso da cota grátis, com registro para {{coverage}} do consumo",
      notLoaded:
        "Não foi possível carregar o relatório. Atualize para tentar de novo.",
      freeCost: "Custo do consumo grátis",
      freeCostHint:
        "Custo do provedor pelo uso da cota grátis, quando há registro",
      markup: "Lucro bruto (com custo registrado)",
      markupPct: "Margem dos créditos",
      markupPctHint:
        "Valor de tabela que sobra após o custo do provedor ({{creditValue}}/crédito), sem representar receita recebida",
      kindNote2:
        "Os créditos de pacotes incluem compras, assinaturas e concessões administrativas. O registro de uso não distingue essas origens.",
      costedSpend: "Consumo com custo registrado",
      costChart: "Valor do consumo com custo registrado e custo do provedor",
      marginHint2: "Sobre {{value}} em consumo com custo registrado",
      marginHint:
        "Há custo registrado para {{value}} do valor do consumo. A margem equivale a esse valor menos o custo do provedor",
      guestPct: "% de visitantes",
      freePct: "% grátis",
      noCost: "sem dados de custo",
      notEnoughCost: "poucos dados de custo",
      newSpend: "novo",
      before: "era {{value}}",
    },
    kpi: {
      planValueUsd: "Usado através de assinaturas",
      answers: "Respostas",
      creditsSpent: "Créditos consumidos",
      spendUsd: "Valor do consumo",
      guestShare: "Parcela de visitantes",
      freeShare: "Parcela grátis",
      upstreamCostUsd: "Custo da IA",
      marginUsd: "Margem bruta",
      marginPct: "Margem",
      activeSpenders: "Pessoas que usaram créditos",
    },
    hint: {
      peopleAll: "Contas, administradores e visitantes que usaram a IA",
      planValueUsd:
        "Preço de tabela do que passou pelas suas próprias assinaturas. Não faz parte do custo da IA: uma assinatura não custa nada por pedido.",
      costMadeOf:
        "{{reported}} comunicados pelos fornecedores, {{calculated}} calculados pelas tabelas de preços deles",
      costWithoutPlan:
        "{{value}} a preço de tabela passaram por assinaturas e não estão incluídos",
      answers: "Respostas recebidas no chat",
      spendUsd:
        "Valor de tabela a {{creditValue}} por crédito, sem representar receita recebida",
      guestShare: "Consumo de visitantes sem conta",
      freeShare: "Consumo coberto pela cota grátis mensal",
      upstreamCostUsd: "Conhecido para {{coverage}} do uso",
      marginUsd:
        "Valor menos o custo do provedor nos registros que incluem esse custo",
      marginPct: "Sobre o valor do consumo com custo registrado",
    },
    chart: {
      creditsByDay: "Créditos por dia",
      costByDay: "Custo por dia",
      actor: "Créditos usados: contas, visitantes e contas eliminadas",
      kind: "Consumo da cota grátis e dos créditos de pacotes",
      kindNote:
        "Os créditos de pacotes incluem compras, assinaturas e concessões administrativas.",
      cost: "Valor do consumo e custo do provedor",
      costNote:
        "O custo do provedor só aparece quando foi registrado na cobrança.",
    },
    series: {
      users: "Contas",
      guests: "Visitantes",
      free: "Cota grátis",
      pack: "Créditos de pacotes",
      spendUsd: "Valor do consumo",
      upstreamCostUsd: "Custo da IA",
    },
    breakdown: {
      deletedHint: "O custo inclui contas eliminadas, o número de pessoas não",
      deletedPeopleHint:
        "Abra uma linha para ver quem é. As contas eliminadas partilham uma linha: o uso fica, a pessoa já não existe.",
      model: "Modelo",
      feature: "Recurso",
      provider: "Provedor",
      spender: "Pessoa",
      byModel: "Créditos por modelo",
      byFeature: "Créditos por recurso",
      byProvider: "Créditos por provedor",
      topSpenders: "Quem usou mais créditos",
      topSpendersHint: "Abra uma linha para ver a conta ou o visitante.",
      drillHint: "Abra uma linha para restringir o relatório.",
    },
    column: {
      planValueUsd: "Na assinatura",
      answers: "Respostas",
      topModel: "Usa mais",
      last: "Último uso",
      credits: "Créditos",
      usd: "Valor",
      costUsd: "Custo",
      marginPct: "Margem",
      spenders: "Pessoas",
      guestShare: "Visitantes",
      freeShare: "Grátis",
      transactions: "Cobranças",
    },
    label: {
      noModel: "Ferramentas sem modelo",
      noFeature: "Sem registro",
      noProvider: "Sem registro",
      chat: "Chat",
      guest: "Visitante {{id}}",
    },
    filter: {
      actor: "Quem consumiu",
      creditKind: "Créditos",
      model: "Modelo",
      feature: "Recurso",
      provider: "Provedor",
      notCounted: "não contados",
    },
    empty: "Nenhum consumo de créditos no período.",
    findPerson: "Encontrar uma pessoa",
    moreFilters: "Mais filtros",
    fewerFilters: "Menos filtros",
    includeInternal: "Incluir administradores",
  },
  enums: {
    actor: {
      all: "Todos",
      users: "Contas",
      guests: "Visitantes",
      deleted: "Contas eliminadas",
    },
    creditKind: {
      all: "Todos os créditos",
      free: "Grátis",
      pack: "Todos os pacotes",
      purchased: "Comprados",
      subscription: "Assinatura",
      grants: "Créditos concedidos",
    },
  },
};
