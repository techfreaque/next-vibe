import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Assinaturas",
  tags: {
    subscription: "assinatura",
    admin: "admin",
  },
  post: {
    title: "Planos anuais: créditos mensais",
    titleShort: "Créditos anuais",
    description:
      "Concede a cada plano anual os créditos deste mês. Roda diariamente; cada mês é concedido uma vez e expira ao fim do mês.",
    response: {
      scanned: "Planos anuais verificados",
      granted: "Meses concedidos agora",
      credits: "Créditos concedidos",
    },
    widget: {
      hint: "Roda diariamente de forma automática. É seguro executar manualmente: um mês nunca é concedido duas vezes.",
      submit: "Conceder este mês",
      summary:
        "{{scanned}} planos anuais verificados, {{granted}} meses concedidos, {{credits}} créditos",
    },
  },
  task: {
    description: "Concede os créditos mensais aos planos anuais",
    periodStartDescription:
      "Ativa planos migrados na data certa: concede os créditos quando o período transferido começa",
  },
  backfill: {
    title: "Planos anuais: repor meses pendentes",
    titleShort: "Reposição anual",
    description:
      "Meses do período anual atual que passaram sem receber créditos mensais. A simulação lista esses casos; desative-a para concedê-los uma única vez em um pacote válido até o fim do período.",
    fields: {
      dryRun: {
        label: "Simulação",
        description: "Lista o que seria concedido sem gravar alterações",
      },
    },
    response: {
      dryRun: "Simulação",
      subscriptions: "Assinaturas",
      months: "Meses pendentes",
      credits: "Créditos",
      rows: "Assinaturas",
      subscriptionId: "Assinatura",
      userEmail: "Usuário",
      plan: "Plano",
      periodStart: "Início do período",
      periodEnd: "Fim do período",
      currentMonth: "Mês atual",
      missedMonths: "Meses pendentes",
      status: "Status",
    },
    widget: {
      hint: "Confira a simulação primeiro. A reposição roda uma vez por assinatura e período; repetir não adiciona nada.",
      submit: "Executar reposição",
      preview:
        "Simulação: seriam concedidos {{credits}} créditos para {{subscriptions}} assinaturas ({{months}} meses pendentes).",
      done: "Concedidos: {{subscriptions}} assinaturas, {{months}} meses, {{credits}} créditos.",
    },
  },
  errors: {
    validation: {
      title: "Entrada inválida",
      description: "Confira os dados da solicitação",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Entre como administrador",
    },
    forbidden: {
      title: "Apenas para admins",
      description: "Apenas administradores podem conceder créditos de planos",
    },
    notFound: {
      title: "Não encontrado",
      description: "Recurso não encontrado",
    },
    conflict: {
      title: "Conflito",
      description: "Os dados mudaram nesse meio tempo; execute novamente",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível conceder os créditos anuais",
      detail: "Falha nos créditos anuais: {{error}}",
    },
    network: {
      title: "Erro de conexão",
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
  },
  success: {
    title: "Concluído",
    description: "Créditos anuais processados",
  },
};
