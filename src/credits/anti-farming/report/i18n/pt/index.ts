import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/pt";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  tags: { antiFarming: "antifarming", admin: "admin" },
  get: {
    title: "Relatório de abuso de créditos grátis",
    titleShort: "Relatório antifarming",
    description:
      "Quem está coletando créditos grátis em massa. Principais sub-redes por tentativas bloqueadas e por cotas gratuitas resgatadas, principais domínios de e-mail entre cadastros duplicados ou descartáveis e os limites ativos.",
    fields: {
      days: {
        label: "Janela (dias)",
        description:
          "Quantidade de dias analisados para tentativas bloqueadas, cotas de visitantes e domínios de e-mail. Cotas de contas sempre usam o mês UTC atual.",
      },
    },
    response: {
      window: "Janela",
      thresholds: "Limites ativos",
      totals: "Tentativas bloqueadas",
      subnetsByBlocked: "Sub-redes com mais bloqueios",
      subnetsByClaims: "Sub-redes com mais cotas grátis resgatadas",
      emailDomains: "Principais domínios de e-mail",
    },
    success: {
      title: "Relatório pronto",
      description: "Relatório antifarming gerado",
    },
    errors: {
      unauthorized: {
        title: "Login necessário",
        description: "Entre na sua conta primeiro",
      },
      forbidden: { title: "Acesso negado", description: "Apenas para admins" },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível gerar o relatório antifarming",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Algo deu errado",
      },
      validation: {
        title: "Solicitação inválida",
        description: "A janela de dias deve ficar entre 1 e 365",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhum dado encontrado",
      },
      conflict: { title: "Conflito", description: "Conflito na solicitação" },
      network: {
        title: "Erro de conexão",
        description: "A solicitação não chegou ao servidor",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve suas alterações antes de continuar",
      },
    },
  },
  widget: {
    shadowHits:
      "Modo shadow: {{crawler}} requisições de crawler, {{cluster}} cobranças de cluster, {{model}} cobranças de modelo.",
    refresh: "Atualizar",
    loading: "Carregando relatório antifarming...",
    windowLine:
      "Últimos {{days}} dias (desde {{from}}). Cotas de contas: {{month}} (UTC).",
    kpi: {
      total: "Total bloqueado",
      subnetAccountLimit: "Limite de contas atingido",
      subnetGuestLimit: "Limite de visitantes atingido",
      duplicateEmail: "E-mail duplicado",
      disposableEmail: "E-mail descartável",
      subnetSignupLimit: "Limite de cadastros atingido",
    },
    col: {
      value: "Valor",
      subnet: "Sub-rede",
      blocked: "Bloqueios",
      accountGranted: "Conta ok",
      accountBlocked: "Conta bloq.",
      guestGranted: "Visit. ok",
      guestBlocked: "Visit. bloq.",
      lastSeen: "Visto por último",
      domain: "Domínio",
      duplicate: "Duplicado",
      disposable: "Descartável",
      total: "Total",
    },
    colHint:
      "Conta = cotas de contas neste mês, Visit. = cotas de visitantes na janela. ok = recebeu créditos grátis, bloq. = cota da sub-rede esgotada.",
    empty: {
      subnets: "Nenhuma atividade de sub-rede nesta janela.",
      domains: "Nenhum cadastro duplicado ou descartável nesta janela.",
    },
    limits: {
      accountPerSubnet: "Cotas de contas por sub-rede por mês",
      guestPerSubnet: "Cotas de visitantes por sub-rede por dia",
      guestIpWindow: "Visitantes no mesmo IP compartilham cota por (horas)",
      signupLookback:
        "Gasto de visitante transferido para o cadastro nos últimos (horas)",
      subnetPrefix: "Tamanho da sub-rede",
      signupsPerSubnet: "Novas contas por sub-rede a cada 24 h",
    },
  },
  figures: {
    title: "Abuso de créditos grátis",
    description: "Tentativas bloqueadas de obter créditos grátis várias vezes.",
    blocked: "Tentativas de abuso bloqueadas",
    overTime: "Tentativas de abuso bloqueadas por motivo",
    other: "Outros motivos",
  },
};
