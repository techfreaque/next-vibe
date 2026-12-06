import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Encerrar período",
    titleShort: "Encerrar período",
    description:
      "Encerre um período contábil depois de efetivar ou excluir todos os rascunhos de lançamentos.",
    periodId: {
      label: "Período contábil",
      description: "Escolha qual período em aberto você quer encerrar",
      placeholder: "Escolha um período",
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "É preciso entrar na conta",
      },
      validation: {
        title: "Erro de validação",
        description: "Escolha um período contábil válido",
      },
      forbidden: {
        title: "Acesso negado",
        description:
          "Apenas usuários com a função de contador podem encerrar períodos",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível encerrar o período",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      conflict: {
        title: "Há rascunhos pendentes",
        description: "Efetive todos os lançamentos antes de encerrar o período",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível acessar o servidor",
      },
      notFound: {
        title: "Não encontrado",
        description: "Período não encontrado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações pendentes",
      },
    },
    success: {
      title: "Período encerrado",
      description: "O período contábil foi encerrado",
    },
    widget: {
      closeNamed: "Encerrar {{name}}",
      draftCount: "Rascunhos de lançamentos",
      reviewDrafts: "Revisar rascunhos",
      checkingPeriod: "Consultando os dados do período…",
      checkingDrafts: "Verificando os rascunhos de lançamentos…",
      previewFailed: "Não foi possível carregar os dados do período",
      draftCheckFailed:
        "Não foi possível verificar os rascunhos de lançamentos",
      alreadyClosedTitle: "Período já encerrado",
      alreadyClosedMessage:
        "Este período contábil já foi encerrado. Tudo pronto.",
      notOpenTitle: "Não é possível encerrar o período",
      notOpenMessage:
        "Só é possível encerrar períodos contábeis em aberto. Períodos bloqueados não podem ser encerrados novamente.",
      draftsBlocking:
        "Ainda há {{count}} rascunhos de lançamentos neste período. Efetive ou exclua os rascunhos antes de encerrar.",
      unbalancedWarning:
        "Os débitos e créditos lançados neste período não fecham. Confira o balancete e revise os lançamentos antes de encerrar.",
      closedLabel: "Encerrado",
      failedLabel: "Falha",
      confirmTitle: "Encerrar período contábil?",
      confirmDescription:
        "Depois do fechamento, você só poderá fazer novos lançamentos se um administrador autorizado reabrir o período.",
      confirmButton: "Sim, encerrar período",
      cancelButton: "Cancelar",
    },
  },
  title: "Encerrar período",
  description: "Encerre um período contábil",
  category: "Plano de contas",
  tag: "Período",
};
