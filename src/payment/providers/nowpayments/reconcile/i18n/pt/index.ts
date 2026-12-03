import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Conciliar NOWPayments",
    titleShort: "Conciliar cripto",
    description:
      "Relê checkouts de cripto pendentes na NOWPayments e conclui os pagos pelo mesmo fluxo de uma IPN assinada.",
    tag: "Pagamentos",
    container: {
      title: "Conciliar NOWPayments",
      description:
        "Checkouts com ID de pagamento salvo são conferidos na NOWPayments",
    },
    fields: {
      lookbackDays: {
        label: "Janela de busca (dias)",
        description: "Somente checkouts abertos dentro desse número de dias",
      },
      limit: {
        label: "Máximo de checkouts",
        description: "Limite máximo de pagamentos buscados por execução",
      },
      dryRun: {
        label: "Simulação",
        description: "Apenas conta, sem alterar nada",
      },
    },
    response: {
      checkedCount: "Checkouts verificados",
      updatedCount: "Checkouts atualizados",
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
        description: "Somente administradores podem conciliar pagamentos",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível conciliar os pagamentos da NOWPayments",
      },
      unknown: { title: "Erro desconhecido", description: "Algo deu errado" },
      validation: {
        title: "Entrada inválida",
        description: "Confira os valores de dias e limite",
      },
    },
    success: {
      title: "Pagamentos conciliados",
      description:
        "Checkouts de cripto pendentes foram conferidos na NOWPayments",
    },
  },
  task: {
    name: "Conciliar NOWPayments",
    description:
      "A cada hora: checkouts de cripto pendentes com ID de pagamento salvo são relidos da NOWPayments",
  },
};
