import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Repetir reembolsos à espera de saldo",
    titleShort: "Repetir reembolsos",
    description:
      "Reenvia os reembolsos de proteção que o provedor recusou por saldo insuficiente do comerciante. Os créditos ficam até o reembolso ser confirmado; o cliente recebe o aviso quando tudo for reembolsado.",
    tag: "Pagamentos",
    submit: "Executar agora",
    fields: {
      limit: {
        label: "Máx. de casos",
        description: "Limite de casos por execução",
      },
    },
    response: {
      waitingCount: "Casos à espera",
      completedCount: "Reembolsados por inteiro",
      stillWaitingCount: "Ainda à espera",
      noticesSent: "Avisos enviados",
    },
    errors: {
      unauthorized: { title: "Sem sessão", description: "Entre como admin" },
      forbidden: {
        title: "Não permitido",
        description: "Só admins podem repetir reembolsos",
      },
      server: {
        title: "Erro do servidor",
        description: "Não foi possível repetir os reembolsos",
      },
      unknown: { title: "Erro desconhecido", description: "Algo deu errado" },
      validation: { title: "Dados inválidos", description: "Confira o limite" },
    },
    success: {
      title: "Execução concluída",
      description: "Os reembolsos à espera foram reenviados ao provedor",
    },
  },
  task: {
    name: "Repetir reembolsos à espera de saldo",
    description:
      "A cada 30 minutos: reenvia reembolsos recusados por saldo insuficiente",
  },
};
