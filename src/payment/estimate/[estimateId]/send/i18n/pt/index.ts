import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Orçamentos",
  tags: { payment: "pagamento", estimate: "Orçamento" },
  post: {
    title: "Marcar orçamento como enviado",
    titleShort: "Marcar orçamento como enviado",
    description: "Registre o envio do orçamento ao cliente",
    form: {
      title: "Marcar orçamento como enviado",
      description: "Registre o envio do orçamento ao cliente",
    },
    response: { success: "Sucesso", message: "Mensagem de status" },
    errors: {
      unauthorized: {
        title: "Login necessário",
        description: "Entre para continuar",
      },
      validation: {
        title: "Dados inválidos",
        description: "Parâmetros inválidos",
      },
      server: {
        title: "Erro no servidor",
        description: "Erro interno do servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      forbidden: { title: "Acesso negado", description: "Acesso negado" },
      notFound: {
        title: "Não encontrado",
        description: "Orçamento não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "O status atual do orçamento impede esta ação",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas",
      },
    },
    success: {
      title: "Sucesso",
      description: "O envio do orçamento ao cliente foi registrado",
    },
  },
  estimateId: {
    label: "ID do orçamento",
    description: "Orçamento que você quer marcar como enviado",
  },
  widget: {
    back: "Voltar",
    submit: "Marcar como enviado",
    sent: "Orçamento marcado como enviado ao cliente.",
    sendNote: "Confirme que você enviou este orçamento ao cliente.",
  },
  share: {
    viewUrl: "Link do cliente",
    emailedTo: "Enviado para",
    emailed:
      "Orçamento enviado para {{email}} com um link para aceitar ou recusar online.",
    noEmail:
      "Nenhum e-mail do cliente cadastrado. Copie o link e envie você mesmo ao cliente.",
    copyLink: "Copiar link do cliente",
    linkCopied: "Link copiado",
  },
  email: {
    subject: "Orçamento {{number}} de {{company}}",
    text: "{{company}} enviou o orçamento {{number}} para você.\n\nLeia e aceite ou recuse online:\n{{url}}",
  },
};
