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

  approve_to_draft: "Aprovar para fatura rascunho",
  reject: "Rejeitar documento",
  save_corrections: "Salvar correções",

  tags: {
    finance: "Finanças",
    suppliers: "Fornecedores",
    review: "Revisão de documentos",
    ubl: "Fatura UBL",
  },

  provenance: {
    ubl_xml: "UBL XML",
    vendor_directory_match: "Cadastro de fornecedores",
    manual_correction: "Correção manual",
    extracted_unverified: "Extração não verificada",
    missing: "Ausente",
  },

  reasons: {
    missing_supplier_name: "Nome do fornecedor ausente",
    missing_document_number: "Número do documento ausente",
    missing_issue_date: "Data de emissão ausente",
    missing_total_amount: "Valor total ausente",
    missing_currency: "Moeda ausente",
    missing_lines: "Itens de linha ausentes",
    line_sum_mismatch: "A soma das linhas não corresponde ao subtotal",
    tax_total_mismatch: "Subtotal + imposto não corresponde ao total",
    payable_total_mismatch: "Divergência no valor a pagar",
    tax_subtotal_mismatch: "Divergência nos subtotais de imposto",
    line_price_mismatch: "Divergência quantidade × preço unitário",
    buyer_vat_mismatch: "NIF/IVA do comprador não corresponde à empresa",
    unresolved_supplier: "Fornecedor não encontrado no cadastro",
    possible_duplicate: "Possível fatura duplicada detectada",
    low_extraction_confidence: "Baixa confiança de extração",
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
    ublXml: "Conteúdo XML UBL 2.1",
    ublXmlPlaceholder:
      "Cole o XML UBL 2.1 Invoice ou CreditNote ou envie um arquivo .xml...",
    supplierName: "Nome do fornecedor",
    supplierVatNumber: "NIF/IVA do fornecedor",
    supplierRegistrationNumber: "Registro do fornecedor",
    supplierIban: "IBAN do fornecedor",
    matchedVendorId: "Fornecedor associado",
    documentNumber: "Número do documento",
    issueDate: "Data de emissão",
    dueDate: "Data de vencimento",
    currency: "Moeda",
    subtotal: "Subtotal (líquido)",
    taxAmount: "Valor do imposto",
    totalAmount: "Valor total (bruto)",
    extractedLines: "Linhas (JSON)",
    rawConfidenceHints: "Dicas de confiança (JSON)",
    forceDuplicate: "Permitir duplicata",
    reviewId: "Item de revisão",
    action: "Ação de revisão",
    expectedRevision: "Revisão esperada",
    correctionReason: "Motivo da correção",
    resolutionNote: "Nota de resolução",
    search: "Pesquisar",
    limit: "Limite",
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
    intakeAction: "Adicionar documento",
    reviewAction: "Revisar",
    openBill: "Abrir fatura rascunho",
    refresh: "Aplicar filtros",
    selectCompany: "Escolha uma empresa para ver os documentos para revisar.",
    emptyTitle: "Nada para revisar",
    emptyDescription:
      "Novos documentos de fornecedores chegam aqui. Revise e transforme em conta a pagar com um clique.",
    loading: "Carregando caixa de revisão...",
    confidenceLabel: "Confiança: {{percent}}%",
    duplicateAlert: "Possível duplicata de {{count}} fatura(s) existente(s)",
    revisionLabel: "Rev {{revision}}",
    sha256Label: "SHA-256: {{digest}}",
    stats: {
      pending: "Para revisar",
      clarification: "Dúvida em aberto",
      approved: "Fatura criada",
      rejected: "Rejeitados",
    },
    success: {
      title: "Caixa carregada",
      description: "Itens de revisão carregados com sucesso.",
    },
  },

  intake: {
    title: "Adicionar documento de fornecedor",
    titleShort: "Adicionar documento",
    description:
      "Envie uma fatura UBL 2.1 XML ou documento extraído incerto para a caixa de revisão contábil.",
    uploadXml: "Enviar arquivo UBL .xml",
    uploadReady: "{{filename}} carregado ({{bytes}} bytes)",
    submit: "Enviar para revisão",
    submitting: "Analisando documento...",
    back: "Voltar à caixa",
    openReview: "Abrir item de revisão",
    reusedNotice:
      "Documento idêntico (mesmo SHA-256) já na fila — retornando item existente.",
    success: {
      title: "Documento enviado para revisão",
      description:
        "Documento analisado, pontuado e adicionado à caixa de revisão.",
    },
  },

  resolve: {
    title: "Revisar e resolver documento de fornecedor",
    titleShort: "Resolver revisão",
    description:
      "Inspecione confiança por campo, procedência, alertas e XML original antes de salvar correções, rejeitar ou aprovar para rascunho.",
    back: "Voltar à caixa",
    fieldConfidenceSection: "Confiança e procedência por campo",
    uncertaintySection: "Alertas de incerteza",
    duplicateSection: "Candidatos duplicados",
    originalPayloadSection: "Documento original",
    linesSection: "Linhas extraídas",
    correctionsSection: "Histórico de correções",
    editFieldsSection: "Verificar ou corrigir campos",
    approveButton: "Aprovar para fatura rascunho",
    saveCorrectionsButton: "Salvar correções",
    rejectButton: "Rejeitar documento",
    openCreatedBill: "Abrir fatura rascunho",
    noLines: "Nenhuma linha extraída.",
    noCorrections: "Nenhuma correção registrada ainda.",
    alreadyResolved: "Este item já foi resolvido ({{status}}).",
    draftCreatedBanner:
      "Fatura rascunho criada (nunca lançada automaticamente no razão).",
    rejectedBanner:
      "Documento rejeitado. Nenhuma fatura ou lançamento contábil foi criado.",
    correctionsSavedBanner: "Correções salvas (revisão {{revision}}).",
    success: {
      title: "Revisão atualizada",
      description: "A decisão de revisão foi registrada.",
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
      description:
        "Você não tem permissão para acessar a caixa de revisão desta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description: "O item de revisão solicitado não foi encontrado.",
    },
    server: {
      title: "Erro no servidor",
      description: "Ocorreu um erro inesperado ao processar a revisão.",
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
      description: "O item foi modificado simultaneamente ou já foi resolvido.",
    },
    invalidXml: "XML UBL inválido ou inseguro: {{detail}}",
    missingPayload: "Forneça um XML UBL ou campos estruturados do documento.",
    missingResolutionNote:
      "Uma nota de resolução é obrigatória ao rejeitar um documento.",
    missingApprovalFields:
      "Nome do fornecedor, data de emissão, moeda e pelo menos uma linha válida ou total positivo são necessários.",
    invalidCurrency: "Código de moeda não suportado: {{currency}}",
    revisionMismatch:
      "O item foi atualizado (revisão esperada {{expected}}, atual {{current}}). Recarregue e tente novamente.",
    alreadyResolved:
      "Este item de revisão já foi finalizado e não pode ser alterado.",
  },
};
