import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Faturamento",
  tags: {
    payment: "pagamento",
    invoice: "Fatura",
    ar: "Contas a receber",
  },
  post: {
    title: "Preparar lembrete de pagamento",
    titleShort: "Preparar lembrete",
    description:
      "Crie um rascunho de lembrete com o saldo vencido atual e uma observação opcional.",
    form: {
      title: "Preparar lembrete",
      description:
        "Confira o valor em aberto antes de compartilhar o rascunho.",
    },
    response: {
      success: "Rascunho do lembrete pronto",
      message: "Mensagem de status",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "É preciso entrar na conta",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros inválidos",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso negado",
      },
      notFound: {
        title: "Não encontrado",
        description: "Fatura não encontrada",
      },
      conflict: {
        title: "Fatura em dia",
        description:
          "Para criar o rascunho, a fatura precisa estar em aberto, ter saldo a pagar e já ter vencido.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações que ainda não foram salvas",
      },
    },
    success: {
      title: "Rascunho do lembrete pronto",
      description:
        "O lembrete está salvo no histórico da fatura. Você já pode compartilhá-lo com o cliente.",
    },
  },
  invoiceId: {
    label: "ID da fatura",
    description: "ID da fatura vencida",
    placeholder: "Informe o ID da fatura",
  },
  message: {
    label: "Mensagem personalizada",
    description: "Mensagem opcional para incluir no lembrete",
    placeholder: "Adicione uma mensagem pessoal ao lembrete…",
  },
  widget: {
    preview: "Prévia da mensagem",
    copy: "Copiar lembrete",
    copied: "Lembrete copiado",
    copyFailed: "Não foi possível copiar. Tente de novo",
    download: "Baixar lembrete",
    subject: "Lembrete de pagamento da fatura {{number}}",
    body: "Olá,\n\nAinda faltam {{amount}} para quitar sua fatura. O prazo era {{date}}. Pode nos dizer quando consegue pagar? Se já pagou, agradecemos!",
    back: "Voltar",
    submit: "Salvar rascunho",
    reminderSent:
      "O rascunho está salvo na fatura. Você pode copiá-lo ou baixá-lo. Nenhuma mensagem foi enviada.",
    viewInvoice: "Ver fatura",
    automationTitle: "Status dos lembretes automáticos",
    policyEnabled: "Lembretes automáticos ativados",
    policyDisabled: "Lembretes automáticos desativados",
    customerExcluded: "Cliente excluído dos lembretes automáticos",
    holdActive: "Retenção ativa: {{reason}}",
    lastDelivery: "Último envio automático: {{stage}} ({{status}})",
    openPolicy: "Política de lembretes",
  },
};
