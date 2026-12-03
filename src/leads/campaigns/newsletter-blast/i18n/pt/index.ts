import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Newsletter",
  post: {
    title: "Disparo de newsletter",
    titleShort: "Disparo",
    description:
      "Envie uma edição avulsa apenas para quem confirmou a inscrição. A simulação mostra a contagem por localidade. O envio imediato dispara só esta edição.",
    container: {
      title: "Disparo de newsletter",
      description:
        "Só para inscrições confirmadas. Conte os destinatários, coloque na fila e envie.",
    },
    fields: {
      dryRun: {
        label: "Simulação",
        description:
          "Conte os destinatários com consentimento por localidade. A simulação não salva dados nem envia e-mails.",
      },
      send: {
        label: "Enviar agora",
        description:
          "Envie esta newsletter agora para quem deu consentimento. As outras campanhas pendentes seguem na fila.",
      },
    },
    response: {
      audience: "Destinatários com consentimento",
      byLocale: "Destinatários por localidade",
      scheduled: "Incluídos na fila",
      alreadyPending: "Já estavam na fila",
      cancelled: "Cancelados por falta de consentimento",
      alreadySent: "Ignorados por já terem recebido",
      duplicates: "Registros duplicados cancelados",
      errors: "Erros",
      sent: "Enviados",
      sendSkipped: "Pulados no disparo por já terem recebido",
      sendFailed: "Falhas no envio",
    },
    success: {
      title: "Newsletter na fila de envio",
      description:
        "Os destinatários com consentimento estão na fila. Se você ativou Enviar agora, eles recebem a newsletter nesta execução.",
    },
  },
  errors: {
    unauthorized: {
      title: "Entre na sua conta",
      description: "Entre na sua conta para disparar a newsletter.",
    },
    forbidden: {
      title: "Ação não permitida",
      description: "Só administradores podem disparar a newsletter.",
    },
    server: {
      title: "Algo deu errado",
      description: "Não foi possível disparar a newsletter. Tente de novo.",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado.",
    },
    validation: {
      title: "Dados inválidos",
      description: "Confira a solicitação e tente de novo.",
    },
    notFound: {
      title: "Não encontrado",
      description: "O recurso solicitado não foi encontrado.",
    },
    conflict: {
      title: "Conflito",
      description: "A ação entra em conflito com o estado atual.",
    },
    network: {
      title: "Erro de rede",
      description: "Ocorreu um erro de rede. Tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações que ainda não salvou.",
    },
  },
};
