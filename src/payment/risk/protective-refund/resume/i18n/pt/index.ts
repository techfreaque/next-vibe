import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Reembolsos de proteção automáticos",
    titleShort: "Reembolsos auto",
    description:
      "Verifica pacotes de créditos comprados com um plano novo 24 h após a compra: com menos de 10% dos créditos do plano e do pacote usados, abre um reembolso de proteção. Também reenvia reembolsos recusados por saldo insuficiente e conclui os que foram interrompidos. Os créditos ficam até a confirmação; o cliente recebe o aviso quando tudo for reembolsado.",
    tag: "Pagamentos",
    submit: "Executar agora",
    fields: {
      limit: {
        label: "Máx. de casos",
        description: "Limite de casos por execução",
      },
    },
    response: {
      packsChecked: "Pacotes verificados",
      packsRefunded: "Pacotes reembolsados",
      packsDropped: "Pacotes descartados",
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
    name: "Reembolsos de proteção automáticos",
    description:
      "A cada 30 minutos: decide sobre pacotes com plano sem uso 24 h após a compra e reenvia reembolsos interrompidos ou recusados por saldo insuficiente",
  },
};
