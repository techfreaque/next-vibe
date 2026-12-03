import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Leads",
  tags: {
    leads: "Leads",
    batch: "Lote",
  },

  patch: {
    title: "Atualização em lote",
    titleShort: "Atualizar em lote",
    description: "Atualize leads em lote com base em critérios de filtro",
    form: {
      title: "Configuração de atualização em lote",
      description: "Configure os parâmetros da atualização em lote",
    },
    search: {
      label: "Busca",
      description: "Busque leads por e-mail ou nome da empresa",
      placeholder: "Digite o e-mail ou nome da empresa",
    },
    status: {
      label: "Filtro de status",
      description: "Filtre leads pelo status atual",
    },
    currentCampaignStage: {
      label: "Filtro de etapa da campanha",
      description: "Filtre leads pela etapa atual da campanha",
    },
    source: {
      label: "Filtro de origem",
      description: "Filtre leads pela origem",
    },
    scope: {
      label: "Escopo da operação",
      description: "Defina o escopo da operação em lote",
    },
    dryRun: {
      label: "Simulação",
      description: "Visualize as alterações sem aplicá-las",
    },
    maxRecords: {
      label: "Máximo de registros",
      description: "Número máximo de registros a processar",
    },
    updates: {
      title: "Campos para atualizar",
      description: "Defina quais campos serão atualizados",
      status: {
        label: "Novo status",
        description: "Altera o status do lead para este valor",
      },
      currentCampaignStage: {
        label: "Nova etapa da campanha",
        description: "Altera a etapa da campanha para este valor",
      },
      source: {
        label: "Nova origem",
        description: "Altera a origem do lead para este valor",
      },
      notes: {
        label: "Observações",
        description: "Adicione ou atualize observações do lead",
      },
    },
    response: {
      title: "Resultado da atualização",
      description: "Dados retornados pela atualização em lote",
      success: "Sucesso",
      totalMatched: "Total correspondente",
      totalProcessed: "Total processado",
      totalUpdated: "Total atualizado",
      preview: "Prévia",
      errors: "Erros",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "É preciso entrar para executar operações em lote",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros inválidos para a atualização em lote",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno durante a atualização em lote",
      },
      unknown: {
        title: "Erro desconhecido",
        description:
          "Ocorreu um erro desconhecido durante a atualização em lote",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede durante a atualização em lote",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para operações em lote",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado para a atualização em lote",
      },
      conflict: {
        title: "Conflito",
        description:
          "Ocorreu um conflito de dados durante a atualização em lote",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas na atualização em lote",
      },
    },
    success: {
      title: "Atualização concluída",
      description: "A atualização em lote foi concluída com sucesso",
    },
  },
  delete: {
    title: "Exclusão em lote",
    titleShort: "Excluir em lote",
    description: "Exclua leads em lote com base em critérios de filtro",
    form: {
      title: "Configuração de exclusão em lote",
      description: "Configure os parâmetros da exclusão em lote",
    },
    search: {
      label: "Busca",
      description: "Busque leads por e-mail ou nome da empresa",
    },
    status: {
      label: "Filtro de status",
      description: "Filtre leads pelo status atual",
    },
    confirmDelete: {
      label: "Confirmar exclusão",
      description: "Confirme que deseja excluir os leads selecionados",
    },
    dryRun: {
      label: "Simulação",
      description: "Visualize as exclusões sem remover registros de fato",
    },
    maxRecords: {
      label: "Máximo de registros",
      description: "Número máximo de registros a excluir",
    },
    response: {
      title: "Resultado da exclusão",
      description: "Dados retornados pela exclusão em lote",
      success: "Sucesso",
      totalMatched: "Total correspondente",
      totalProcessed: "Total processado",
      totalDeleted: "Total excluído",
      preview: "Prévia",
      errors: "Erros",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "É preciso entrar para executar exclusões em lote",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros inválidos para a exclusão em lote",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno durante a exclusão em lote",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido durante a exclusão em lote",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede durante a exclusão em lote",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para exclusões em lote",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado para a exclusão em lote",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de dados durante a exclusão em lote",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas na exclusão em lote",
      },
    },
    success: {
      title: "Exclusão concluída",
      description: "A exclusão em lote foi concluída com sucesso",
    },
  },
  widget: {
    update: {
      headerTitle: "Atualizar leads em lote",
      emptyStateTitle: "Atualizar leads em lote",
      emptyStateDescription:
        "Atualize um campo em vários leads de uma vez com base nos filtros. Use a",
      emptyStateDescriptionStrong: "Simulação",
      emptyStateDescriptionSuffix:
        "para ver quais leads serão afetados antes de aplicar as alterações.",
      emptyStateTip1:
        "Defina os filtros e clique em enviar para rodar primeiro uma simulação",
      emptyStateTip2:
        "Desmarque Simulação para aplicar as alterações de verdade",
      highVolumeTitle: "Lote grande: {{count}} leads encontrados",
      highVolumeDescription:
        "Isso vai afetar muitos registros. Revise a prévia com atenção antes de desativar a Simulação e enviar para valer.",
      partialBatchTitle: "Lote processado parcialmente",
      partialBatchDescription:
        "{{processed}} de {{matched}} leads encontrados foram processados. Aumente o Máximo de registros ou execute novamente para processar o restante.",
      successTitle: "Operação em lote concluída",
      failureTitle: "Falha na operação em lote",
      statMatched: "Encontrados",
      statProcessed: "Processados",
      statUpdated: "Atualizados",
      btnRunAgain: "Executar novamente",
      btnViewAllAffected: "Ver todos os leads afetados",
      btnViewInList: "Ver na lista",
      dryRunPreviewTitle:
        "Prévia da simulação ({{count}} leads seriam afetados)",
      leadFallback: "Lead {{number}}",
      errorsTitle: "{{count}} erro(s)",
      errorRow: "Lead {{leadId}}: {{error}}",
      sectionFilter: "Critérios de filtro",
      sectionUpdates: "Campos para atualizar",
      sectionSettings: "Configurações da operação",
      activeFiltersLabel: "Filtros ativos da lista (pré-preenchidos)",
      filterSearch: "Busca",
      submitButton: "Aplicar atualizações",
      submitButtonLoading: "Aplicando...",
    },
    delete: {
      headerTitle: "Excluir leads em lote",
      warningTitle: "Atenção: {{count}} lead será excluído permanentemente",
      warningTitlePlural:
        "Atenção: {{count}} leads serão excluídos permanentemente",
      warningDescription:
        "Essa ação não pode ser desfeita. Todos os dados dos leads encontrados serão removidos permanentemente. Desative a Simulação e confirme para continuar.",
      successTitle: "Exclusão concluída",
      failureTitle: "Falha na exclusão",
      statMatched: "Encontrados",
      statDeleted: "Excluídos",
      btnRunAgain: "Executar novamente",
      btnViewRemainingLeads: "Ver leads restantes",
      previewTitle: "{{count}} leads serão excluídos permanentemente",
      leadFallback: "Lead {{number}}",
      errorRow: "Lead {{leadId}}: {{error}}",
      sectionFilter: "Critérios de filtro",
      sectionSettings: "Configurações de exclusão",
      activeFiltersLabel: "Filtros ativos da lista (pré-preenchidos)",
      filterSearch: "Busca",
      submitButton: "Excluir leads",
      submitButtonLoading: "Excluindo...",
    },
  },
  enums: {
    batchOperationScope: {
      currentPage: "Página atual",
      allPages: "Todas as páginas",
    },
    leadStatus: {
      new: "Novo",
      pending: "Pendente",
      campaignRunning: "Em campanha",
      websiteUser: "Usuário do site",
      newsletterSubscriber: "Inscrito na newsletter",
      inContact: "Em contato",
      signedUp: "Cadastrado",
      subscriptionConfirmed: "Assinatura confirmada",
      unsubscribed: "Descadastrado",
      bounced: "Rejeitado",
      invalid: "Inválido",
    },
    emailCampaignStage: {
      notStarted: "Não iniciada",
      initial: "Contato inicial",
      followup1: "Acompanhamento 1",
      followup2: "Acompanhamento 2",
      followup3: "Acompanhamento 3",
      nurture: "Nutrição",
      reactivation: "Reativação",
    },
    leadSource: {
      website: "Site",
      socialMedia: "Redes sociais",
      emailCampaign: "Campanha de e-mail",
      referral: "Indicação",
      csvImport: "Importação CSV",
    },
  },
  email: {
    admin: {
      batchUpdate: {
        title: "Atualização em lote concluída",
        subject: "Resultado da atualização em lote",
        preview: "{{totalProcessed}} leads foram processados",
        message:
          "A atualização em lote foi concluída com {{totalProcessed}} leads processados.",
        operationSummary: "Resumo da operação",
        totalMatched: "Total correspondente",
        totalProcessed: "Total processado",
        totalUpdated: "Total atualizado",
        errors: "Erros",
        dryRunNote: "Esta foi uma simulação: nenhuma alteração foi aplicada.",
        viewLeads: "Ver leads atualizados",
        error: {
          noData: "Não há dados disponíveis da atualização em lote",
        },
      },
      batchDelete: {
        title: "Exclusão em lote concluída",
        subject: "Resultado da exclusão em lote",
        preview: "{{totalProcessed}} leads foram processados para exclusão",
        message:
          "A exclusão em lote foi concluída com {{totalProcessed}} leads processados.",
        operationSummary: "Resumo da operação",
        totalMatched: "Total correspondente",
        totalProcessed: "Total processado",
        totalDeleted: "Total excluído",
        errors: "Erros",
        dryRunNote: "Esta foi uma simulação: nenhuma exclusão foi aplicada.",
        viewLeads: "Ver leads",
        error: {
          noData: "Não há dados disponíveis da exclusão em lote",
        },
      },
    },
    error: {
      general: {
        internal_server_error: "Ocorreu um erro interno no servidor",
      },
    },
  },
};
