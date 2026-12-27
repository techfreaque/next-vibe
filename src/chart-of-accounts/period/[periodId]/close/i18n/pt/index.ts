import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  checklist: {
    title: "Lista de fechamento",
    bank: "Movimentações bancárias sem conciliação",
    bills: "Faturas de fornecedores para revisar",
    drafts: "Lançamentos em rascunho",
    vat: "Alíquotas de IVA divergentes",
    vatUnavailable: "Sem dados para conferir alíquotas",
    vatScope:
      "Contabilidade · Alíquotas nas faturas de venda contabilizadas com data de fornecimento registrada.",
    accountant: "Responsável · Contabilidade",
    openRecord: "Abrir {{reference}}",
    more: "Ainda há {{count}} registros. Resolva os que aparecem na lista e atualize.",
    backToChecklist: "Voltar à lista de verificação do fechamento",
    refresh: "Atualizar verificações",
    accruals: "Revisar apropriações por competência",
    accrualEvidence: "Comprovante da revisão por competência",
    accrualHelp:
      "Informe a referência do papel de trabalho ou lançamento. Se não houver apropriações a fazer, registre o motivo.",
    statutory: "Aprovações legais",
    statutoryHelp:
      "A contabilidade revisa e aprova as declarações em um processo separado. O bloqueio registra a revisão contábil.",
    receipt: "Registro de bloqueio do período",
    actor: "Bloqueado por",
    time: "Bloqueado em (UTC)",
    lockButton: "Bloquear período",
    lockHelp:
      "O bloqueio impede novos lançamentos e alterações nessas datas. Um administrador ou o titular da empresa pode reabrir um período com bloqueio ordinário.",
    adminOnly:
      "Um administrador ou o titular da empresa precisa aprovar a revisão e bloquear o período.",
    reviewAccess:
      "A contabilidade, os administradores e o titular da empresa podem consultar esta lista.",
    conflict: "Não é possível bloquear o período",
    blocked: "Resolva as pendências e atualize a lista antes de bloquear.",
    stale: "O período mudou. Atualize a lista e revise novamente.",
  },
  post: {
    title: "Encerrar período",
    titleShort: "Encerrar período",
    description: "Confira a lista de fechamento e bloqueie o período contábil.",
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
          "Um administrador ou o titular da empresa precisa bloquear o período.",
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
