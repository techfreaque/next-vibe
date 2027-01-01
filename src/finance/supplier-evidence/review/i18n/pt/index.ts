import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  UBL_XML: "Arquivo de nota fiscal eletrônica",
  EMAIL_ATTACHMENT: "Anexo de e-mail",
  PDF_UPLOAD: "Envio de PDF",
  PHOTO_UPLOAD: "Envio de foto",
  MANUAL_INTAKE: "Digitado à mão",

  PENDING_REVIEW: "Para revisar",
  NEEDS_CLARIFICATION: "Dúvida em aberto",
  APPROVED_TO_DRAFT: "Fatura criada",
  REJECTED: "Rejeitado",

  INVOICE: "Fatura",
  CREDIT_NOTE: "Nota de crédito",
  RECEIPT: "Recibo",

  approve_to_draft: "Criar rascunho da conta",
  reject: "Rejeitar",
  save_corrections: "Salvar alterações",

  tags: {
    finance: "Finanças",
    suppliers: "Fornecedores",
    review: "Revisão de documentos",
    ubl: "Fatura UBL",
  },

  provenance: {
    ubl_xml: "Da nota eletrônica",
    vendor_directory_match: "Dos seus contatos",
    manual_correction: "Corrigido à mão",
    extracted_unverified: "Lido automaticamente",
    missing: "Falta",
  },

  reasons: {
    missing_supplier_name: "Nome do fornecedor ausente",
    missing_document_number: "Número do documento ausente",
    missing_issue_date: "Data de emissão ausente",
    missing_total_amount: "Valor total ausente",
    missing_currency: "Moeda ausente",
    missing_lines: "Itens de linha ausentes",
    line_sum_mismatch: "As linhas não somam o valor líquido",
    tax_total_mismatch: "Líquido mais imposto não dá o total",
    payable_total_mismatch: "O valor a pagar não é o total",
    tax_subtotal_mismatch: "Os valores de imposto não batem",
    line_price_mismatch: "Quantidade × preço não bate com a linha",
    buyer_vat_mismatch: "O número fiscal no documento não é o seu",
    unresolved_supplier: "O fornecedor ainda não está nos seus contatos",
    possible_duplicate: "Talvez já esteja nas suas contas",
    low_extraction_confidence: "Alguns campos estavam difíceis de ler",
    invalid_date: "Data do documento inválida",
    invalid_amount: "Valor monetário inválido",
  },

  fields: {
    companyId: "Empresa",
    status: "Status",
    sourceChannel: "Recebido por",
    documentType: "Tipo de documento",
    sourceFilename: "Nome do arquivo",
    sourceMimeType: "Tipo MIME",
    ublXml: "Conteúdo do arquivo XML",
    ublXmlPlaceholder: "Cole o XML aqui",
    supplierName: "Nome do fornecedor",
    supplierVatNumber: "NIF/IVA do fornecedor",
    supplierRegistrationNumber: "Registro do fornecedor",
    supplierIban: "IBAN do fornecedor",
    matchedVendorId: "Fornecedor associado",
    documentNumber: "Número do documento",
    issueDate: "Data de emissão",
    dueDate: "Data de vencimento",
    currency: "Moeda",
    subtotal: "Valor líquido",
    taxAmount: "Imposto",
    totalAmount: "Total",
    extractedLines: "Linhas",
    rawConfidenceHints: "Confiança em cada campo",
    forceDuplicate: "Adicionar mesmo que já esteja aqui",
    reviewId: "Documento",
    action: "Decisão",
    expectedRevision: "Versão",
    correctionReason: "Motivo da alteração",
    resolutionNote: "Observação",
    search: "Pesquisar",
    limit: "Limite",
    problems: "O que conferir",
    datePlaceholder: "2026-12-31",
    lineDescription: "Item",
    quantity: "Quantidade",
    unitPrice: "Preço unitário",
  },

  list: {
    page: "Página",
    title: "Documentos de fornecedores para revisar",
    titleShort: "Para revisar",
    anyStatus: "Qualquer status",
    anyChannel: "Qualquer origem",
    searchPlaceholder: "Fornecedor, número, ficheiro ou valor",
    description:
      "Notas e recibos de fornecedores que precisam de uma olhada antes de virar uma conta a pagar.",
    emptyTitle: "Nada para revisar",
    emptyDescription:
      "Novos documentos de fornecedores chegam aqui. Revise e transforme em conta a pagar com um clique.",
    success: {
      title: "Caixa carregada",
      description: "Itens de revisão carregados com sucesso.",
    },
  },

  intake: {
    fromMail: "Do anexo do e-mail",
    title: "Adicionar uma fatura eletrônica",
    titleShort: "Adicionar fatura eletrônica",
    description:
      "Escolha a fatura eletrónica que o fornecedor enviou. Verifica-a antes de passar a ser uma fatura a pagar.",
    chooseFile: "Escolher fatura eletrónica",
    replaceFile: "Escolher outro arquivo",
    fileHint:
      "XML (XRechnung, Peppol) ou PDF ZUGFeRD. Também pode arrastá-lo para aqui.",
    more: "Sem arquivo? Digite os dados",
    submit: "Ler documento",
    submitting: "Lendo o documento...",
    back: "Voltar à lista",
    openReview: "Conferir agora",
    reusedNotice: "Você já adicionou este arquivo. Aqui está.",
    success: {
      title: "Documento adicionado",
      description: "Confira agora ou mais tarde em “Para revisar”.",
    },
  },

  resolve: {
    documentTitle: "Documento do fornecedor",
    documentTitleShort: "Documento",
    documentDescription:
      "Uma fatura ou recibo de um fornecedor, como foi lido.",
    title: "Conferir documento",
    titleShort: "Conferir",
    description: "Corrija o que estiver errado e crie o rascunho da conta.",
    back: "Voltar à lista",
    problems: "Confira",
    duplicate: "Talvez você já tenha esta conta.",
    openDuplicate: "Abrir a outra conta",
    creditNoteTitle: "É uma nota de crédito, não uma conta a pagar.",
    creditNoteHint:
      "Registre como nota de crédito e depois rejeite aqui com uma breve observação.",
    recordCreditNote: "Registrar nota de crédito",
    linesSection: "Linhas",
    noLines: "Nenhuma linha foi lida. A conta terá uma linha com o total.",
    more: "Mais sobre o fornecedor",
    noteHint: "Necessária ao rejeitar.",
    approveButton: "Criar rascunho da conta",
    saveCorrectionsButton: "Salvar alterações",
    rejectButton: "Rejeitar",
    openCreatedBill: "Abrir conta",
    draftCreatedBanner:
      "O rascunho está pronto. Nada é lançado até você aprovar.",
    rejectedBanner: "Rejeitado. Nenhuma conta foi criada.",
    correctionsSavedBanner: "Alterações salvas.",
    fieldConfidenceSection: "Como o documento foi lido",
    confidenceLabel: "{{percent}}% de certeza",
    originalPayloadSection: "Arquivo original",
    correctionsSection: "Alterações",
    success: {
      title: "Pronto",
      description: "O documento está atualizado.",
    },
  },

  errors: {
    validation: {
      title: "Falha de validação",
      description: "Verifique os campos enviados e tente novamente.",
    },
    network: {
      title: "Erro de rede",
      description: "Não foi possível contatar o servidor.",
    },
    unauthorized: {
      title: "Autenticação necessária",
      description: "Faça login para continuar.",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Você não pode ver os documentos desta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Este documento não existe mais.",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível processar o documento. Tente de novo.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Algo deu errado.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações não salvas.",
    },
    conflict: {
      title: "Conflito",
      description:
        "Alguém alterou este documento nesse meio-tempo. Abra de novo.",
    },
    invalidXml:
      "Este ficheiro não é uma fatura eletrónica legível. Peça ao fornecedor que a envie de novo. ({{detail}})",
    unreadableFile:
      "Não é possível ler este ficheiro. Escolha um XML ou PDF até 2 MB.",
    noInvoiceData:
      "Este ficheiro não tem dados de fatura eletrónica, só imagem ou texto. Peça ao fornecedor uma XRechnung ou ZUGFeRD, ou adicione-o nas faturas de fornecedores.",
    missingPayload: "Escolha um arquivo ou digite os dados.",
    missingResolutionNote:
      "Escreva em poucas palavras por que está rejeitando.",
    missingApprovalFields:
      "Para criar a conta, precisamos de fornecedor, data de emissão, moeda e um total maior que zero.",
    invalidCurrency: "A moeda {{currency}} não é aceita.",
    revisionMismatch:
      "Alguém alterou este documento nesse meio-tempo. Abra de novo.",
    alreadyResolved: "Este documento já foi concluído.",
  },
};
