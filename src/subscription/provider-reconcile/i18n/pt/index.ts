import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Conciliar assinaturas",
    titleShort: "Conciliar planos",
    description:
      "Relê do provedor as assinaturas do Stripe e do Whop que seguiram ativas após a data de término e aplica o resultado pelo fluxo de webhook.",
    tag: "Pagamentos",
    container: {
      title: "Conciliar assinaturas",
      description:
        "Planos após a data de cancelamento ou fim do período são conferidos no provedor",
    },
    fields: {
      graceHours: {
        label: "Tolerância (horas)",
        description: "Somente planos vencidos há pelo menos este tempo",
      },
      limit: {
        label: "Máximo de planos",
        description: "Limite máximo de planos verificados por execução",
      },
      dryRun: {
        label: "Simulação",
        description: "Consulta e conta, sem alterar nada",
      },
    },
    response: {
      checkedCount: "Planos verificados",
      endedCount: "Planos encerrados",
      updatedCount: "Planos atualizados",
      failedCount: "Consultas com falha",
      dryRun: "Simulação",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Entre como administrador para executar isso",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Somente administradores podem conciliar assinaturas",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível conciliar as assinaturas",
      },
      unknown: { title: "Erro desconhecido", description: "Algo deu errado" },
      validation: {
        title: "Entrada inválida",
        description: "Confira os valores de horas e limite",
      },
    },
    success: {
      title: "Assinaturas conciliadas",
      description: "Planos vencidos foram conferidos no Stripe e no Whop",
    },
  },
  task: {
    name: "Conciliar assinaturas",
    description:
      "Diariamente: planos do Stripe e do Whop ainda ativos após a data de término são relidos do provedor",
  },
};
