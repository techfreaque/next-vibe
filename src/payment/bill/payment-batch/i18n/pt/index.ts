import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pagamento",
    bill: "fatura-fornecedor",
    ap: "contas-a-pagar",
    paymentBatch: "lote-pagamentos",
    sepa: "sepa",
  },
  disclaimer:
    "Ficheiro de pagamento gerado para carregamento manual no seu banco. Verifique os IBANs e montantes no portal bancário antes de autorizar a execução.",
  enums: {
    batchStatus: {
      DRAFT: "Rascunho",
      PENDING_APPROVAL: "Pendente de aprovação",
      APPROVED: "Aprovado",
      EXPORTED: "Exportado",
      CANCELLED: "Cancelado",
    },
    approvalAction: {
      approve: "Aprovar lote",
      reject: "Rejeitar lote",
      cancel: "Cancelar lote",
    },
    exportFormat: {
      sepa_pain001: "SEPA pain.001.001.03 XML",
      csv: "Resumo de pagamentos CSV",
      json: "Resumo de pagamentos JSON",
    },
  },
  errors: {
    supplierIbanReviewRequired:
      "A conta de pagamento da fatura {{billNumber}} mudou. Confira o IBAN do fornecedor nas verificações de auditoria antes de liberar o pagamento.",
    validation: {
      title: "Erro de validação",
      description:
        "Verifique os campos do lote de pagamentos e tente novamente.",
    },
    unauthorized: {
      title: "Sessão não iniciada",
      description: "Inicie sessão para gerir lotes de pagamentos.",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Não tem permissão para esta ação no lote de pagamentos.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Lote de pagamentos ou fatura não encontrado.",
    },
    conflict: {
      title: "Conflito",
      description: "O estado do lote de pagamentos impede esta ação.",
    },
    server: {
      title: "Erro do servidor",
      description:
        "Não foi possível processar o lote de pagamentos. Tente novamente.",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado.",
    },
    network: {
      title: "Erro de rede",
      description: "Verifique a sua ligação e tente novamente.",
    },
    unsavedChanges: {
      title: "Alterações não guardadas",
      description: "Tem alterações por guardar.",
    },
    emptyItems:
      "Selecione pelo menos uma fatura aprovada para preparar um lote de pagamentos.",
    duplicateBillInRequest:
      "A fatura {{billId}} surge mais de uma vez neste lote.",
    billNotFound: "A fatura {{billId}} não foi encontrada nesta empresa.",
    billNotApproved:
      "A fatura {{billNumber}} tem o estado {{status}} e tem de estar APROVADA antes de ser incluída num lote de pagamentos.",
    mixedCurrencies:
      "Todas as faturas de um lote têm de partilhar uma única moeda (encontradas {{first}} e {{other}}).",
    billZeroOpenAmount:
      "A fatura {{billNumber}} não tem saldo em aberto para pagar.",
    amountExceedsOpen:
      "O montante solicitado {{requested}} para a fatura {{billNumber}} excede o saldo em aberto de {{open}}.",
    billInActiveBatch:
      "A fatura {{billNumber}} já está incluída no lote de pagamentos ativo {{batchNumber}}.",
    missingDebtorIban:
      "Indique um IBAN ordenante ou configure primeiro os dados bancários da empresa.",
    invalidDebtorIban:
      "O IBAN ordenante {{iban}} é inválido (falhou a validação ISO 13616 Mod-97).",
    invalidDebtorBic: "O BIC ordenante {{bic}} é inválido.",
    missingCreditorIban:
      "Indique um IBAN beneficiário para a fatura {{billNumber}}.",
    invalidCreditorIban:
      "O IBAN beneficiário {{iban}} para a fatura {{billNumber}} é inválido (falhou a validação ISO 13616 Mod-97).",
    invalidCreditorBic:
      "O BIC beneficiário {{bic}} para a fatura {{billNumber}} é inválido.",
    selfApprovalForbidden:
      "Violação do princípio quatro olhos: o utilizador que preparou este lote não pode aprová-lo nem rejeitá-lo. Outro administrador da empresa deve revê-lo.",
    staleRevision:
      "Este lote de pagamentos foi modificado por outro pedido (revisão esperada {{expected}}, revisão atual {{current}}). Recarregue e tente novamente.",
    invalidStatusTransition:
      "A ação {{action}} não é permitida com o estado do lote {{status}}.",
    billChangedSincePrep:
      "A fatura {{billNumber}} já não é elegível (estado {{status}}, saldo em aberto {{open}}, montante no lote {{amount}}).",
    exportRequiresApproved:
      "O lote de pagamentos tem de estar aprovado antes da exportação (estado atual: {{status}}).",
    sepaRequiresEur:
      "A exportação SEPA pain.001.001.03 requer a moeda EUR (a moeda do lote é {{currency}}). Utilize a exportação CSV ou JSON.",
    invalidExecutionDate: "Introduza uma data de execução válida (AAAA-MM-DD).",
  },
  list: {
    title: "Lotes de pagamentos",
    titleShort: "Lotes de pagamentos",
    description:
      "Prepare, aprove e exporte lotes de pagamentos a fornecedores antes do carregamento bancário.",
    success: {
      title: "Lotes de pagamentos carregados",
      description: "Lotes de pagamentos obtidos com sucesso.",
    },
    fields: {
      companyId: {
        label: "Empresa",
        description: "Filtrar lotes de pagamentos por empresa",
      },
      status: {
        label: "Estado",
        description: "Filtrar por estado de aprovação",
        placeholder: "Todos os estados",
      },
      currency: {
        label: "Moeda",
        description: "Filtrar por código de moeda ISO de 3 letras",
        placeholder: "EUR",
      },
      page: {
        label: "Página",
        description: "Número da página",
      },
      pageSize: {
        label: "Tamanho da página",
        description: "Número de lotes por página",
      },
    },
    response: {
      totalCount: "Total de lotes",
      batches: "Lotes de pagamentos",
      batchNumber: "Número do lote",
      status: "Estado",
      currency: "Moeda",
      controlSum: "Soma de controlo",
      itemCount: "Itens",
      requestedExecutionDate: "Data de execução",
      debtorIban: "IBAN ordenante",
      revision: "Revisão",
      createdAt: "Criado em",
    },
    widget: {
      allStatuses: "Todos",
      prepareBatch: "Preparar lote de pagamentos",
      emptyTitle: "Ainda não existem lotes de pagamentos",
      emptyMessage:
        "Prepare um lote a partir de faturas de fornecedores aprovadas para aplicar aprovação maker-checker e exportar um ficheiro bancário.",
      itemsCount: "{{count}} faturas",
      executionDate: "Execução {{date}}",
      pageInfo: "Página {{page}} de {{total}}",
      previous: "Anterior",
      next: "Seguinte",
      allCompanies: "Todas as empresas",
    },
  },
  create: {
    title: "Preparar lote de pagamentos",
    titleShort: "Preparar lote",
    description:
      "Agrupe faturas de fornecedores aprovadas na mesma moeda para aprovação maker-checker.",
    success: {
      title: "Lote de pagamentos preparado",
      description:
        "Lote preparado para revisão. Os saldos de contas a pagar e os lançamentos contabilísticos permanecem inalterados.",
    },
    fields: {
      companyId: {
        label: "Empresa",
        description: "Empresa que paga as faturas selecionadas",
      },
      requestedExecutionDate: {
        label: "Data de execução solicitada",
        description: "Data alvo de execução bancária (AAAA-MM-DD)",
        placeholder: "2026-12-10",
      },
      debtorName: {
        label: "Nome do ordenante",
        description:
          "Titular da conta (predefinido pelo perfil bancário da empresa)",
        placeholder: "Acme Lda.",
      },
      debtorIban: {
        label: "IBAN ordenante",
        description: "IBAN da conta pagadora (validado Mod-97)",
        placeholder: "DE89370400440532013000",
      },
      debtorBic: {
        label: "BIC ordenante",
        description: "Código SWIFT/BIC opcional do banco pagador",
        placeholder: "COBADEFFXXX",
      },
      billIds: {
        label: "IDs de faturas aprovadas",
        description:
          "Lista opcional de IDs de faturas aprovadas que utilizam dados bancários guardados",
      },
      items: {
        label: "Instruções de pagamento",
        description:
          "Faturas aprovadas com IBAN beneficiário, BIC opcional, montante e referência",
      },
      idempotencyKey: {
        label: "Chave de idempotência",
        description:
          "Chave única opcional para repetir em segurança a criação do lote",
        placeholder: "batch-2026-12-run-1",
      },
      saveAsDraft: {
        label: "Guardar como rascunho",
        description:
          "Guardar no estado RASCUNHO em vez de submeter para aprovação",
      },
      dryRun: {
        label: "Pré-visualização de teste",
        description: "Validar todas as faturas e IBANs sem guardar",
      },
    },
    response: {
      id: "ID do lote",
      batchNumber: "Número do lote",
      status: "Estado",
      currency: "Moeda",
      itemCount: "Itens",
      controlSum: "Soma de controlo",
      revision: "Revisão",
      dryRun: "Simulação",
      idempotentReplay: "Lote existente devolvido",
    },
    widget: {
      back: "Voltar",
      debtorSection: "Conta ordenante e agendamento",
      billsSection: "Selecionar faturas de fornecedores aprovadas",
      selectCompanyFirst:
        "Selecione primeiro uma empresa para carregar as faturas aprovadas.",
      noApprovedBills:
        "Não foram encontradas faturas de fornecedores aprovadas para esta empresa.",
      selectBill: "Incluir",
      creditorIban: "IBAN beneficiário",
      creditorBic: "BIC beneficiário (opcional)",
      remittanceInfo: "Referência de pagamento",
      amount: "Montante a pagar",
      summaryTitle: "Resumo do lote",
      selectedCount: "Faturas selecionadas",
      controlSum: "Soma de controlo",
      currencyLabel: "Moeda do lote",
      submitButton: "Preparar lote para aprovação",
      dryRunTitle: "Validação de teste concluída",
      dryRunMessage:
        "{{count}} faturas validadas num total de {{total}}. Nenhum lote foi guardado.",
      idempotentReplay:
        "Foi devolvido o lote existente para esta chave de idempotência.",
      viewBatch: "Abrir lote de pagamentos",
      prepareAnother: "Preparar outro lote",
      billTotalLabel: "Total da fatura: {{amount}}",
      noGlMutationNotice:
        "Preparar um lote de pagamentos nunca altera saldos de contas a pagar nem lançamentos contabilísticos.",
    },
  },
  get: {
    title: "Detalhes do lote de pagamentos",
    titleShort: "Detalhes do lote",
    description:
      "Consulte instruções de pagamento, estado de aprovação maker-checker e histórico de exportação.",
    success: {
      title: "Lote de pagamentos carregado",
      description: "Detalhes do lote obtidos.",
    },
    fields: {
      batchId: {
        label: "Lote de pagamentos",
        description: "Identificador do lote de pagamentos",
      },
    },
    response: {
      id: "ID do lote",
      batchNumber: "Número do lote",
      status: "Estado",
      currency: "Moeda",
      debtorName: "Nome do ordenante",
      debtorIban: "IBAN ordenante",
      debtorBic: "BIC ordenante",
      requestedExecutionDate: "Data de execução",
      itemCount: "Itens",
      controlSum: "Soma de controlo",
      revision: "Revisão",
      exportSha256: "SHA-256 de exportação",
    },
    widget: {
      back: "Voltar",
      submit: "Carregar lote",
      reviewAndApprove: "Rever e aprovar",
      exportFile: "Exportar ficheiro de pagamento",
      selfApprovalNoticeTitle: "Separação maker-checker ativa",
      selfApprovalNoticeBody:
        "Preparou este lote. Outro administrador ou proprietário da empresa tem de o rever e aprovar antes da exportação.",
      metricTotal: "Soma de controlo",
      metricItems: "Instruções",
      metricExecutionDate: "Data de execução",
      metricRevision: "Revisão",
      detailsSection: "Detalhes do lote e registo de auditoria",
      company: "Empresa",
      debtorName: "Nome do ordenante",
      debtorIban: "IBAN ordenante",
      debtorBic: "BIC ordenante",
      preparedBy: "Preparado por (maker)",
      approvedBy: "Revisto por (checker)",
      approvedAt: "Revisto em",
      approvalNote: "Nota de revisão",
      exportedBy: "Exportado por",
      exportedAt: "Exportado em",
      exportSha256: "SHA-256 de exportação",
      itemsSection: "Instruções de pagamento",
      supplier: "Fornecedor",
      billNumber: "Número da fatura",
      creditorIban: "IBAN beneficiário",
      creditorBic: "BIC beneficiário",
      remittanceInfo: "Referência",
      endToEndId: "ID End-to-End",
      amount: "Montante",
      openAtPrep: "Em aberto na preparação",
      notYetApproved: "A aguardar aprovação",
      notYetExported: "Ainda não exportado",
    },
  },
  approve: {
    title: "Rever lote de pagamentos",
    titleShort: "Aprovar lote",
    description:
      "Aprovação maker-checker para um lote preparado. Requer um administrador diferente do preparador.",
    success: {
      title: "Lote de pagamentos atualizado",
      description: "Decisão de aprovação registada.",
    },
    fields: {
      batchId: {
        label: "Lote de pagamentos",
        description: "Identificador do lote de pagamentos",
      },
      action: {
        label: "Decisão",
        description: "Aprovar, rejeitar ou cancelar este lote de pagamentos",
      },
      expectedRevision: {
        label: "Revisão esperada",
        description: "Número de revisão para controlo de concorrência",
      },
      note: {
        label: "Nota de revisão",
        description:
          "Nota opcional de auditoria a justificar aprovação ou rejeição",
        placeholder: "IBANs dos fornecedores e totais verificados",
      },
    },
    response: {
      id: "ID do lote",
      batchNumber: "Número do lote",
      status: "Estado",
      revision: "Revisão",
      approvedByUserId: "Aprovado por",
      approvedAt: "Aprovado em",
      approvalNote: "Nota de revisão",
    },
    widget: {
      back: "Voltar",
      submitApprove: "Aprovar lote de pagamentos",
      submitReject: "Rejeitar lote de pagamentos",
      submitCancel: "Cancelar lote de pagamentos",
      makerCheckerNotice:
        "A aprovação verifica novamente se cada fatura continua aprovada com saldo suficiente e regista o seu ID de utilizador como verificador.",
      selfApprovalBlocked:
        "Preparou este lote. As regras maker-checker impedem a autoaprovação; peça a outro administrador da empresa para o rever.",
      batchSummary: "{{batchNumber}} · {{count}} faturas · {{total}}",
      viewBatch: "Voltar ao lote",
      exportNow: "Exportar ficheiro de pagamento",
    },
  },
  export: {
    title: "Exportar ficheiro de pagamento",
    titleShort: "Exportar ficheiro",
    description:
      "Gere um XML ISO 20022 SEPA pain.001.001.03 (EUR) ou um resumo estruturado CSV/JSON para um lote aprovado.",
    success: {
      title: "Ficheiro de pagamento gerado",
      description: "Ficheiro de instruções gerado e resumo SHA-256 registado.",
    },
    fields: {
      batchId: {
        label: "Lote de pagamentos",
        description: "Identificador do lote aprovado",
      },
      format: {
        label: "Formato de exportação",
        description:
          "XML SEPA pain.001.001.03 para lotes em EUR, ou resumo CSV/JSON para qualquer moeda",
      },
    },
    response: {
      batchId: "ID do lote",
      batchNumber: "Número do lote",
      status: "Estado",
      format: "Formato",
      fileName: "Nome do ficheiro",
      mimeType: "Tipo MIME",
      currency: "Moeda",
      itemCount: "Itens",
      controlSum: "Soma de controlo",
      sha256: "Resumo SHA-256",
      content: "Conteúdo do ficheiro",
      disclaimer: "Aviso de carregamento bancário",
      exportedAt: "Exportado em",
    },
    widget: {
      back: "Voltar",
      generateButton: "Gerar ficheiro de pagamento",
      downloadButton: "Transferir {{fileName}}",
      copyButton: "Copiar conteúdo",
      copiedButton: "Copiado",
      copyFailedButton: "Falha ao copiar",
      previewButton: "Pré-visualizar ficheiro gerado",
      sha256Label: "Resumo SHA-256",
      fileNameLabel: "Nome do ficheiro",
      formatLabel: "Formato",
      disclaimerTitle: "Carregamento manual no banco necessário",
      nonEurNotice:
        "Lotes fora de EUR são exportados como resumos estruturados CSV ou JSON.",
      viewBatch: "Voltar ao lote",
    },
  },
};
