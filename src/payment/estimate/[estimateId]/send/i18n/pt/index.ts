import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Orçamentos",
  tags: { payment: "pagamento", estimate: "Orçamento" },
  post: {
    title: "Enviar proposta ou registar envio",
    titleShort: "Enviar orçamento",
    description:
      "Envie o orçamento ao cliente por e-mail ou registre que você já o enviou.",
    form: {
      title: "Enviar orçamento",
      description:
        "Envie o orçamento ao cliente por e-mail ou registre que você já o enviou.",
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
      title: "Orçamento enviado",
      description: "Orçamento enviado",
    },
  },
  estimateId: {
    label: "ID do orçamento",
    description: "Orçamento que você quer marcar como enviado",
  },
  widget: {
    markOnly: "Marcar como enviado, sem e-mail",
    back: "Voltar",
    submit: "Enviar por e-mail",
    sent: "Orçamento enviado",
    sendNote:
      "O cliente recebe um link para ler o orçamento e aceitá-lo ou recusá-lo online. Depois disso ele não pode mais ser alterado.",
  },
  share: {
    emailFailed:
      "O orçamento está marcado como enviado, mas o e-mail não saiu. Copie o link e envie você mesmo.",
    emailTo: "Enviar para",
    viewUrl: "Link do cliente",
    emailedTo: "Enviado para",
    emailed:
      "Orçamento enviado para {{email}} com um link para aceitar ou recusar online.",
    noEmail:
      "Nenhum e-mail foi enviado. Copie o link se o cliente for responder online.",
    copyLink: "Copiar link do cliente",
    linkCopied: "Link copiado",
  },
  email: {
    subject: "Orçamento {{number}} de {{company}}",
    text: "{{company}} enviou o orçamento {{number}} para você.\n\nLeia e aceite ou recuse online:\n{{url}}",
  },
};
