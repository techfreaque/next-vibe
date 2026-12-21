import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Repetir lançamentos de pagamentos",
    titleShort: "Repetir lançamentos",
    description:
      "Lança de novo pagamentos cujo webhook chegou antes de o fornecedor os mostrar no seu registo. Whop, Stripe e NOWPayments, com pausas cada vez maiores entre tentativas.",
    tag: "Pagamentos",
    submit: "Executar agora",
    yes: "Sim",
    no: "Não",
    fields: {
      whopPaymentId: {
        label: "ID do pagamento Whop",
        description: "Voltar a contabilizar uma venda Whop já verificada",
      },
      limit: {
        label: "Máximo de pagamentos",
        description: "Limite de pagamentos por execução",
      },
      dryRun: {
        label: "Simulação",
        description: "Só contar o que está pendente, sem lançar nada",
      },
    },
    response: {
      dueCount: "Pendentes agora",
      postedCount: "Lançados",
      pendingCount: "Ainda à espera",
      abandonedCount: "Desistido, lançar à mão",
      dryRun: "Simulação",
    },
    errors: {
      saleNotFound: {
        title: "ID do pagamento Whop",
        description:
          "Não foi encontrada nenhuma venda Whop verificada com este ID",
      },
      unauthorized: {
        title: "Sem sessão",
        description: "Entre como admin para executar",
      },
      forbidden: {
        title: "Não permitido",
        description: "Só admins podem repetir lançamentos de pagamentos",
      },
      server: {
        title: "Erro do servidor",
        description: "Não foi possível repetir os lançamentos de pagamentos",
      },
      unknown: { title: "Erro desconhecido", description: "Algo correu mal" },
      validation: {
        title: "Dados inválidos",
        description: "Verifique o limite",
      },
    },
    success: {
      title: "Repetição concluída",
      description:
        "Os pagamentos pendentes foram verificados junto do fornecedor",
    },
  },
  task: {
    name: "Repetir lançamentos de pagamentos",
    description:
      "A cada 10 minutos: lança pagamentos cujo webhook chegou antes do registo do fornecedor",
  },
};
