import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Expirar pagamentos pendentes",
    titleShort: "Expirar pendências",
    description:
      "Marque como expiradas as tentativas de pagamento que passaram do prazo. Assim, listas e funis de pagamento refletem a situação real.",
    tag: "Pagamentos",
    container: {
      title: "Expirar pagamentos pendentes",
      description: "Tentativas que passam do prazo ainda estão sem pagamento",
    },
    fields: {
      olderThanHours: {
        label: "Prazo (horas)",
        description:
          "Tentativas pendentes expiram quando o tempo desde a abertura ultrapassa esse prazo",
      },
      dryRun: {
        label: "Simulação",
        description: "Conta as tentativas sem alterar os dados",
      },
    },
    response: {
      expiredCount: "Tentativas de pagamento expiradas",
      dryRun: "Simulação",
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre como administrador para executar esta operação",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Só administradores podem expirar pagamentos",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível expirar os pagamentos pendentes",
      },
      unknown: { title: "Erro desconhecido", description: "Algo deu errado" },
      validation: {
        title: "Dados inválidos",
        description: "Confira o número de horas",
      },
    },
    success: {
      title: "Pagamentos pendentes expirados",
      description:
        "Tentativas de pagamento fora do prazo marcadas como expiradas",
    },
  },
  task: {
    name: "Expirar pagamentos pendentes",
    description:
      "A cada hora, expira as tentativas de pagamento que continuam pendentes após 24 horas",
  },
};
