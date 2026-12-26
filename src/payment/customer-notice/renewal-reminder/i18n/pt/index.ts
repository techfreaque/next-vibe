import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payments: "pagamentos",
  },
  run: {
    title: "Lembretes de renovação",
    titleShort: "Lembretes de renovação",
    description:
      "Envia e-mail aos assinantes Whop 3 dias antes da renovação, uma vez por período. O teste lista quem está na vez e não envia nada.",
    taskDescription:
      "De hora em hora: avisar assinantes Whop 3 dias antes da renovação",
    endingPlans: "Planos pagos uma vez",
    endingPlansHint:
      "Enviar também a quem tem um plano que termina em vez de renovar (UPI), com um link para pagar de novo",
    dryRun: "Teste",
    dryRunHint: "Listar quem está na vez sem enviar nada",
    due: "A avisar",
    sent: "Enviados",
    steps: "Assinaturas",
    submit: "Executar lembretes",
    success: "Lembretes verificados",
    nothing: "Nenhuma assinatura renova nos próximos 3 dias",
    nothingHint:
      "Aqui aparecem as assinaturas que renovam sozinhas em até 3 dias.",
    subscription: "Assinatura",
    renewsAt: "Renova em",
    outcomeLabel: "Resultado",
    outcome: {
      due: "A avisar (teste)",
      sent: "Enviado",
      alreadySent: "Já enviado neste período",
      failed: "Falha no envio, nova tentativa na próxima rodada",
      noPayment: "Nenhum pagamento concluído encontrado",
    },
    errors: {
      validation: {
        title: "Requisição inválida",
        description: "Confira os dados e tente de novo",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre como admin",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Só para admins",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nada para lembrar",
      },
      server: {
        title: "Erro no servidor",
        description: "A rodada de lembretes falhou",
      },
      network: {
        title: "Erro de rede",
        description: "Servidor inacessível",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Algo deu errado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve as alterações primeiro",
      },
      conflict: {
        title: "Conflito",
        description: "Outra rodada está em andamento",
      },
    },
  },
};
