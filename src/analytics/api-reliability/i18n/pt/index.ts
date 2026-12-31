import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/pt";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  providerOpsMail: {
    outage: "{{model}} está a falhar através de {{provider}}",
    outageEvidence:
      "Foram registados {{count}} pedidos falhados em {{hours}} horas, sem qualquer conclusão confirmada nesta rota.",
    outageConcurrency:
      "HTTP 429 do serviço a montante. O limite de pedidos simultâneos foi atingido.",
    outageContext:
      "HTTP 400. O pedido excedeu a janela de contexto do fornecedor.",
    outageWorker:
      "HTTP 546. O fornecedor atingiu o limite de processos de trabalho.",
    outageStream:
      "A resposta do fornecedor terminou com um erro de transmissão.",
    outageHttp: "O fornecedor devolveu HTTP {{status}}.",
    action: "O que fazer",
    dailySpend: "Gasto de hoje",
    dailyCap: "Limite diário",
    remaining: "Disponível",
    impact: "Impacto",
    zone: "Fuso horário",
    creditAmount: "{{amount}} créditos",
    capHit: "A chave de {{provider}} atingiu o limite diário",
    lowBalance: "O saldo de {{provider}} não cobriu um pedido",
    reached:
      "A chave de {{provider}} já usou {{percent}} do limite diário de {{cap}}",
    statusCap:
      "Às {{date}}, um pedido atingiu o limite de despesa do prestador (429, api_key_usd_limit).",
    statusPayment:
      "Às {{date}}, o prestador recusou a reserva de créditos para um pedido (402, insufficient_balance).",
    spent: "Despesa registada hoje em {{provider}}: {{amount}}.",
    recorded: "Quota Gab utilizada hoje segundo o registo: {{credits}}.",
    gab: "Gab /v1/credits no momento do aviso: {{total}} no total ({{plan}} mensais + {{purchased}} comprados).",
    gabUnknown: "Gab /v1/credits indisponível no momento do aviso.",
    reported:
      "Saldo comunicado por {{provider}}: {{available}} disponíveis{{required}}.",
    required: " (o pedido exigia até {{amount}})",
    unavailable: "indisponível",
    consequence:
      "Ao atingir o limite, o prestador devolve 429 até às 00:00 UTC. Os pedidos /v1 devolvem 503 model_overloaded e os pedidos de conversa com os modelos afetados falham.",
    unexpected:
      "Não há limite diário definido para esta chave em PROVIDER_DAILY_CAPS. Retire o limite no painel do prestador.",
    raiseCap:
      "Aumente o limite no painel do prestador e depois atualize PROVIDER_DAILY_CAPS (atualmente {{cap}} por dia) em {{file}}.",
    compare:
      "Compare a reserva do pedido com o saldo. Confirme se os créditos estão disponíveis e se há reservas em curso.",
    retry:
      "Os novos pedidos evitam {{provider}} por breves instantes e voltam a testá-lo. Os modelos com outro percurso passam a usá-lo. Os restantes pedidos afetados falham sem custos.",
    topup:
      "Aumente o limiar e o montante do carregamento automático acima da maior reserva ou carregue a conta agora.",
    checked: "Verificado às {{date}}.",
    usage:
      "Despesa registada hoje em {{provider}}: {{spent}} de {{cap}} ({{percent}}).",
    ledger:
      "O registo usa o custo do prestador, ou o preço de catálogo sem acréscimo quando esse custo não está disponível. O contador do prestador pode estar adiantado.",
  },
  category: "API",
  tags: {
    api: "API",
    reliability: "Confiabilidade",
  },

  get: {
    title: "Confiabilidade da API",
    titleShort: "Confiabilidade da API",
    description:
      "Taxa de sucesso, latência e tipos de falha das requisições /v1, por modelo e por chave de API.",
    hours: "Período (horas)",
    since: "Desde",
    empty: "Nenhuma requisição /v1 neste período.",
    successRateHint:
      "A taxa de sucesso não conta erros do cliente (requisição inválida, chave ausente, sem créditos).",
    totals: {
      requests: "Requisições",
      ok: "Bem-sucedidas",
      successRate: "Taxa de sucesso",
      p50Ms: "p50 total",
      p95Ms: "p95 total",
      ttftP50Ms: "p50 primeiro token",
      ttftP95Ms: "p95 primeiro token",
      latency: "p50 / p95 total",
      firstToken: "p50 / p95 primeiro token",
      credits: "Créditos cobrados",
    },
    sections: {
      models: "Por modelo",
      keys: "Por chave de API",
      errors: "Falhas por tipo",
    },
    columns: {
      model: "Modelo",
      provider: "Provedor",
      key: "Chave de API",
      user: "Conta",
      requests: "Requisições",
      successRate: "Sucesso",
      p50Ms: "p50",
      p95Ms: "p95",
      ttftP50Ms: "p50 primeiro token",
      ttftP95Ms: "p95 primeiro token",
      retries: "Novas tentativas",
      topErrorClass: "Falha mais comum",
      status: "Status",
      errorClass: "Tipo",
      errorCode: "Código",
      count: "Quantidade",
      credits: "Créditos",
    },
    success: {
      title: "Relatório carregado",
      description: "Resultados de /v1 no período escolhido.",
    },
  },

  cleanup: {
    title: "Apagar resultados antigos de /v1",
    titleShort: "Limpeza de resultados",
    description:
      "Apaga as linhas de resultados de requisições /v1 mais antigas que o período de retenção.",
    taskName: "Limpeza de resultados /v1",
    taskDescription:
      "Diariamente: apaga as linhas de resultados /v1 que passaram do período de retenção.",
    deleted: "Linhas apagadas",
    retentionDays: "Retenção (dias)",
    success: {
      title: "Limpeza concluída",
      description: "As linhas de resultados antigas foram apagadas.",
    },
  },

  capAlert: {
    title: "Alerta de limite diário do provedor",
    titleShort: "Alerta de limite",
    description:
      "Avisa o time de ops por e-mail quando uma chave de provedor chega a 80% ou 100% do limite de gasto diário. Um e-mail por provedor, faixa e dia UTC.",
    taskName: "Alerta de limite diário do provedor",
    taskDescription:
      "A cada 15 minutos: compara o gasto de hoje no ledger de cada provedor com o limite diário da chave dele.",
    alertsSent: "Alertas enviados",
    providersChecked: "Provedores verificados",
    success: {
      title: "Limites verificados",
      description:
        "O gasto dos provedores foi comparado com os limites diários.",
    },
  },

  errors: {
    validation: {
      title: "Dados inválidos",
      description: "Confira os valores e tente de novo.",
    },
    network: {
      title: "Erro de rede",
      description: "A requisição não chegou ao servidor.",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Entre como admin para continuar.",
    },
    forbidden: {
      title: "Sem acesso",
      description: "Só para admins.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Nada encontrado.",
    },
    server: {
      title: "Erro no servidor",
      description:
        "Não foi possível carregar nem alterar os dados de resultados.",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Aconteceu algo inesperado.",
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
    title: "Confiabilidade da API",
    description:
      "Quantas requisições chegaram à API, quantas deram certo e quanto tempo levaram.",
    requests: "Requisições à API",
    successRate: "Requisições à API bem-sucedidas",
    slowRequests: "95% das requisições à API terminam em",
    firstToken: "95% das respostas da API começam em",
    overTime: "Requisições à API ao longo do tempo",
    byModel: "Requisições à API por modelo",
    succeeded: "Bem-sucedidas",
    failed: "Com falha",
    callerError: "Erro de quem chamou",
  },
};
