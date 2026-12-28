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
    emptyItems: "Escolha pelo menos uma fatura.",
    duplicateBillInRequest:
      "A fatura {{billId}} surge mais de uma vez neste lote.",
    billNotFound: "A fatura {{billId}} não foi encontrada nesta empresa.",
    billNotApproved:
      "A fatura {{billNumber}} tem o estado {{status}} e tem de estar APROVADA antes de ser incluída num lote de pagamentos.",
    mixedCurrencies:
      "Pague faturas em {{first}} e {{other}} em lotes separados.",
    billZeroOpenAmount: "A fatura {{billNumber}} já foi paga por completo.",
    amountExceedsOpen:
      "O montante solicitado {{requested}} para a fatura {{billNumber}} excede o saldo em aberto de {{open}}.",
    billInActiveBatch:
      "A fatura {{billNumber}} já está no lote {{batchNumber}}.",
    missingDebtorIban:
      "Não sabemos de qual conta pagar. Informe seu IBAN aqui ou salve-o uma vez nas configurações de pagamento.",
    invalidDebtorIban:
      "Seu IBAN {{iban}} não é válido. Confira se há erro de digitação.",
    invalidDebtorBic: "O BIC ordenante {{bic}} é inválido.",
    missingCreditorIban:
      "Informe o IBAN do fornecedor da fatura {{billNumber}}.",
    invalidCreditorIban:
      "O IBAN {{iban}} do fornecedor na fatura {{billNumber}} não é válido. Confira a digitação.",
    invalidCreditorBic:
      "O BIC beneficiário {{bic}} para a fatura {{billNumber}} é inválido.",
    selfApprovalForbidden:
      "Você criou este lote, então outra pessoa da empresa precisa aprová-lo.",
    staleRevision:
      "Alguém alterou o lote nesse meio-tempo (versão {{expected}}, agora {{current}}). Recarregue a página.",
    invalidStatusTransition:
      "A ação {{action}} não é permitida com o estado do lote {{status}}.",
    billChangedSincePrep:
      "A fatura {{billNumber}} já não é elegível (estado {{status}}, saldo em aberto {{open}}, montante no lote {{amount}}).",
    exportRequiresApproved:
      "O lote de pagamentos tem de estar aprovado antes da exportação (estado atual: {{status}}).",
    sepaRequiresEur:
      "O arquivo bancário (SEPA) só funciona em euros. Para {{currency}}, escolha CSV ou JSON.",
    invalidExecutionDate:
      "Escolha o dia em que o banco deve enviar o dinheiro.",
  },
  list: {
    title: "Lotes de pagamento",
    titleShort: "Lotes de pagamento",
    description:
      "Pague várias faturas de fornecedores com um só arquivo bancário. Antes, outra pessoa aprova.",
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
        placeholder: "Todas as moedas",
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
      prepareBatch: "Novo lote de pagamento",
      emptyTitle: "Ainda não há lotes de pagamento",
      emptyMessage:
        "Escolha as faturas aprovadas que quer pagar e receba um arquivo para o banco.",
      itemsCount: "{{count}} faturas",
      executionDate: "Pagamento em {{date}}",
      pageInfo: "Página {{page}} de {{total}}",
      previous: "Anterior",
      next: "Seguinte",
      allCompanies: "Todas as empresas",
    },
  },
  create: {
    title: "Novo lote de pagamento",
    titleShort: "Novo lote de pagamento",
    description:
      "Escolha as faturas para pagar juntas. Outra pessoa aprova o lote antes de você receber o arquivo bancário.",
    success: {
      title: "Lote salvo",
      description: "Nada foi pago ainda. Agora outra pessoa precisa aprovar.",
    },
    fields: {
      companyId: {
        label: "Empresa",
        description: "Empresa que paga as faturas selecionadas",
      },
      requestedExecutionDate: {
        label: "Pagar em",
        description: "O dia em que o banco deve enviar o dinheiro.",
        placeholder: "2026-12-10",
      },
      debtorName: {
        label: "Titular da conta",
        description:
          "Titular da conta (predefinido pelo perfil bancário da empresa)",
        placeholder: "Dos dados da sua empresa",
      },
      debtorIban: {
        label: "Seu IBAN",
        description: "IBAN da conta pagadora (validado Mod-97)",
        placeholder: "Dos dados da sua empresa",
      },
      debtorBic: {
        label: "Seu BIC",
        description: "Código SWIFT/BIC opcional do banco pagador",
        placeholder: "Dos dados da sua empresa",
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
        label: "Salvar como rascunho",
        description: "Por enquanto só para você, sem pedir aprovação.",
      },
      dryRun: {
        label: "Só verificar, sem salvar",
        description: "Mostra se todas as faturas e contas estão corretas.",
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
      debtorSection: "Pagar de outra conta",
      billsSection: "Quais faturas você quer pagar?",
      selectCompanyFirst: "Escolha uma empresa para ver as faturas aprovadas.",
      noApprovedBills:
        "Nenhuma fatura aprovada para pagar. Aprove primeiro uma fatura de fornecedor.",
      selectBill: "Incluir",
      creditorIban: "IBAN do fornecedor",
      creditorBic: "BIC do fornecedor",
      remittanceInfo: "Referência do pagamento",
      amount: "Montante a pagar",
      summaryTitle: "Total",
      selectedCount: "Faturas",
      controlSum: "A pagar",
      currencyLabel: "Moeda do lote",
      submitButton: "Criar lote",
      dryRunTitle: "Está tudo certo",
      dryRunMessage:
        "Faturas: {{count}}, total {{total}}. Nada foi salvo ainda. Crie o lote abaixo.",
      idempotentReplay:
        "Foi devolvido o lote existente para esta chave de idempotência.",
      viewBatch: "Abrir lote",
      prepareAnother: "Preparar outro lote",
      billTotalLabel: "Total da fatura: {{amount}}",
      noGlMutationNotice:
        "Preparar um lote de pagamentos nunca altera saldos de contas a pagar nem lançamentos contabilísticos.",
      savedAccount: "Salvo no fornecedor",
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
    title: "Aprovar ou recusar um lote",
    titleShort: "Aprovar",
    description: "Quem aprova deve ser outra pessoa, não quem criou o lote.",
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
        label: "Versão",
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
      submitApprove: "Aprovar",
      submitReject: "Recusar",
      submitCancel: "Cancelar lote",
      makerCheckerNotice:
        "Antes de aprovar, verificamos de novo se cada fatura continua em aberto e aprovada.",
      selfApprovalBlocked:
        "Você criou este lote, então outra pessoa da empresa precisa aprová-lo.",
      batchSummary: "{{batchNumber}} · {{count}} faturas · {{total}}",
      viewBatch: "Voltar ao lote",
      exportNow: "Exportar ficheiro de pagamento",
    },
  },
  export: {
    title: "Exportar ficheiro de pagamento",
    titleShort: "Exportar ficheiro",
    description: "Baixe o arquivo para enviar no internet banking.",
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
