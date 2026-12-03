import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Interromper todas as campanhas",
  description: "Interrompa todas as campanhas de e-mail ativas",
  post: {
    title: "Interromper todas as campanhas",
    titleShort: "Interromper campanhas",
    description:
      "Interrompa agora todas as campanhas de e-mail ativas e cancele os envios pendentes",
    fields: {
      confirm: {
        label: "Confirmar interrupção",
        description:
          "Marque para confirmar a interrupção de todas as campanhas",
      },
      reason: {
        label: "Motivo",
        description: "Motivo da interrupção (opcional)",
      },
    },
    response: {
      halted: "Campanhas interrompidas",
      emailsCancelled: "E-mails cancelados",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Requer acesso de administrador",
      },
      forbidden: { title: "Acesso negado", description: "Sem permissão" },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível interromper as campanhas",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      validation: {
        title: "Erro de validação",
        description: "Marque a caixa de confirmação",
      },
      notFound: { title: "Não encontrado", description: "Não encontrado" },
      conflict: { title: "Conflito", description: "Conflito" },
      network: { title: "Erro de rede", description: "Erro de rede" },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Alterações não salvas",
      },
    },
    success: {
      title: "Campanhas interrompidas",
      description: "Todas as campanhas foram interrompidas",
    },
  },
  widget: {
    title: "Interrupção de emergência",
    description:
      "Interrompa agora todas as campanhas de e-mail ativas. Use em caso de erro ou urgência.",
    haltButton: "Interromper todas as campanhas",
    halting: "Interrompendo...",
    confirmTitle: "Interromper todas as campanhas?",
    confirmDescription:
      "Isso interrompe imediatamente todas as campanhas de e-mail ativas e cancela os envios pendentes. A ação é irreversível.",
    confirmButton: "Sim, interromper todas",
    cancelButton: "Cancelar",
    done: "Interrompido",
  },
};
