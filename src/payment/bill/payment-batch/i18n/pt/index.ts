import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  remind: {
    names: "Avisados",
    success: "Lembrete",
    already: "Já houve um lembrete hoje.",
    sent: "Lembrete enviado para: {{names}}",
    description:
      "Quem pode aprovar o lote recebe uma notificação no aplicativo, no máximo uma vez por dia.",
    titleShort: "Lembrar no app",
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
      EXPORTED: "Arquivo do banco criado",
      CANCELLED: "Cancelado",
      PAID: "Pago",
    },
    approvalAction: {
      approve: "Aprovar",
      reject: "Devolver",
      cancel: "Cancelar lote",
      submit: "Enviar para aprovação",
      update: "Atualizar o lote",
      paid: "Marcar como pago",
    },
    exportFormat: {
      sepa_pain001: "Arquivo bancário para transferências (SEPA XML)",
      csv: "Resumo de pagamentos CSV",
      json: "Resumo de pagamentos JSON",
    },
  },
  errors: {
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
    mixedCurrencies:
      "Pague faturas em {{first}} e {{other}} em lotes separados.",
    missingDebtorIban:
      "Falta a conta de onde pagar. Salve seu IBAN na empresa, em “Configurações de pagamento”.",
    invalidDebtorIban:
      "Seu IBAN {{iban}} não é válido. Confira se há erro de digitação.",
    invalidDebtorBic: "O BIC ordenante {{bic}} é inválido.",
    invalidCreditorIban:
      "O IBAN {{iban}} do fornecedor na fatura {{billNumber}} não é válido. Confira a digitação.",
    invalidCreditorBic:
      "O BIC beneficiário {{bic}} para a fatura {{billNumber}} é inválido.",
    selfApprovalForbidden:
      "Você criou este lote, então outra pessoa da empresa precisa aprová-lo.",
    staleRevision:
      "Alguém alterou este lote nesse meio-tempo. Recarregue a página e confira de novo.",
    invalidStatusTransition: "Não é possível neste estado: {{status}}.",
    exportRequiresApproved:
      "O arquivo do banco fica disponível após a aprovação. Estado atual: {{status}}.",
    sepaRequiresEur:
      "O arquivo bancário (SEPA) só funciona em euros. Para {{currency}}, escolha CSV ou JSON.",
    invalidExecutionDate:
      "Escolha o dia em que o banco deve enviar o dinheiro.",
    solveFirst: "Resolva isto primeiro. {{bills}}",
    nothingLeft: "Nenhuma destas faturas pode mais ser paga. Cancele o lote.",
    paidInFuture:
      "Esse dia ainda não chegou. Escolha o dia em que o banco pagou.",
    notBooked:
      "Não foi possível marcar {{bill}} como paga: {{reason}} As faturas anteriores já constam. Pressione de novo para continuar.",
  },
  list: {
    title: "Lotes de pagamento",
    titleShort: "Lotes de pagamento",
    description:
      "Pague várias faturas de fornecedores com um só arquivo do banco. Antes, uma segunda pessoa aprova. Se você trabalha sozinho, você mesmo aprova.",
    success: {
      title: "Lotes de pagamentos carregados",
      description: "Lotes de pagamentos obtidos com sucesso.",
    },
    fields: {
      billIds: {
        label: "Faturas",
        description: "Só lotes que vão pagar uma destas faturas",
      },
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
    search: {
      label: "Buscar",
      placeholder: "Fornecedor, fatura ou número do lote",
      description:
        "Encontra lotes por fornecedor, número da fatura ou número do lote.",
    },
  },
  create: {
    title: "Novo lote de pagamento",
    titleShort: "Novo lote de pagamento",
    description:
      "Escolha as faturas que quer pagar juntas. Uma segunda pessoa aprova o lote. Se você trabalha sozinho, você mesmo aprova. Depois você baixa o arquivo do banco.",
    success: {
      title: "Lote salvo",
      description: "Nada foi pago ainda. O lote mostra o próximo passo.",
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
      batchId: {
        label: "Alterar este lote",
        description:
          "Altera um lote existente em vez de criar outro. Um lote aprovado precisará de nova aprovação.",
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
      alsoPayable: "Também pode pagar: {{count}}",
      moreOptions: "Pagar de outra conta",
      noOpenBills: "Você não tem faturas de fornecedores em aberto.",
      back: "Voltar",
      billsSection: "Quais faturas você quer pagar?",
      selectCompanyFirst: "Escolha uma empresa para ver as faturas aprovadas.",
      noDueDate: "Sem data de vencimento registrada",
      remittanceInfo: "Referência do pagamento",
      submitButton: "Enviar para aprovação",
      dryRunTitle: "Está tudo certo. Nada foi salvo ainda.",
      dryRunMessage: "Faturas: {{count}}, total {{total}}.",
      idempotentReplay:
        "Foi devolvido o lote existente para esta chave de idempotência.",
      viewBatch: "Abrir lote",
      saveDraft: "Salvar rascunho",
      checkOnly: "Só conferir",
      editTitle: "Alterar o lote",
      solveFirst: "Resolver antes: {{count}}",
      solveFirstHint: "Assim que resolver, estas faturas podem entrar no lote.",
      inRun: "Já em um lote: {{count}}",
      purpose: "Alterar referência",
      tickedInRun: "Já em outro lote, por isso fora deste: {{count}}",
      tickedUnknown:
        "Faturas marcadas que não podem ser pagas aqui: {{count}}. Estão pagas, ainda sem aprovação ou são de outra empresa.",
      tickedNone: "Nenhuma das faturas marcadas sobra para este lote.",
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
      discount: "Desconto",
      discountUntil: "Desconto até",
      discountNote: "{{amount}} de desconto deduzido, válido até {{date}}",
      balanceComparison:
        "Em aberto na preparação: {{before}} · Em aberto agora: {{now}}",
      createAgain: "Criar de novo com os valores em aberto",
      exportFormatHint: "Formato do arquivo: {{format}}.",
      back: "Voltar",
      submit: "Mostrar",
      reviewAndApprove: "Conferir e aprovar",
      exportFile: "Obter o arquivo do banco",
      selfApprovalNoticeTitle: "Outra pessoa precisa aprovar",
      selfApprovalNoticeBody:
        "Você criou este lote. Outra pessoa confere e depois você recebe o arquivo para o banco.",
      metricTotal: "Total",
      metricExecutionDate: "Pagar em",
      detailsSection: "Pagamento",
      debtorName: "Titular da conta",
      debtorIban: "Conta a debitar",
      debtorBic: "BIC",
      preparedBy: "Criado por",
      approvedBy: "Aprovado por",
      approvalNote: "Observação",
      exportedBy: "Arquivo do banco criado por",
      itemsSection: "Contas deste lote",
      supplier: "Fornecedor",
      billNumber: "Conta",
      creditorIban: "Conta do fornecedor",
      creditorBic: "BIC beneficiário",
      remittanceInfo: "Referência",
      endToEndId: "ID End-to-End",
      amount: "Montante",
      openAtPrep: "Em aberto na preparação",
      edit: "Editar",
      cancel: "Cancelar lote",
      problemsTitle: "Resolva isto primeiro",
      problemsBody:
        "Enquanto algo não estiver certo, nenhum dinheiro sai com este lote.",
      updateHint:
        "A atualização usa as contas e valores em aberto de hoje. Faturas pagas saem do lote.",
      draftTitle: "Isto é um rascunho",
      draftBody: "Ninguém foi chamado a aprová-lo ainda.",
      returnedTitle: "{{name}} devolveu este lote",
      returnedBody: "Altere o necessário e envie de novo.",
      approveTitle: "Este lote espera a sua aprovação",
      approveBody: "Compare valores e contas com as faturas.",
      waitingTitle: "Aguarda aprovação",
      approvedTitle: "Aprovado. Agora pegue o arquivo para o banco",
      approvedBody:
        "Você o envia no internet banking. O dinheiro só sai quando você confirma lá.",
      exportedTitle: "Envie o arquivo ao seu banco",
      exportedBody:
        "Quando o banco pagar, marque o lote como pago aqui. Se você conciliar os lançamentos do banco, ele muda para “Pago” sozinho.",
      paidTitle: "Todas as faturas deste lote estão pagas",
      cancelledTitle: "Este lote está cancelado",
      cancelledBody: "As faturas estão livres para um novo lote.",
      fileAgain: "Pegar o arquivo de novo",
      returnedBy: "Devolvido por",
      paidOn: "Pago em",
      paidTitleOn: "Desde {{date}}, todas as faturas deste lote estão pagas",
      draftSoleBody:
        "Só você pode aprovar aqui, então faz os dois passos: pedir a aprovação e depois conferir e aprovar.",
      cancelledSettled:
        "Todas as faturas dele foram quitadas de outra forma. Não resta nada a pagar.",
    },
  },
  approve: {
    title: "Conferir e aprovar",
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
          "Devolver faz o lote voltar a rascunho. Cancelar libera as faturas.",
      },
      expectedRevision: {
        label: "Versão",
        description:
          "A versão que você viu. Se alguém mudou o lote depois, nada é aprovado.",
      },
      note: {
        label: "Observação",
        description: "Opcional. Fica salva com o lote.",
        placeholder: "O que você conferiu ou o que precisa mudar",
      },
      paidOn: {
        label: "Pago em",
        description: "O dia em que o banco enviou o dinheiro.",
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
      submitReject: "Devolver",
      submitCancel: "Cancelar lote",
      makerCheckerNotice:
        "Antes de aprovar, verificamos de novo se cada fatura continua em aberto e aprovada.",
      whoCanApprove: "Quem pode aprovar?",
      selfApprovalBlocked:
        "Você criou este lote, então outra pessoa da empresa precisa aprová-lo.",
      batchSummary: "{{batchNumber}} · Faturas: {{count}} · {{total}}",
      viewBatch: "Voltar ao lote",
      exportNow: "Obter o arquivo do banco",
      paidBody: "Cada fatura deste lote é lançada como paga pela sua conta.",
      cancelExported:
        "Cancele só se nunca enviou o arquivo. Se o banco já o tem, o dinheiro sai mesmo assim.",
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
  payDay: {
    over: "O dia {{day}} já passou. O banco só paga a partir de hoje.",
    moved: "O dia {{day}} já passou, por isso a data agora é hoje.",
    short: "O dia já passou",
  },
  fileAgain: {
    title: "Este arquivo já foi criado antes",
    body: "Se o banco já tem o arquivo, não o envie de novo. Ele pagaria duas vezes.",
  },
  inRun: {
    open: "Esta fatura está no lote {{batchNumber}}. Para pagá-la de outra forma, tire-a primeiro desse lote.",
    atBank:
      "O arquivo do banco do lote {{batchNumber}} com esta fatura já foi criado. Registre o lote como pago. Se o arquivo nunca foi enviado ao banco, cancele o lote primeiro.",
    label: "No lote {{batchNumber}}",
    lowers:
      "Esta fatura está no lote {{batchNumber}}. Depois de contabilizado, o lote paga só o que ainda está em aberto. Se não sobrar nada, a fatura sai do lote.",
    approveAgain:
      "O lote já está aprovado. Como o valor muda, alguém precisa aprová-lo de novo.",
    creditAtBank:
      "O arquivo do banco do lote {{batchNumber}} já paga esta fatura inteira. O crédito não muda isso: fica livre para outra fatura deste fornecedor ou um reembolso.",
    bank: "Esta fatura também está no lote {{batchNumber}}, que nenhum banco recebeu ainda. O extrato mostra que esse dinheiro já saiu. Ao salvar, o lote paga só o que ainda está em aberto. Se não sobrar nada, a fatura sai do lote.",
    bankPaid:
      "O lote {{batchNumber}} paga esta fatura e o arquivo do banco já foi criado. Esta linha é esse pagamento.",
    add: "Pôr em um lote",
  },
  problems: {
    otherRun: "Já está no lote {{batchNumber}}.",
    paid: "Já foi paga.",
    alreadyPaid: "Já paga, segundo o recibo.",
    held: "Em espera.",
    notApproved: "A fatura ainda não foi aprovada.",
    noAccount: "Falta a conta bancária.",
    invalidAccount: "O IBAN não é válido.",
    ownAccount: "Esta é a sua própria conta.",
    sharedAccount: "Mesma conta de {{names}}.",
    newAccount: "O fornecedor tem outra conta agora.",
    unsavedAccount: "Esta conta não está guardada no fornecedor.",
    unreviewedAccount: "A conta mudou e ninguém a conferiu.",
    discountOver:
      "O desconto de {{discount}} terminou em {{until}}. Atualize o lote para pagar o valor total.",
    tooMuch: "Paga {{tooMuch}} a mais. Em aberto: {{open}}.",
    bankClosed:
      "Os bancos não funcionam em {{day}}. O dinheiro só sai em {{payBy}}.",
    late: "Vence em {{due}}, mas o lote só paga em {{day}}.",
    overdue: "Venceu em {{due}}. O dinheiro sai no mínimo em {{day}}.",
    discountMissed:
      "O desconto de {{discount}} vale até {{until}}. Com este dia de pagamento você o perde.",
    discountLost:
      "O desconto de {{discount}} valia até {{until}}. Agora a fatura custa o valor total.",
    discountUnused:
      "Paga o valor total, embora você ainda tenha {{discount}} de desconto até {{until}}.",
    partOnly: "Paga {{amount}} de {{open}}. O resto fica em aberto.",
    duplicate:
      "Parece a fatura {{otherBill}}. Compare as duas para não pagar duas vezes.",
    sharedConfirmed:
      "Mesma conta de {{names}}. {{confirmedBy}} confirmou isso em {{confirmedOn}}.",
    sharedConfirmedUnknown:
      "Mesma conta de {{names}}. Foi confirmado, mas não consta por quem.",
    warnings: "Vale conferir",
    lookAt: "Vale conferir: {{count}}",
    lookAtNote: "Você pode salvar o lote mesmo assim. Nada foi salvo ainda.",
    leftOut:
      "Faturas vencidas fora deste lote: {{count}}. O que falta está logo acima.",
    accepted: "Confirmado por {{name}} em {{day}}.",
    acceptedNow: "Registado com o seu nome.",
    solve: {
      accept: "Está certo",
      day: "Mudar o dia",
      payOn: "Pagar em {{day}}",
      edit: "Alterar o pagamento",
      otherBill: "Abrir a outra fatura",
      addAccount: "Adicionar conta",
      account: "Conferir conta",
      audit: "Conferir a mudança",
      bill: "Abrir fatura",
      run: "Abrir o lote",
      schedule: "Alterar pagamento",
      update: "Atualizar o lote",
    },
  },
};
