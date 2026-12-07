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
      POSTED: "Lançada",
      REVERSED: "Estornada",
    },
    offsetSide: {
      RECEIVABLE: "A receber (AR)",
      PAYABLE: "A pagar (AP)",
    },
    postAction: {
      POST: "Lançar compensação no razão",
      REVERSE: "Estornar compensação lançada",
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
      "A soma das alocações a receber deve igualar a soma das alocações a pagar e ser superior a zero.",
    emptyAllocations:
      "Selecione pelo menos uma fatura de cliente em aberto e uma fatura de fornecedor aprovada.",
    duplicateDocument:
      "Cada documento só pode constar uma vez por compensação.",
    invalidAllocationAmount:
      "Cada valor alocado deve ser um número inteiro positivo em cêntimos.",
    mixedCurrency:
      "Todos os documentos devem ter a mesma moeda que a compensação.",
    overAllocation:
      "O valor alocado excede o saldo em aberto atual de {{documentNumber}}.",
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
    title: "Compensação mútua AR/AP",
    titleShort: "Compensação AR/AP",
    description:
      "Visualize saldos bilaterais elegíveis, crie rascunhos equilibrados, lance no razão geral e reveja minutas de aviso.",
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
        placeholder: "EUR",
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
      createOffset: "Criar compensação",
      allStatuses: "Todos os estados",
      eligibleHeading: "Contrapartes bilaterais elegíveis",
      eligibleSubtitle:
        "Contrapartes com faturas de clientes em aberto (AR) e faturas de fornecedores aprovadas (AP) na mesma moeda.",
      noEligibleTitle: "Sem saldos bilaterais elegíveis",
      noEligibleMessage:
        "As contrapartes surgem aqui quando têm faturas AR e AP abertas na mesma moeda.",
      openReceivables: "AR aberto",
      openPayables: "AP aberto",
      maxOffsettable: "Máx. compensável",
      documentsSummary: "{{arCount}} AR · {{apCount}} AP",
      createFromCounterparty: "Criar compensação",
      offsetsHeading: "Compensações mútuas",
      emptyTitle: "Sem compensações",
      emptyMessage:
        "Crie uma compensação equilibrada a partir de uma contraparte elegível ou introduza as alocações.",
      postAction: "Lançar",
      reverseAction: "Estornar",
      viewNotice: "Aviso",
      hideNotice: "Ocultar aviso",
      downloadNotice: "Descarregar aviso (.md)",
      allocationsCount: "{{count}} alocações",
      offsetDateLabel: "Data: {{date}}",
      noticeTitle: "Minuta de aviso de compensação bilateral",
      pageInfo: "Página {{page}} de {{total}}",
      previous: "Anterior",
      next: "Seguinte",
    },
  },
  create: {
    title: "Criar compensação AR/AP",
    titleShort: "Criar compensação",
    description:
      "Cria um rascunho equilibrado entre faturas a receber e a pagar em aberto da mesma contraparte.",
    success: {
      title: "Rascunho de compensação criado",
      description: "Rascunho equilibrado guardado e pronto a lançar.",
    },
    fields: {
      companyId: {
        label: "Empresa",
        description: "Empresa que cria a compensação.",
      },
      counterpartyName: {
        label: "Nome da contraparte",
        description: "Designação da contraparte.",
        placeholder: "Danube Partner Lda.",
      },
      counterpartyTaxId: {
        label: "NIF / IVA da contraparte",
        description: "Identificador fiscal opcional.",
        placeholder: "PT123456789",
      },
      currency: {
        label: "Moeda",
        description: "Código ISO de 3 letras comum aos documentos.",
        placeholder: "EUR",
      },
      offsetDate: {
        label: "Data da compensação",
        description: "Data contabilística efetiva (AAAA-MM-DD).",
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
        label: "Referência do aviso escrito",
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
      selectCandidate: "Selecionar contraparte elegível",
      selectCandidateHint:
        "Escolha uma contraparte para preencher faturas AR e AP abertas.",
      receivablesSection: "Faturas a receber (AR)",
      payablesSection: "Faturas a pagar (AP)",
      openLabel: "Aberto: {{amount}}",
      allocateLabel: "Valor a compensar",
      arTotalLabel: "Total AR",
      apTotalLabel: "Total AP",
      differenceLabel: "Diferença",
      balancedBadge: "Equilibrado",
      unbalancedBadge: "Desequilibrado",
      autoBalance: "Equilibrar automaticamente",
      submitDraft: "Guardar rascunho",
      postNow: "Lançar agora",
      backToList: "Ver todas as compensações",
      noOpenDocs: "Selecione uma empresa com faturas AR e AP em aberto.",
    },
  },
  post: {
    title: "Lançar ou estornar compensação",
    titleShort: "Lançar / Estornar",
    description:
      "Lança atomicamente um rascunho no razão geral ou estorna uma compensação lançada.",
    success: {
      title: "Compensação atualizada",
      description:
        "Lançamentos contabilísticos e saldos em aberto atualizados.",
    },
    fields: {
      offsetId: {
        label: "Compensação mútua",
        description: "ID da compensação a processar.",
      },
      action: {
        label: "Ação",
        description: "POST para lançar ou REVERSE para estornar.",
      },
      idempotencyKey: {
        label: "Chave de idempotência",
        description: "Chave opcional para repetições seguras.",
        placeholder: "post-offset-001",
      },
      reversalDate: {
        label: "Data de estorno",
        description: "Data opcional AAAA-MM-DD para o estorno.",
        placeholder: "2026-12-08",
      },
      reversalReason: {
        label: "Motivo do estorno",
        description: "Nota opcional registada no estorno.",
        placeholder: "Contraparte contestou a alocação",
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
      submitPost: "Lançar compensação no razão",
      submitReverse: "Estornar compensação",
      glNotice:
        "O lançamento cria movimentos equilibrados que reduzem AR e AP igualmente com saldo zero na conta de compensação.",
      viewList: "Voltar às compensações",
      postedSummary: "{{offsetNumber}} · {{status}} · {{total}}",
    },
  },
};
