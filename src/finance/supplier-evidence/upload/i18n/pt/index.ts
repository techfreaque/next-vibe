import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Enviar fatura de fornecedor",
  titleShort: "Carregar fatura",
  description:
    "Escolha um PDF ou uma foto da fatura. Confira os dados antes de salvar o rascunho.",
  tags: {
    finance: "finanças",
    suppliers: "fornecedores",
  },
  success: {
    title: "Fatura lida",
    description: "Confira os campos e o pagamento correspondente.",
  },
  fields: {
    companyId: {
      label: "Empresa",
      description: "A empresa que recebeu a fatura.",
    },
    vendorId: {
      label: "Fornecedor",
      description: "O fornecedor que emitiu a fatura.",
    },
    file: {
      label: "Arquivo da fatura",
      description:
        "PDF, JPG ou PNG. PDFs com texto podem preencher alguns campos. Se usar uma foto, digite os dados manualmente.",
    },
    filename: {
      label: "Nome do arquivo",
      description: "Nome com que o original é guardado.",
    },
    debitAccountId: {
      label: "Lançar na conta",
      description:
        "Conta de despesa desta fatura ou, para recargas, a conta de saldo pré-pago. Vazio usa a conta do remetente de e-mail do fornecedor.",
    },
    dryRun: {
      label: "Só ler, sem salvar",
      description:
        "Mostra o que foi lido e o pagamento correspondente sem salvar a fatura.",
    },
    reference: {
      label: "Número da fatura",
      description: "Corrija se a leitura errou.",
    },
    date: {
      label: "Data da fatura",
      description: "A data impressa na fatura.",
    },
    currency: {
      label: "Moeda",
      description: "Moeda da fatura.",
    },
    grossAmount: {
      label: "Total com impostos",
      description:
        "Valor cobrado com impostos, com ponto decimal, por exemplo 123.00.",
    },
    taxAmount: {
      label: "Imposto",
      description: "Imposto destacado na fatura. 0 se não houver.",
    },
    bankDraftBillId: {
      label: "Pagamento já lançado",
      description:
        "Uma fatura criada a partir do pagamento bancário que ainda espera este documento.",
    },
  },
  response: {
    extracted: "Lido do PDF",
    outcome: "Resultado",
    issue: "Problema na leitura",
    missing: "Ainda falta",
    billId: "Fatura",
    archivedOriginalId: "Original guardado",
    bankMatches: "Pagamentos bancários correspondentes",
  },
  enums: {
    outcome: {
      preview: "Prévia",
      created: "Rascunho salvo",
      linked: "Ligada ao pagamento",
      existing: "Já registrada",
      needsFields: "Faltam dados",
    },
    issue: {
      missingFields: "Nem tudo pôde ser lido. Preencha o resto.",
      conflictingDocuments:
        "O PDF tem valores contraditórios ou mais de um documento.",
      unreadable: "Preencha ou confira os dados consultando o original.",
      incomplete: "O PDF tem mais de cinco páginas. Confira os valores.",
    },
    missing: {
      reference: "Número da fatura",
      date: "Data da fatura",
      currency: "Moeda",
      grossAmount: "Total",
      taxAmount: "Imposto",
      debitAccountId: "Conta",
    },
    matchKind: {
      exact: "Mesmo valor",
      fx: "Mesmo valor após a conversão de moeda",
      bankDraft: "Lançado pelo banco, aguarda esta fatura",
    },
  },
  widget: {
    dropHint:
      "Solte um PDF, JPG ou PNG aqui. Datas e valores são lidos de PDFs com texto. De uma foto, você digita.",
    otherFile: "Escolher outro arquivo",
    choose: "Escolher a conta",
    submitPreview: "Ler a conta",
    submitSave: "Salvar rascunho",
    noMatches:
      "Ainda nenhum pagamento bancário em aberto deste fornecedor bate com valor e data.",
    openBill: "Abrir fatura",
    openBankLine: "Conciliar pagamento",
    daysAfter: "{{days}} dias depois da fatura",
    daysBefore: "{{days}} dias antes da fatura",
    sameDay: "No dia da fatura",
    back: "Voltar",
    missingHint: "Preencha os campos que faltam e leia de novo.",
    readTitle: "O que diz a fatura",
    paymentTitle: "Pagamento bancário",
  },
  errors: {
    validation: {
      title: "Confira a fatura",
      description: "Algum campo está faltando ou é inválido.",
    },
    network: {
      title: "Problema de conexão",
      description: "O servidor não respondeu. Tente de novo.",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Entre para enviar faturas de fornecedores.",
    },
    forbidden: {
      title: "Sem acesso",
      description: "Você precisa poder gerenciar os documentos desta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description:
        "O fornecedor, a conta ou a fatura não existe nesta empresa.",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível processar a fatura. Tente de novo.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Algo deu errado. Tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro.",
    },
    conflict: {
      title: "Conflito com uma fatura",
      description:
        "Já existe uma fatura com este número e outros valores, ou um pagamento bancário aguarda por ela. Escolha esse pagamento.",
    },
    notPdf: "Escolha um PDF, JPG ou PNG da fatura.",
    tooLarge: "O PDF passa de 2 MB.",
    vendorNotFound: "Este fornecedor não existe ou pertence a outra empresa.",
    accountUnusable:
      "Escolha uma conta de despesa ativa ou, para recargas, uma conta de saldo pré-pago.",
  },
  billDescription: "Fatura de fornecedor enviada em PDF",
};
