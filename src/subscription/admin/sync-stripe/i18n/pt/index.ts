import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Sincronizar assinaturas da Stripe",
    titleShort: "Sincronizar Stripe",
    description:
      "Importa status, período de cobrança e dados de cancelamento da Stripe para os nossos registros de assinatura. Expira registros legados sem ID da Stripe cujo período já terminou. Nunca concede nem remove créditos. Executa em simulação por padrão.",
    fields: {
      subscriptionId: {
        label: "Assinatura",
        description:
          "Nosso ID de assinatura (UUID) ou o ID da assinatura na Stripe (sub_...). Deixe vazio com 'Todas' ativado.",
        placeholder: "sub_... ou UUID da assinatura",
      },
      all: {
        label: "Todas",
        description:
          "Verifica todas as assinaturas que ainda não estão canceladas ou expiradas.",
      },
      dryRun: {
        label: "Simulação",
        description: "Mostra as alterações previstas sem gravar nada.",
      },
    },
    response: {
      dryRun: "Simulação",
      scanned: "Verificadas",
      changed: "Alteradas",
      failed: "Com falha",
      items: "Assinaturas",
      item: {
        subscriptionId: "Assinatura",
        userEmail: "Usuário",
        providerSubscriptionId: "ID da Stripe",
        action: "Ação",
        statusBefore: "Status anterior",
        statusAfter: "Novo status",
        periodEndBefore: "Fim do período anterior",
        periodEndAfter: "Novo fim do período",
        note: "Observação",
      },
    },
    errors: {
      unauthorized: {
        title: "Login necessário",
        description: "Entre na sua conta para continuar",
      },
      validation: {
        title: "Destino ausente",
        description:
          "Informe um ID de assinatura, um ID da Stripe ou all=true.",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso de administrador necessário",
      },
      server: {
        title: "Falha na sincronização",
        description: "Não foi possível sincronizar as assinaturas da Stripe",
        detail: "Falha ao sincronizar assinatura: {{error}}",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado durante a sincronização",
      },
      conflict: {
        title: "Conflito",
        description: "A assinatura mudou durante a sincronização",
      },
      network: {
        title: "Erro de conexão",
        description: "Não foi possível conectar à Stripe",
      },
      notFound: {
        title: "Não encontrada",
        description: "Nenhuma assinatura corresponde a esse ID",
        detail: "Nenhuma assinatura corresponde a {{id}}",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Execute ou descarte a sincronização pendente primeiro",
      },
      notConfigured: "A Stripe não está configurada nesta instância.",
    },
    success: {
      title: "Sincronização concluída",
      description: "Assinaturas verificadas com a Stripe",
    },
    notes: {
      keptCanceled:
        "A Stripe informa {{stripeStatus}}; mantida como cancelada (nunca reverte cancelamento).",
      missingInStripe:
        "Não encontrada na Stripe; marcada como cancelada e ID da Stripe removido.",
      expiredLegacy:
        "Sem ID da Stripe e o período terminou em {{date}}; marcada como cancelada.",
      noStripeIdActivePeriod:
        "Sem ID da Stripe, período ainda ativo; mantida como está.",
      notStripe: "O provedor não é a Stripe; ignorada.",
      stripeError: "Erro da Stripe: {{error}}",
    },
    widget: {
      submit: "Executar sincronização",
      submitting: "Sincronizando...",
      preview: "Prévia: nada foi gravado",
      applied: "Aplicado",
      empty: "Nada para sincronizar.",
      none: "nenhum",
    },
  },
  enums: {
    action: {
      updated: "Atualizada",
      unchanged: "Sincronizada",
      expired: "Expirada",
      missingInStripe: "Ausente na Stripe",
      skipped: "Ignorada",
      error: "Erro",
    },
  },
};
