import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Indicações",
  tags: {
    referral: "indicações",
    admin: "administração",
  },
  post: {
    title: "Vincular os cadastros de uma página a um código",
    titleShort: "Vincular cadastros",
    description:
      "Vincula ao código de um parceiro todas as pessoas que vieram da página dele, com comissão sobre o que já pagaram. Quem já tem um indicador continua com ele. Por padrão, a operação é simulada.",
    fields: {
      code: {
        label: "Código de indicação",
        description: "O código do próprio parceiro, criado na conta dele.",
        placeholder: "PARTNER",
      },
      hosts: {
        label: "Endereços das páginas",
        description:
          "Nomes de host das páginas do parceiro, separados por vírgulas",
        placeholder: "my-ai-list.example.com",
      },
      from: {
        label: "Primeira visita a partir de",
        description: "Só quem veio pela primeira vez nesse dia ou depois",
      },
      to: {
        label: "Primeira visita até",
        description: "Só quem veio pela primeira vez nesse dia ou antes",
      },
      undoMovedAt: {
        label: "Desfazer um vínculo",
        description:
          "O horário mostrado depois do vínculo. Deixe os endereços vazios.",
        placeholder: "2026-12-31T12:00:00.000Z",
      },
      dryRun: {
        label: "Simulação",
        description: "Mostra os totais sem mudar nada",
      },
    },
    response: {
      dryRunApplied: "Simulação",
      undone: "Desfeito",
      transferCode: "Código de indicação",
      ownerEmail: "Titular do código",
      accounts: "Contas vindas dessas páginas",
      alreadyReferred: "Já têm um indicador",
      ownAccounts: "Contas do próprio parceiro",
      moved: "Contas para o código",
      takenBack: "Contas desvinculadas",
      payers: "Clientes pagantes",
      payments: "Pagamentos com comissão",
      paymentsLeftOut: "Pagamentos excluídos",
      revenueUsdCents: "Pago",
      commissionUsdCents: "Comissão",
      keptConfirmed: "Mantidas, comissão já confirmada",
      movedAt: "Horário do vínculo",
    },
    widget: {
      hint: "Confira se as páginas são do titular do código. Simule primeiro e depois desative a simulação para vincular as contas.",
      submit: "Vincular cadastros",
      preview: "Simulação. Nada mudou.",
      nothing: "Nenhuma conta para vincular. Nada mudou.",
      done: "Contas vinculadas.",
      undone: "Vínculo desfeito.",
      movedAt: "Horário do vínculo: {{at}}",
    },
    note: "Contas de {{hosts}} vinculadas ao código {{code}}: {{people}}. Pagamentos com comissão: {{payments}}. Horário: {{at}}.",
    noteUndo:
      "Vínculo de {{at}} ao código {{code}} desfeito. Contas desvinculadas: {{people}}. Comissões removidas: {{payments}}.",
  },
  errors: {
    validation: {
      title: "Dados inválidos",
      description: "Confira o código, os endereços e as datas",
    },
    unauthorized: {
      title: "Entre na sua conta",
      description: "Entre como administrador para vincular cadastros",
    },
    forbidden: {
      title: "Apenas administradores",
      description:
        "Apenas administradores podem vincular cadastros a um código",
    },
    notFound: {
      title: "Não encontrado",
      description: "O código ou o vínculo não existe",
    },
    conflict: {
      title: "Conflito",
      description:
        "Alguém recebeu um indicador nesse meio-tempo. Nada mudou. Tente de novo.",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível vincular os cadastros. Nada mudou.",
    },
    network: {
      title: "Erro de rede",
      description: "A solicitação não chegou ao servidor",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Algo deu errado",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro",
    },
    codeNotFound: "O código de indicação {{code}} não existe",
    hostsOrUndo:
      "Informe os endereços das páginas ou o horário do vínculo que quer desfazer",
    transferNotFound: "O código {{code}} não tem vínculo nesse horário",
  },
  success: {
    title: "Concluído",
    description: "Pronto",
  },
};
