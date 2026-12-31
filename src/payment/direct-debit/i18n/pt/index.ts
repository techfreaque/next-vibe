import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    scheme: {
      core: "CORE (consumidores e empresas)",
      b2b: "B2B (só empresas)",
    },
    mandateStatus: {
      active: "Ativo",
      revoked: "Revogado",
      expired: "Caducado",
    },
    sequence: {
      first: "Primeiro débito",
      recurring: "Recorrente",
    },
    itemStatus: {
      submitted: "Aguardando o dinheiro",
      returned: "Devolvido",
    },
    mandateAction: {
      save: "Salvar mandato",
      revoke: "Revogar mandato",
    },
    skip: {
      noMandate: "Sem mandato ativo",
      mandateExpired: "Mandato caducado: 36 meses sem uso",
      notEur: "Não está em euro",
      preNotification:
        "Fatura recente demais: o cliente precisa ser avisado a tempo",
      alreadySubmitted: "Já está em uma remessa",
      nothingOpen: "Nada em aberto",
    },
  },
  tags: {
    directDebit: "débito direto",
    sepa: "SEPA",
  },
  overview: {
    title: "Débito direto",
    titleShort: "Débito direto",
    description:
      "Cobre faturas em aberto de clientes que assinaram um mandato SEPA. Gere aqui o arquivo de remessa e envie ao seu banco. O recebimento é lançado quando a linha do extrato é conciliada.",
    success: "Débito direto carregado",
    addMandate: "Adicionar mandato",
    notAvailableTitle: "Débito direto indisponível",
    setupTitle: "Falta configurar",
    setupMessage:
      "O banco só aceita um arquivo de remessa com seu ID do credor e sua conta bancária.",
    rules:
      "Avise o cliente {{notice}} dias antes. Antecedência que o banco pede, em dias úteis: {{lead}}. Um mandato caduca após {{months}} meses sem uso.",
    markReturned: "Marcar como devolvido",
    enterCreditorId: "Informar ID do credor",
    enterIban: "Adicionar a conta bancária",
    empty: "Ainda não há arquivos de remessa",
    emptyHint:
      "O cliente assina um mandato e você registra aqui. Depois, um único arquivo cobra todas as faturas vencidas dele.",
    readyFor: "Pronto para cobrar em {{date}}",
    nothingReady: "Nada por enquanto",
    setupOthers:
      "Falta o ID do credor ou a conta bancária. Um proprietário ou administrador da empresa pode informar os dois.",
  },
  mandate: {
    title: "Mandato SEPA",
    titleShort: "Mandato",
    description:
      "A autorização assinada do cliente para debitar a conta dele. Guarde o formulário assinado: o banco pode pedir.",
    success: "Mandato salvo",
    submit: "Salvar mandato",
    revokeTitle: "Revogar mandato",
    revokeDescription:
      "Nenhuma outra cobrança com este mandato. As faturas em aberto continuam em aberto.",
    revokeSubmit: "Revogar",
    errors: {
      notFound: "Este mandato não existe.",
      pickMandate: "Escolha o mandato que deseja revogar.",
      notActive: "Este mandato não está mais ativo.",
      pickCustomer: "Escolha o cliente que assinou o mandato.",
      customerNotFound: "Este cliente não existe na empresa.",
      badIban:
        "O IBAN está faltando ou errado. Informe aqui ou no contato do cliente.",
      badBic: "O BIC não é válido. Deixe em branco se não souber.",
      signedInFuture: "A data da assinatura não pode estar no futuro.",
      referenceTaken:
        "A referência de mandato {{reference}} já está em uso. Cada mandato precisa da sua.",
      alreadyActive:
        "Este cliente já tem um mandato ativo neste esquema. Altere ou revogue esse mandato.",
    },
    more: "Referência, titular e observação",
    loaded: "Mandato carregado",
    recordDescription:
      "Um mandato com os dados bancários, a situação e tudo o que foi cobrado com ele.",
    change: "Alterar",
    changeTitle: "Alterar mandato",
    signAgain: "Adicionar novo mandato",
    lapsedTitle: "Este mandato caducou",
    lapsedHint:
      "Ficou tempo demais sem uso. Peça ao cliente para assinar um novo.",
    revokedOn: "Revogado em {{date}}",
    nothingCollected: "Nada cobrado ainda",
    nothingCollectedHint:
      "As faturas vencidas do cliente entram no próximo arquivo de remessa.",
  },
  settings: {
    title: "Identificador de credor SEPA",
    titleShort: "ID do credor",
    description:
      "Seu identificador de credor, emitido pelo banco central ou pela autoridade fiscal. Ele vai em todo arquivo de remessa.",
    success: "Salvo",
    submit: "Salvar",
    ibanFrom: "As cobranças caem em {{iban}}, das configurações de pagamento.",
    noIban:
      "A empresa ainda não tem IBAN. Adicione nas configurações de pagamento e depois gere os arquivos de remessa.",
    errors: {
      badCreditorId:
        "Este identificador de credor não é válido. Ele começa com o código do país e dois dígitos verificadores, por exemplo DE98ZZZ09999999999.",
    },
  },
  collection: {
    title: "Arquivo de remessa",
    titleShort: "Remessa",
    description:
      "Pega todas as faturas em aberto de clientes com mandato ativo, vencidas até a data do débito. Confira primeiro a prévia, depois desligue a prévia para gerar o arquivo.",
    success: "Pronto",
    submit: "Calcular",
    download: "Baixar arquivo",
    copy: "Copiar XML",
    copied: "Copiado",
    copyFailed: "Não foi possível copiar",
    created: "Remessa {{number}} gerada",
    previewTitle: "Prévia: nenhum arquivo gerado ainda",
    summary: "Faturas: {{count}} · {{total}}",
    errors: {
      tooEarly:
        "O banco precisa do arquivo antes. A primeira data de débito possível é {{date}}.",
      noCreditorId: "Informe primeiro seu identificador de credor SEPA.",
      noCompanyIban:
        "O IBAN ou BIC da empresa nas configurações de pagamento está faltando ou errado.",
      nothingToCollect: "Não há nada para cobrar em {{date}}.",
      notFound: "Este arquivo de remessa não existe.",
    },
    create: "Gerar arquivo de remessa",
    uploadHint:
      "Baixe e envie pelo internet banking. Até lá, nenhum dinheiro se move.",
    nothing: "Nenhuma fatura pode ser cobrada neste dia",
    nothingHint:
      "O cliente precisa de um mandato ativo e a fatura precisa estar vencida na data do débito.",
    leftOut: "De fora: {{count}}",
    intro:
      "Escolha o dia e as faturas. O arquivo vai para o seu banco, que debita as contas dos clientes.",
    loaded: "Arquivo de remessa carregado",
    recordDescription:
      "Um arquivo de remessa com as faturas. Baixe para o banco e registre as devoluções.",
    uploadTitle: "Este arquivo vai para o seu banco",
    moneyReceived: "Dinheiro recebido",
  },
  returned: {
    title: "Débito devolvido",
    titleShort: "Devolução",
    description:
      "O banco devolveu um débito. Escolha o motivo que aparece no extrato.",
    success: "Devolução registrada",
    submit: "Registrar devolução",
    done: "Devolução de {{invoice}} registrada",
    mandateRevoked:
      "O mandato foi revogado: peça novos dados bancários ao cliente.",
    invoiceOpenAgain: "A fatura pode entrar na próxima remessa.",
    revokeReason: "Devolvido pelo banco ({{code}})",
    errors: {
      notFound: "Esta linha de remessa não existe.",
      alreadyReturned: "Este débito já está marcado como devolvido.",
    },
    question: "O que o banco diz?",
    endsMandate:
      "Este motivo encerra o mandato. O cliente precisa assinar um novo.",
    pickTitle: "Qual fatura voltou?",
    pickHint:
      "Abra o arquivo de remessa e clique em “Marcar como devolvido” ao lado da fatura.",
    stillPaid:
      "A fatura ainda consta como paga. Desfaça o pagamento nela e ela poderá ser cobrada de novo.",
    reasons: {
      am04: "Saldo insuficiente",
      md06: "O cliente pediu o dinheiro de volta",
      ms02: "O cliente recusou o débito",
      ac04: "Conta encerrada",
      md01: "Sem mandato válido",
      ac01: "IBAN errado",
      ac06: "Conta bloqueada",
      ac13: "Conta de pessoa física, não vale para B2B",
      md07: "Titular falecido",
      ms03: "O banco não informa o motivo",
      sl01: "O banco do cliente bloqueia seus débitos",
    },
  },
  fields: {
    companyId: "Empresa",
    collectionDate: "Data do débito",
    collectionDateHint:
      "Dia em que o valor é debitado (AAAA-MM-DD). Em branco significa o primeiro dia possível.",
    datePlaceholder: "2026-12-31",
    rules: "Regras",
    creditorId: "ID do credor",
    creditorIdHint:
      "Código do país, dígitos verificadores, código comercial e ID nacional.",
    creditorIdPlaceholder: "DE98ZZZ09999999999",
    creditorIban: "Recebe em",
    candidates: "Faturas para esta data",
    collections: "Arquivos de remessa",
    items: "Faturas cobradas",
    action: "Ação",
    mandateId: "Mandato",
    mandateIdHint: "Em branco cria um mandato novo.",
    partnerId: "Cliente",
    partnerIdHint: "O contato que assinou o mandato.",
    scheme: "Esquema",
    schemeHint:
      "CORE serve para todos. B2B só para empresas, sem direito a reembolso.",
    reference: "Referência do mandato",
    referenceHint: "Impressa no formulário assinado. Em branco gera uma.",
    signedOn: "Assinado em",
    signedOnHint:
      "Data do formulário assinado (AAAA-MM-DD). Em branco significa hoje.",
    iban: "IBAN",
    ibanHint: "Em branco usa o IBAN do contato do cliente.",
    bic: "BIC",
    debtorName: "Titular da conta",
    debtorNameHint: "Em branco usa o nome do cliente.",
    revokeReason: "Motivo",
    note: "Observação",
    mandate: "Mandato",
    excludeInvoices: "Deixar de fora",
    excludeInvoicesHint:
      "Números das faturas que ficam de fora, separados por vírgula.",
    preview: "Só prévia",
    previewHint: "Mostra as faturas sem gerar o arquivo.",
    collectionNumber: "Remessa",
    total: "Total",
    itemCount: "Faturas",
    included: "No arquivo",
    skipped: "De fora",
    fileName: "Arquivo",
    sha256: "SHA-256",
    content: "XML",
    itemId: "Linha da remessa",
    itemIdHint: "A fatura cobrada que o banco devolveu.",
    reasonCode: "Código de motivo",
    reasonCodeHint:
      "Quatro caracteres do extrato, se ele mostrar outro motivo.",
    reasonCodePlaceholder: "AM04",
    status: "Status",
    invoiceNumber: "Fatura",
    dueDate: "Vencimento",
    amount: "Valor",
    mandateRevoked: "Mandato revogado",
    lastCollection: "Último débito",
    sequence: "Tipo de débito",
    createdAt: "Criado em",
    currency: "Moeda",
    returnedCount: "Devoluções",
    revokedOn: "Revogado em",
    withReturns: "Com devoluções",
    withReturnsHint: "Só arquivos dos quais o banco devolveu algo.",
    collectionIdHint: "O arquivo de remessa que contém a fatura.",
    invoicePaid: "Fatura paga",
  },
  errors: {
    validation: {
      title: "Confira os dados",
      description: "Há campos faltando ou inválidos.",
    },
    network: {
      title: "Erro de rede",
      description: "Não foi possível falar com o servidor. Tente de novo.",
    },
    unauthorized: {
      title: "Entre na sua conta",
      description: "Entre para continuar.",
    },
    forbidden: {
      title: "Sem acesso",
      description:
        "Para débitos diretos você precisa de permissão de contador, administrador ou dono nesta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Esta empresa não existe.",
    },
    server: {
      title: "Algo deu errado",
      description: "Nada foi salvo. Tente de novo.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Aconteceu algo inesperado. Tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações que ainda não foram salvas.",
    },
    conflict: {
      title: "Não dá agora",
      description: "O registro mudou. Recarregue e tente de novo.",
    },
    notAvailable:
      "O débito direto SEPA não está disponível para empresas em {{country}}. É preciso uma empresa em um país SEPA e faturas em euro.",
    noCountry:
      "Esta empresa ainda não tem país. Informe-o nos dados da empresa: o débito direto funciona em todos os países SEPA.",
  },
  mandates: {
    title: "Mandatos",
    description:
      "Os clientes que autorizaram você a debitar a conta deles e se a autorização ainda vale.",
    success: "Mandatos carregados",
    empty: "Ainda não há mandatos",
    emptyHint:
      "Peça ao cliente para assinar o formulário do mandato e informe aqui a data e o IBAN.",
  },
};
