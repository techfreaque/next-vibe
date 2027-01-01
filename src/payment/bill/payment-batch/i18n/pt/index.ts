import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  remind: {
    names: "Avisados",
    success: "Lembrete",
    already: "Já houve um lembrete hoje.",
    sent: "Lembrete enviado para: {{names}}",
    description:
      "Quem pode aprovar o lote recebe uma notificação no aplicativo, no máximo uma vez por dia.",
    titleShort: "Lembrar",
    title: "Lembrar da aprovação",
  },
  tags: {
    payment: "pagamento",
    bill: "fatura-fornecedor",
    ap: "contas-a-pagar",
    paymentBatch: "lote-pagamentos",
    sepa: "sepa",
  },
  disclaimer:
    "Envie o arquivo no seu internet banking. Confira lá os IBANs e os valores antes de confirmar.",
  enums: {
    batchStatus: {
      DRAFT: "Rascunho",
      PENDING_APPROVAL: "Pendente de aprovação",
      APPROVED: "Aprovado",
      EXPORTED: "Exportado",
      CANCELLED: "Cancelado",
    },
    approvalAction: {
      approve: "Aprovar",
      reject: "Recusar",
      cancel: "Cancelar lote",
    },
    exportFormat: {
      sepa_pain001: "Arquivo bancário para transferências (SEPA XML)",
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
    nothingToPay:
      "Nenhuma fatura aprovada em {{currency}} está planejada até {{date}}.",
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
      "Falta a conta de onde pagar. Salve seu IBAN na empresa, em “Configurações de pagamento”.",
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
      suppliers: "Fornecedores",
      totalCount: "Total de lotes",
      batches: "Lotes de pagamentos",
      batchNumber: "Lote de pagamento",
      status: "Estado",
      currency: "Moeda",
      controlSum: "Total",
      itemCount: "Faturas",
      requestedExecutionDate: "Pagamento em",
      debtorIban: "Da conta",
      revision: "Revisão",
      createdAt: "Criado em",
    },
    widget: {
      prepareBatch: "Novo lote de pagamento",
      emptyTitle: "Ainda não há lotes de pagamento",
      emptyMessage:
        "Escolha as faturas aprovadas que quer pagar e receba um arquivo para o banco.",
      itemsCount: "Faturas: {{count}}",
      executionDate: "Pagamento em {{date}}",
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
        description: "IBAN da conta de onde sai o dinheiro",
        placeholder: "Dos dados da sua empresa",
      },
      debtorBic: {
        label: "Seu BIC",
        description: "Código SWIFT/BIC opcional do banco pagador",
        placeholder: "Dos dados da sua empresa",
      },
      selectedBillIds: {
        description:
          "Só estas faturas, seja qual for a data de pagamento. Vazio pega tudo que está planejado até a data escolhida.",
      },
      billIds: {
        label: "IDs de faturas aprovadas",
        description:
          "Lista opcional de IDs de faturas aprovadas que utilizam dados bancários guardados",
      },
      paymentCurrency: {
        label: "Moeda",
        description: "Um lote por moeda. Vazio usa a moeda da empresa.",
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
      skipped: "Ficaram de fora",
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
      nextPayable:
        "Hoje não há nada para pagar. A próxima fatura está prevista para {{date}}, por isso esse dia já está preenchido.",
      summary: "Faturas: {{count}} · {{amount}}",
      accountsMissing:
        "Ainda falta a conta bancária destas faturas. Marque uma e digite o IBAN.",
      payNext: "Pagar a próxima em {{date}}",
      plannedLater: "Previstas para mais tarde: {{count}}",
      enterAccount:
        "{{supplier}} não tem uma conta bancária salva. Digite o IBAN aqui para este pagamento ou salve-o no fornecedor.",
      bankDetails: "Dados bancários e referência",
      moreOptions: "Outra conta, rascunho ou só verificar",
      noOpenBills: "Você não tem faturas de fornecedores em aberto.",
      back: "Voltar",
      billsSection: "Quais faturas você quer pagar?",
      selectCompanyFirst: "Escolha uma empresa para ver as faturas aprovadas.",
      noDueDate: "Sem data de vencimento registrada",
      assignedRun: "Já está no lote de pagamentos {{batchNumber}}",
      creditorIban: "IBAN do fornecedor",
      creditorBic: "BIC do fornecedor",
      remittanceInfo: "Referência do pagamento",
      submitButton: "Criar lote",
      dryRunTitle: "Está tudo certo",
      dryRunMessage:
        "Faturas: {{count}}, total {{total}}. Nada foi salvo ainda. Crie o lote abaixo.",
      idempotentReplay:
        "Foi devolvido o lote existente para esta chave de idempotência.",
      viewBatch: "Abrir lote",
      savedAccount: "Salvo no fornecedor",
      missingAccount: "Falta, digite aqui",
    },
  },
  get: {
    title: "Lote de pagamento",
    titleShort: "Lote de pagamento",
    description:
      "Quais contas são pagas juntas, de qual conta bancária e quem aprovou.",
    success: {
      title: "Lote de pagamento carregado",
      description: "Lote de pagamento carregado",
    },
    fields: {
      batchId: {
        label: "Lote de pagamento",
        description: "O lote em questão.",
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
      giveAccess: "Dar acesso",
      soleApproverBody:
        "Ninguém mais na empresa é proprietário ou administrador. Se uma segunda pessoa deve conferir os pagamentos, dê acesso a um colega.",
      soleApproverTitle: "Você mesmo aprova este lote",
      approvers: "Podem aprovar: {{names}}.",
      currentOpenAmount: "Saldo atual em aberto",
      balanceComparison:
        "Em aberto na preparação: {{before}} · Em aberto agora: {{now}}",
      balanceWarning: "Este lote paga a mais",
      balanceDifference:
        "{{bills}}: o lote tem {{saved}}, mas só faltam {{open}}. São {{difference}} a mais. Cancele o lote e crie de novo com os valores em aberto.",
      createAgain: "Criar de novo com os valores em aberto",
      exportFormatHint: "Formato do arquivo: {{format}}.",
      sepaExportExplanation:
        "Importe esse arquivo no internet banking para cadastrar várias transferências de uma vez.",
      exportAfterApproval: "Podes exportar o ficheiro após a aprovação.",
      back: "Voltar",
      submit: "Mostrar",
      reviewAndApprove: "Conferir e aprovar",
      exportFile: "Obter o arquivo do banco",
      selfApprovalNoticeTitle: "Outra pessoa precisa aprovar",
      selfApprovalNoticeBody:
        "Você criou este lote. Outra pessoa confere e depois você recebe o arquivo para o banco.",
      metricTotal: "Total",
      metricExecutionDate: "Pagar em",
      metricRevision: "Versão",
      detailsSection: "Pagamento",
      debtorName: "Titular da conta",
      debtorIban: "Conta a debitar",
      debtorBic: "BIC",
      preparedBy: "Criado por",
      approvedBy: "Aprovado por",
      approvalNote: "Observação",
      exportedBy: "Arquivo do banco criado por",
      exportSha256: "Checksum do arquivo",
      itemsSection: "Contas deste lote",
      supplier: "Fornecedor",
      billNumber: "Conta",
      creditorIban: "Conta do fornecedor",
      creditorBic: "BIC beneficiário",
      remittanceInfo: "Referência",
      endToEndId: "ID End-to-End",
      amount: "Montante",
      openAtPrep: "Em aberto na preparação",
    },
  },
  approve: {
    title: "Aprovar ou recusar um lote",
    titleShort: "Aprovar",
    description: "Quem aprova deve ser outra pessoa, não quem criou o lote.",
    success: {
      title: "Decisão salva",
      description: "Decisão salva",
    },
    fields: {
      batchId: {
        label: "Lote de pagamento",
        description: "O lote em questão.",
      },
      action: {
        label: "Decisão",
        description:
          "Ao rejeitar ou cancelar, as contas ficam livres para outro lote.",
      },
      expectedRevision: {
        label: "Versão",
        description:
          "A versão que você viu. Se alguém mudou o lote depois, nada é aprovado.",
      },
      note: {
        label: "Observação",
        description: "Opcional. Fica salva com o lote.",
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
      selfApprovalAllowed:
        "Ninguém mais na empresa pode aprovar, então você aprova o próprio lote. Confira de novo os valores e as contas.",
      cancelledBody:
        "Nada foi pago. As faturas estão livres para um lote novo.",
      cancelled: "O lote {{batchNumber}} foi cancelado",
      cancelReasonExample: "Os valores não estão mais certos",
      cancelReason: "Motivo do cancelamento",
      cancelFreesBody:
        "Nada é pago. Depois você pode colocar as faturas em um lote novo.",
      cancelFrees: "Estas faturas ficam livres de novo",
      keepRun: "Manter o lote",
      back: "Voltar",
      submitApprove: "Aprovar",
      submitReject: "Recusar",
      submitCancel: "Cancelar lote",
      makerCheckerNotice:
        "Antes de aprovar, verificamos de novo se cada fatura continua em aberto e aprovada.",
      whoCanApprove: "Quem pode aprovar?",
      selfApprovalBlocked:
        "Você criou este lote, então outra pessoa da empresa precisa aprová-lo.",
      batchSummary: "{{batchNumber}} · Faturas: {{count}} · {{total}}",
      viewBatch: "Voltar ao lote",
      exportNow: "Obter o arquivo do banco",
    },
  },
  export: {
    title: "Obter o arquivo do banco",
    titleShort: "Obter o arquivo do banco",
    description: "Baixe o arquivo para enviar no internet banking.",
    success: {
      title: "O arquivo está pronto",
      description:
        "Envie o arquivo no seu internet banking. Confira lá os IBANs e os valores antes de confirmar.",
    },
    fields: {
      batchId: {
        label: "Lote de pagamento",
        description: "O lote em questão.",
      },
      format: {
        label: "Tipo de arquivo",
        description:
          "Para pagamentos em euro, os bancos aceitam SEPA XML. CSV e JSON servem para qualquer moeda.",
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
      itemCount: "Contas",
      controlSum: "Total",
      sha256: "Resumo SHA-256",
      content: "Conteúdo do ficheiro",
      disclaimer: "Aviso de carregamento bancário",
      exportedAt: "Exportado em",
    },
    widget: {
      back: "Voltar",
      generateButton: "Criar o arquivo",
      downloadButton: "Transferir {{fileName}}",
      copyButton: "Copiar conteúdo",
      copiedButton: "Copiado",
      copyFailedButton: "Falha ao copiar",
      previewButton: "Mostrar o conteúdo do arquivo",
      sha256Label: "Checksum do arquivo",
      fileNameLabel: "Nome do ficheiro",
      formatLabel: "Formato",
      disclaimerTitle: "Nada foi pago ainda",
      nonEurNotice: "SEPA XML só funciona para lotes em euro.",
      viewBatch: "Voltar ao lote",
    },
  },
};
