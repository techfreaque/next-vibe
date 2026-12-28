import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pagamento",
    offsetting: "compensacao",
    ar: "contas-a-receber",
    ap: "contas-a-pagar",
    netting: "compensacao-bilateral",
  },
  disclaimer:
    "Minuta de aviso de compensação bilateral - verifique as condições legais e assinaturas com assessoria jurídica ou contábil.",
  enums: {
    offsetStatus: {
      DRAFT: "Rascunho",
      POSTED: "Contabilizada",
      REVERSED: "Desfeita",
    },
    offsetSide: {
      RECEIVABLE: "A receber (AR)",
      PAYABLE: "A pagar (AP)",
    },
    postAction: {
      POST: "Contabilizar",
      REVERSE: "Desfazer",
    },
  },
  errors: {
    validation: {
      title: "Erro de validação",
      description: "Verifique os dados da compensação e tente novamente.",
    },
    unauthorized: {
      title: "Não autenticado",
      description: "Inicie sessão para gerir compensações AR/AP.",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Não tem permissão para as compensações desta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description:
        "A compensação ou o documento solicitado não foi encontrado.",
    },
    conflict: {
      title: "Conflito",
      description: "A compensação não pode ser processada no estado atual.",
    },
    network: {
      title: "Erro de rede",
      description: "Não foi possível contactar o servidor. Tente novamente.",
    },
    server: {
      title: "Erro do servidor",
      description: "Ocorreu um erro inesperado ao processar a compensação.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Ocorreu um erro inesperado.",
    },
    unsavedChanges: {
      title: "Alterações não guardadas",
      description: "Guarde ou descarte as alterações antes de sair.",
    },
    unbalancedAllocations:
      "Os dois lados devem ser iguais e maiores que zero. Altere os valores ou use a sugestão.",
    emptyAllocations: "Informe um valor em pelo menos uma fatura de cada lado.",
    duplicateDocument:
      "Cada documento só pode constar uma vez por compensação.",
    invalidAllocationAmount:
      "Cada valor alocado deve ser um número inteiro positivo em cêntimos.",
    mixedCurrency:
      "Todos os documentos devem ter a mesma moeda que a compensação.",
    overAllocation:
      "O valor é maior que o saldo em aberto de {{documentNumber}}.",
    invalidCurrency: "A moeda deve ser um código ISO de 3 letras maiúsculas.",
    invalidDate: "A data deve estar no formato válido AAAA-MM-DD.",
    invalidReversalDate:
      "A data de estorno deve ser igual ou posterior à data da compensação.",
    documentUnavailable:
      "Um ou mais documentos selecionados já não estão em aberto.",
    controlAccountMissing:
      "São necessárias contas de controlo AR e AP ativas para esta empresa.",
    controlAccountInvalid:
      "A conta de controlo AR ou AP selecionada é inválida.",
    periodClosed:
      "Não existe período contabilístico aberto para a data solicitada.",
    idempotencyConflict:
      "Esta chave de idempotência já foi usada noutra compensação.",
    alreadyPosted: "Esta compensação já foi lançada.",
    alreadyReversed: "Esta compensação já foi estornada.",
    notPosted: "Apenas compensações lançadas podem ser estornadas.",
    settlementPostingFailed:
      "Não foi possível lançar os lançamentos equilibrados da compensação.",
    settlementReversalFailed:
      "Não foi possível estornar os lançamentos da compensação.",
    bankMatchedSettlement:
      "Um lançamento de liquidação está conciliado com um extrato bancário e não pode ser estornado.",
  },
  list: {
    title: "Compensar faturas a receber e a pagar",
    titleShort: "Compensação",
    description:
      "Se um cliente também é seu fornecedor, compense os dois lados e pague só a diferença.",
    success: {
      title: "Compensações carregadas",
      description: "Contrapartes elegíveis e compensações obtidas.",
    },
    fields: {
      companyId: {
        label: "Empresa",
        description: "Empresa para consultar contrapartes e compensações.",
      },
      status: {
        label: "Estado",
        description: "Filtrar compensações por estado.",
        placeholder: "Todos os estados",
      },
      currency: {
        label: "Moeda",
        description: "Filtro opcional de moeda ISO de 3 letras.",
        placeholder: "Todas as moedas",
      },
      page: {
        label: "Página",
        description: "Número da página de resultados.",
      },
      pageSize: {
        label: "Itens por página",
        description: "Número de compensações por página.",
      },
    },
    response: {
      totalCount: "Total de compensações",
      selectedCompanyId: "ID da empresa",
      selectedCompanyName: "Empresa",
      eligibleCounterparties: "Contrapartes bilaterais elegíveis",
      offsets: "Compensações mútuas",
      offsetNumber: "Número da compensação",
      counterpartyName: "Contraparte",
      counterpartyTaxId: "NIF / IVA",
      currency: "Moeda",
      offsetDate: "Data da compensação",
      totalOffsetCents: "Total compensado (cêntimos)",
      totalOffsetFormatted: "Total compensado",
      status: "Estado",
      writtenNoticeReference: "Referência do aviso",
      notes: "Notas",
      journalEntryId: "Lançamento principal GL",
      reversalJournalEntryId: "Lançamento de estorno GL",
      postedAt: "Lançada em",
      reversedAt: "Estornada em",
      createdAt: "Criada em",
      documentNumber: "Documento",
      side: "Lado",
      allocatedCents: "Alocado (cêntimos)",
      allocatedFormatted: "Alocado",
      openBeforeCents: "Aberto antes (cêntimos)",
      openBeforeFormatted: "Aberto antes",
      receivableOpenCents: "AR aberto (cêntimos)",
      payableOpenCents: "AP aberto (cêntimos)",
      maxOffsettableCents: "Máx. compensável (cêntimos)",
    },
    widget: {
      createOffset: "Nova compensação",
      allStatuses: "Todas",
      eligibleHeading: "Um deve ao outro",
      eligibleSubtitle:
        "Faturas suas ainda não recebidas e faturas deles ainda não pagas, na mesma moeda.",
      noEligibleTitle: "Nada a compensar",
      noEligibleMessage:
        "Uma empresa aparece aqui quando ela lhe deve uma fatura e você deve outra a ela na mesma moeda.",
      openReceivables: "Devem a você",
      openPayables: "Você deve",
      maxOffsettable: "Pode ser compensado",
      documentsSummary: "Emitidas: {{arCount}}, recebidas: {{apCount}}",
      createFromCounterparty: "Compensar",
      offsetsHeading: "Suas compensações",
      emptyTitle: "Ainda não há compensações",
      emptyMessage: "Escolha uma empresa acima para criar a primeira.",
      postAction: "Contabilizar",
      reverseAction: "Desfazer",
      viewNotice: "Ver carta",
      hideNotice: "Ocultar carta",
      downloadNotice: "Baixar carta",
      allocationsCount: "Faturas: {{count}}",
      offsetDateLabel: "{{date}}",
      noticeTitle: "Rascunho da carta para a outra empresa",
      pageInfo: "Página {{page}} de {{total}}",
      previous: "Anterior",
      next: "Seguinte",
    },
  },
  create: {
    title: "Nova compensação",
    titleShort: "Nova compensação",
    description:
      "Escolha quais faturas se compensam. Nada é contabilizado até você confirmar o rascunho.",
    success: {
      title: "Rascunho salvo",
      description: "Rascunho equilibrado guardado e pronto a lançar.",
    },
    fields: {
      companyId: {
        label: "Empresa",
        description: "Empresa que cria a compensação.",
      },
      counterpartyName: {
        label: "Nome na carta",
        description: "Designação da contraparte.",
        placeholder: "Danube Partner Lda.",
      },
      counterpartyTaxId: {
        label: "Número fiscal deles",
        description: "Identificador fiscal opcional.",
        placeholder: "PT123456789",
      },
      currency: {
        label: "Moeda",
        description: "Código ISO de 3 letras comum aos documentos.",
        placeholder: "EUR",
      },
      offsetDate: {
        label: "Data",
        description: "A compensação é contabilizada nesta data.",
        placeholder: "2026-12-07",
      },
      arAccountId: {
        label: "Conta de controlo AR",
        description: "ID opcional da conta a receber.",
      },
      apAccountId: {
        label: "Conta de controlo AP",
        description: "ID opcional da conta a pagar.",
      },
      writtenNoticeReference: {
        label: "Número do acordo ou da carta",
        description: "Referência opcional de contrato ou acordo.",
        placeholder: "NET-2026-01",
      },
      notes: {
        label: "Notas",
        description: "Nota contabilística interna opcional.",
        placeholder: "Compensação bilateral por acordo",
      },
      idempotencyKey: {
        label: "Chave de idempotência",
        description: "Chave única opcional para evitar duplicados.",
        placeholder: "offset-2026-12-07-a",
      },
      receivableAllocations: {
        label: "Alocações a receber (AR)",
        description: "Faturas de clientes abertas e valores em cêntimos.",
      },
      payableAllocations: {
        label: "Alocações a pagar (AP)",
        description: "Faturas de fornecedores aprovadas e valores em cêntimos.",
      },
    },
    response: {
      id: "ID compensação",
      offsetNumber: "Número da compensação",
      status: "Estado",
      totalOffsetCents: "Total compensado (cêntimos)",
      totalOffsetFormatted: "Total compensado",
      idempotentReplay: "Repetição idempotente",
    },
    widget: {
      back: "Voltar",
      selectCandidate: "Com quem você compensa?",
      selectCandidateHint:
        "Escolha uma contraparte para preencher faturas AR e AP abertas.",
      receivablesSection: "Devem a você",
      payablesSection: "Você deve",
      openLabel: "Em aberto: {{amount}}",
      allocateLabel: "Valor a compensar",
      arTotalLabel: "Das suas faturas emitidas",
      apTotalLabel: "Das faturas deles",
      differenceLabel: "Diferença",
      balancedBadge: "Os dois lados batem",
      unbalancedBadge: "Os dois lados devem ser iguais",
      autoBalance: "Sugerir valores",
      submitDraft: "Salvar rascunho",
      postNow: "Contabilizar agora",
      backToList: "Ver todas as compensações",
      noOpenDocs: "Selecione uma empresa com faturas AR e AP em aberto.",
      more: "Carta e notas",
    },
  },
  post: {
    title: "Contabilizar ou desfazer uma compensação",
    titleShort: "Contabilizar ou desfazer",
    description:
      "Ao contabilizar, os valores escolhidos ficam pagos nos dois lados. Ao desfazer, voltam a ficar em aberto.",
    success: {
      title: "Pronto",
      description:
        "Lançamentos contabilísticos e saldos em aberto atualizados.",
    },
    fields: {
      offsetId: {
        label: "Compensação",
        description: "ID da compensação a processar.",
      },
      action: {
        label: "O que você quer fazer?",
        description: "POST para lançar ou REVERSE para estornar.",
      },
      idempotencyKey: {
        label: "Chave de idempotência",
        description: "Chave opcional para repetições seguras.",
        placeholder: "post-offset-001",
      },
      reversalDate: {
        label: "Desfazer na data",
        description: "Em branco: o dia da compensação.",
        placeholder: "Dia da compensação",
      },
      reversalReason: {
        label: "Motivo",
        description: "Nota opcional registada no estorno.",
        placeholder: "ex.: fatura errada escolhida",
      },
    },
    response: {
      id: "ID compensação",
      offsetNumber: "Número da compensação",
      status: "Estado",
      totalOffsetCents: "Total compensado (cêntimos)",
      totalOffsetFormatted: "Total compensado",
      journalEntryId: "Lançamento principal GL",
      reversalJournalEntryId: "Lançamento de estorno GL",
      settlementJournalEntryIds: "Lançamentos de liquidação GL",
      reversalJournalEntryIds: "Lançamentos de estorno GL",
      idempotentReplay: "Repetição idempotente",
    },
    widget: {
      back: "Voltar",
      submitPost: "Contabilizar",
      submitReverse: "Desfazer compensação",
      glNotice:
        "O lançamento cria movimentos equilibrados que reduzem AR e AP igualmente com saldo zero na conta de compensação.",
      viewList: "Todas as compensações",
      postedSummary: "{{offsetNumber}} · {{status}} · {{total}}",
    },
  },
};
