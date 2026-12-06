import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Reabrir período",
  titleShort: "Reabrir período",
  description:
    "Remova o bloqueio interno do período para voltar a fazer lançamentos. Antes, verifique a situação legal do encerramento do exercício.",
  tag: "Período contábil",
  periodId: {
    label: "Período contábil",
    description: "Escolha um período contábil fechado.",
    placeholder: "Escolher período",
  },
  closedAt: "Data e hora do bloqueio",
  reason: {
    label: "Motivo da reabertura",
    description: "Explique por que você precisa reabrir o período.",
  },
  confirm: {
    label:
      "Verifiquei que o bloqueio é interno e que todos os exercícios afetados ainda podem ser alterados.",
    description:
      "Confira os comprovantes de aprovação e entrega antes de confirmar.",
  },
  success: {
    title: "Período reaberto",
    description:
      "Você já pode fazer lançamentos. O motivo ficou registrado no histórico do período.",
  },
  widget: {
    back: "Voltar",
    loading: "Verificando o período…",
  },
  history: {
    title: "Reaberturas recentes",
    event: "{{reopenedAt}} UTC · Usuário {{actor}}",
  },
  errors: {
    unauthorized: {
      title: "Entre na sua conta",
      description: "Entre na sua conta para reabrir o período.",
    },
    validation: {
      title: "Confirmação incompleta",
      description:
        "Informe o motivo e confirme que o período pode ser reaberto.",
    },
    forbidden: {
      title: "Acesso negado",
      description:
        "Só o administrador ou proprietário da empresa pode reabrir o período.",
    },
    server: {
      title: "Não foi possível reabrir o período",
      description: "Tente novamente ou entre em contato com o suporte.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Volte a tentar reabrir o período.",
    },
    conflict: {
      title: "Reabertura indisponível",
      description:
        "O bloqueio mudou, há registro de encerramento legal ou o bloqueio interno não pôde ser confirmado. Atualize a página do período.",
    },
    network: {
      title: "Conexão interrompida",
      description: "Verifique a conexão e tente novamente.",
    },
    notFound: {
      title: "Período indisponível",
      description: "Não foi possível carregar o período contábil.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "O motivo ainda não foi salvo.",
    },
  },
};
