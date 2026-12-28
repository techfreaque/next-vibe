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
      submitted: "Enviado ao banco",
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
    show: "Ver",
    createCollection: "Gerar arquivo de remessa",
    addMandate: "Adicionar mandato",
    settings: "ID do credor",
    notAvailableTitle: "Débito direto indisponível",
    setupTitle: "Falta configurar",
    setupMessage:
      "Informe seu identificador de credor SEPA e sua conta bancária (IBAN nas configurações de pagamento) antes de gerar um arquivo de remessa.",
    rules:
      "Avisar o cliente {{notice}} dias antes, enviar ao banco {{lead}} dia útil antes, mandatos caducam após {{months}} meses sem uso.",
    change: "Alterar",
    revoke: "Revogar",
    markReturned: "Marcar como devolvido",
    nextTitle: "{{count}} faturas a cobrar em {{date}}, {{total}}",
    noMandates: "Ainda não há mandatos",
    openFile: "Abrir ficheiro",
    enterCreditorId: "Introduzir ID do credor",
    enterIban: "Adicionar a conta bancária",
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
    more: "Referência, titular e nota",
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
    download: "Baixar {{fileName}}",
    copy: "Copiar XML",
    copied: "Copiado",
    copyFailed: "Não foi possível copiar",
    created: "Remessa {{number}} gerada",
    previewTitle: "Prévia: nenhum arquivo gerado ainda",
    summary: "{{count}} faturas, {{total}}",
    errors: {
      tooEarly:
        "O banco precisa do arquivo antes. A primeira data de débito possível é {{date}}.",
      noCreditorId: "Informe primeiro seu identificador de credor SEPA.",
      noCompanyIban:
        "O IBAN ou BIC da empresa nas configurações de pagamento está faltando ou errado.",
      nothingToCollect: "Não há nada para cobrar em {{date}}.",
      notFound: "Este ficheiro de cobrança não existe na empresa.",
    },
    create: "Criar ficheiro de cobrança",
    uploadHint:
      "{{count}} faturas, {{total}}. Descarregue o ficheiro e carregue-o no homebanking.",
    nothing: "Nenhuma fatura pode ser cobrada neste dia",
    nothingHint:
      "O cliente precisa de um mandato ativo e a fatura tem de estar vencida na data de cobrança.",
    leftOut: "De fora: {{count}}",
    intro:
      "Escolha o dia e as faturas. O ficheiro vai para o seu banco, que cobra das contas dos clientes.",
  },
  returned: {
    title: "Débito devolvido",
    titleShort: "Devolução",
    description:
      "O banco devolveu um débito. Informe o código de motivo do extrato: a fatura volta a ficar em aberto, e conta encerrada ou mandato ausente encerra o mandato.",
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
  },
  fields: {
    companyId: "Empresa",
    collectionDate: "Data do débito",
    collectionDateHint:
      "Dia em que o valor é debitado (AAAA-MM-DD). Em branco significa o primeiro dia possível.",
    datePlaceholder: "2026-12-31",
    profile: "Regras",
    rules: "Regras",
    creditorId: "ID do credor",
    creditorIdHint:
      "Código do país, dígitos verificadores, código comercial e ID nacional.",
    creditorIdPlaceholder: "DE98ZZZ09999999999",
    creditorIban: "Recebe em",
    mandates: "Mandatos",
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
      "Quatro caracteres do extrato bancário, por exemplo AM04 (sem saldo) ou MD01 (sem mandato).",
    reasonCodePlaceholder: "AM04",
    status: "Status",
    invoiceNumber: "Fatura",
    invoiceDate: "Data da fatura",
    dueDate: "Vencimento",
    amount: "Valor",
    mandateRevoked: "Mandato revogado",
    lastCollection: "Último débito",
    sequence: "Tipo de débito",
    existingCollectionId: "Cobrança anterior",
    existingCollectionIdHint:
      "Devolve o ficheiro guardado desta cobrança em vez de criar um novo.",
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
  },
};
