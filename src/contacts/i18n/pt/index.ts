import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Contatos",
  tags: {
    contacts: "contatos",
    partner: "parceiro",
    customer: "cliente",
    vendor: "fornecedor",
  },
  enums: {
    partnerSalutation: {
      ms: "Sra.",
      mr: "Sr.",
      none: "Sem tratamento",
    },
    partnerKind: {
      company: "Empresa",
      person: "Pessoa",
    },
    partnerAddressType: {
      contact: "Contato",
      invoice: "Endereço de cobrança",
      delivery: "Endereço de entrega",
      other: "Outro endereço",
    },
    partnerRoleFilter: {
      all: "Todos os contatos",
      customer: "Clientes",
      vendor: "Fornecedores",
      user: "Outros contatos",
    },
    partnerSubscription: {
      active: "Assinante",
      canceled: "Cancelada",
      none: "Sem assinatura",
    },
    partnerStatusFilter: {
      active: "Ativos",
      archived: "Arquivados",
      all: "Todos",
    },
  },
  fields: {
    invoiceName: {
      label: "Destinatário",
      description:
        "Aparece na fatura abaixo do nome do contato, por exemplo um departamento ou uma pessoa.",
      placeholder: "Silva Ltda., financeiro",
    },
    lastName: {
      label: "Sobrenome",
      description: "Sobrenome da pessoa.",
      placeholder: "Silva",
    },
    firstName: {
      label: "Nome",
      description: "Nome da pessoa.",
      placeholder: "Ana",
    },
    salutation: {
      label: "Tratamento",
      description: "É assim que cartas e e-mails tratam esta pessoa.",
    },
    invoiceAddress: {
      description: "Rua do endereço de cobrança",
    },
    invoiceEmail: {
      description:
        "As faturas vão para este endereço. Vazio usa o e-mail do contato.",
      label: "E-mail para faturas",
    },
    ids: { label: "Contatos" },
    customFilters: { label: "Filtros de campos próprios" },
    companyId: {
      label: "Empresa",
      description: "A empresa em cuja agenda este contato está.",
    },
    openSection: {
      label: "Abre em",
      description: "A parte do formulário aberta primeiro.",
    },
    partnerId: {
      label: "Contato",
      description: "O contato que será aberto.",
    },
    parentId: {
      label: "Vinculado a",
      description:
        "Preencha para uma pessoa de uma empresa ou para outro endereço de um contato.",
      placeholder: "Sem empresa, contato avulso",
    },
    kind: {
      label: "Tipo",
      description: "Empresa ou pessoa.",
    },
    addressType: {
      label: "Tipo de endereço",
      description:
        "Para pessoas e endereços de uma empresa: quem é a pessoa ou para onde vão notas e mercadorias.",
    },
    name: {
      required: "Introduz o nome do contacto.",
      label: "Nome",
      description: "Razão social da empresa ou nome completo da pessoa.",
      placeholder: "Comercial Paulista Ltda.",
    },
    code: {
      label: "Código",
      description:
        "Seu código de cliente ou fornecedor. Não pode se repetir na mesma empresa.",
      placeholder: "C-1001",
    },
    jobTitle: {
      label: "Cargo",
      description: "Função da pessoa, por exemplo gerente de compras.",
      placeholder: "Gerente de compras",
    },
    email: {
      label: "E-mail",
      description: "Para onde vão faturas e orçamentos.",
      placeholder: "financeiro@example.com",
    },
    phone: {
      label: "Telefone",
      description: "Telefone principal.",
      placeholder: "+55 11 3456-7890",
    },
    website: {
      label: "Site",
      description: "Site da empresa.",
      placeholder: "https://example.com",
    },
    vatNumber: {
      label: "Número de IVA",
      description:
        "Introduz o número de IVA da UE como aparece nos documentos do contacto.",
      placeholder: "DE123456789",
    },
    taxId: {
      label: "CNPJ / CPF",
      description:
        "Número de inscrição fiscal nacional, se for diferente do número de IVA.",
      placeholder: "12.345.678/0001-90",
    },
    registrationNumber: {
      label: "Inscrição na Junta Comercial",
      description:
        "Número de registro na Junta Comercial (NIRE) ou equivalente.",
      placeholder: "35212345678",
    },
    eInvoiceReference: {
      label: "Referência nas faturas eletrónicas",
      description:
        "O que este cliente quer ver nas faturas eletrónicas. Os organismos públicos alemães indicam um Leitweg-ID, as empresas muitas vezes um número de encomenda.",
      placeholder: "04011000-12345-03",
    },
    addressLine1: {
      label: "Logradouro",
      description: "Rua e número.",
      placeholder: "Rua Augusta, 1200",
    },
    addressLine2: {
      label: "Complemento",
      description: "Bloco, andar, sala ou aos cuidados de.",
      placeholder: "3º andar",
    },
    city: {
      label: "Cidade",
      description: "Cidade ou município.",
      placeholder: "São Paulo",
    },
    region: {
      label: "Estado",
      description: "Estado, província ou região.",
      placeholder: "SP",
    },
    postalCode: {
      label: "CEP",
      description: "CEP ou código postal.",
      placeholder: "01305-100",
    },
    country: {
      label: "País",
      description: "Escolhe o país onde fica a morada.",
      placeholder: "Escolha um país",
    },
    language: {
      label: "Idioma dos documentos",
      description: "Idioma dos orçamentos e faturas enviados a este contato.",
      placeholder: "Escolha um idioma",
    },
    isCustomer: {
      label: "Cliente",
      description: "Você vende para este contato.",
    },
    isVendor: {
      label: "Fornecedor",
      description: "Você compra deste contato.",
    },
    defaultCurrency: {
      label: "Moeda",
      description: "Moeda padrão dos documentos com este contato.",
      placeholder: "BRL",
    },
    customerPaymentTermsDays: {
      label: "Prazo de pagamento do cliente (dias)",
      description:
        "Em quantos dias vence uma fatura deste cliente. Define o vencimento quando você deixa o campo em branco.",
      placeholder: "14",
    },
    vendorPaymentTermsDays: {
      label: "Prazo de pagamento ao fornecedor (dias)",
      description:
        "Quantos dias você tem para pagar as contas deste fornecedor.",
      placeholder: "30",
    },
    pricelistId: {
      label: "Tabela de preços",
      description:
        "Preços do cliente para novas linhas de orçamentos, pedidos e faturas. Vazio = tabela padrão da empresa.",
      placeholder: "Tabela padrão",
    },
    customerPaymentTermsId: {
      label: "Condições de pagamento do cliente",
      description:
        "Parcelas e desconto por pagamento antecipado nas faturas deste cliente. Substituem o prazo em dias.",
      placeholder: "Prazo em dias",
    },
    vendorPaymentTermsId: {
      label: "Condições de pagamento do fornecedor",
      description:
        "Definem o vencimento das novas faturas deste fornecedor. Substituem o prazo em dias.",
      placeholder: "Prazo em dias",
    },
    iban: {
      label: "IBAN",
      description:
        "Conta bancária para pagamentos e reembolsos. Conferido ao salvar.",
      placeholder: "BR15 0000 0000 0000 1093 2840 814P 2",
    },
    bic: {
      label: "BIC",
      description: "Código SWIFT/BIC do banco.",
      placeholder: "BRASBRRJXXX",
    },
    tags: {
      label: "Etiquetas",
      description: "Rótulos livres para agrupar contatos, por exemplo atacado.",
      placeholder: "atacado",
    },
    notes: {
      label: "Observações internas",
      description: "Só sua equipe vê.",
      placeholder: "Entregas só até o meio-dia.",
    },
    isActive: {
      label: "Ativo",
      description:
        "Contatos arquivados mantêm o histórico, mas saem das listas de seleção.",
    },
    restore: {
      label: "Restaurar",
      description: "Reativa um contato arquivado em vez de arquivá-lo.",
    },
    search: {
      label: "Buscar",
      description: "Nome, código, e-mail ou número de IVA.",
      placeholder: "Buscar",
    },
    subscription: {
      label: "Assinatura",
      description: "Assinatura atual da conta de usuário.",
    },
    role: {
      label: "Clientes ou fornecedores",
      description: "Mostra clientes, fornecedores ou os dois.",
    },
    status: {
      label: "Status",
      description: "Contatos ativos, arquivados ou todos.",
    },
    topLevelOnly: {
      label: "Só empresas e pessoas",
      description:
        "Oculta endereços e pessoas cadastrados dentro de uma empresa.",
    },
    page: {
      label: "Página",
      description: "Número da página.",
    },
    pageSize: {
      label: "Por página",
      description: "Contatos por página.",
    },
  },
  response: {
    custom: "Campos próprios",
    customFields: "Definições de campos próprios",
    results: "Resultado por contato",
    updated: "Alterados",
    failed: "Não alterados",
    subscription: "Assinatura",
    source: "Registro",
    partnerId: "Ficha do contato",
    userId: "Conta de usuário",
    id: "ID do contato",
    displayName: "Contato",
    parentName: "Empresa",
    partner: "Contato",
    children: "Pessoas e endereços",
    total: "Contatos",
    dealCount: "Oportunidades",
    quoteCount: "Orçamentos",
    invoiceCount: "Faturas",
    billCount: "Contas a pagar",
    vendorId: "Cadastro de fornecedor",
    createdAt: "Criado em",
    updatedAt: "Atualizado em",
    canEdit: "Pode editar",
    selectedCompanyId: "Empresa",
    currentPage: "Página",
    pageSizeApplied: "Por página",
    pageCount: "Páginas",
    roleCounts: "Contatos por função",
  },
  errors: {
    bulkNotContact:
      "Conta da plataforma sem cadastro de contato: altere em Usuários.",
    bulkNoChange: "Escolha um campo para alterar.",
    validation: {
      title: "Confira os dados do contato",
      description: "Alguns campos estão vazios ou no formato errado.",
    },
    network: {
      title: "Sem conexão",
      description: "A solicitação não chegou ao servidor. Tente de novo.",
    },
    unauthorized: {
      title: "Faça login",
      description: "Entre na sua conta para trabalhar com contatos.",
    },
    forbidden: {
      title: "Sem acesso a esta empresa",
      description:
        "Você não faz parte desta empresa ou seu perfil só permite consulta.",
    },
    notFound: {
      title: "Contato não encontrado",
      description: "Ele não existe ou pertence a outra empresa.",
    },
    server: {
      title: "Não foi possível salvar os contatos",
      description: "Erro no servidor. Tente de novo em instantes.",
    },
    unknown: {
      title: "Algo deu errado",
      description: "A solicitação falhou por um motivo desconhecido.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações antes.",
    },
    conflict: {
      title: "Código já em uso",
      description: "Outro contato desta empresa já tem este código.",
    },
    invalidVat: "O número de IVA {{value}} não segue o formato do país dele.",
    invalidLeitweg:
      "O Leitweg-ID {{value}} tem uma gralha: os dígitos de controlo não batem certo. Copie-o novamente da encomenda do cliente.",
    invalidIban:
      "O IBAN {{value}} não passou na verificação. Confira se há erro de digitação.",
    invalidEmail: "{{value}} não é um e-mail válido.",
    invalidParent:
      "Escolha um contato da mesma empresa que não esteja vinculado a outro contato.",
    personParent:
      "Uma pessoa física pode ter outros endereços, mas não contatos. Escolha endereço de cobrança, de entrega ou outro endereço.",
    duplicateCode: "Outro contato desta empresa já usa o código {{code}}.",
    partnerCompany:
      "Este contato é de outra empresa, não da empresa do documento.",
    partnerNotCustomer: "Este contato não está marcado como cliente.",
    invalidTermsReference:
      "A tabela de preços ou as condições de pagamento não existem nesta empresa.",
  },
  create: {
    title: "Novo contato",
    titleShort: "Novo contato",
    description:
      "Cadastre um cliente, fornecedor, pessoa ou endereço na agenda da sua empresa.",
    success: {
      title: "Contato salvo",
      description: "Agora ele já aparece em orçamentos, faturas e pedidos.",
    },
  },
  list: {
    customers: "Clientes",
    findCustomer: "Procura um cliente pelo nome, e-mail ou telefone.",
    title: "Contatos",
    titleShort: "Contatos",
    description:
      "Clientes e fornecedores da sua empresa numa agenda só. Busque por nome, código, e-mail ou número de IVA.",
    success: {
      title: "Contatos carregados",
      description: "A agenda está atualizada.",
    },
  },
  get: {
    title: "Contato",
    titleShort: "Contato",
    description: "Um contato com suas pessoas, endereços e documentos.",
    success: {
      title: "Contato carregado",
      description: "Mostrando os dados salvos.",
    },
  },
  update: {
    title: "Editar contato",
    titleShort: "Editar contato",
    description:
      "Altere nome, endereços, dados fiscais, dados bancários e prazos.",
    success: {
      title: "Contato atualizado",
      description:
        "Os próximos documentos usam os dados novos. Os já emitidos continuam como estão.",
    },
  },
  bulkUpdate: {
    title: "Editar os contatos selecionados",
    titleShort: "Editar contatos",
    description:
      "Defina um campo em vários contatos de uma vez: cliente ou fornecedor, moeda, prazo de pagamento, tabela de preços, país ou idioma.",
    success: {
      title: "Contatos atualizados",
      description: "Cada contato selecionado mostra se mudou.",
    },
  },
  archive: {
    title: "Arquivar contato",
    titleShort: "Arquivar",
    description:
      "Tira o contato das listas de seleção. Orçamentos, faturas e contas dele ficam intactos.",
    success: {
      title: "Contato arquivado",
      description:
        "Ele não aparece mais nas listas de seleção. Você pode restaurá-lo quando quiser.",
    },
    restored: {
      title: "Contato restaurado",
      description: "Ele voltou a aparecer nas listas de seleção.",
    },
  },
  widget: {
    noPayable: "Nenhuma fatura a pagar",
    historyCreated: "Contato criado",
    historyChanged: "Última alteração do contato",
    payable: "Você deve",
    newForContact: "Nova pessoa ou endereço",
    addDeliveryAddress: "Adicionar endereço de entrega",
    changeInvoiceAddress: "Alterar endereço de cobrança",
    invoiceAddressHint:
      "Sai nas faturas no lugar do endereço principal. Deixe vazio para usar o principal.",
    invoiceAddress: "Outro endereço de cobrança",
    pickSupplier: "Escolha ou adicione um fornecedor",
    pickChange: "Alterar",
    pickNone: "Sem cliente",
    pickNewCustomer: "Adicionar cliente",
    pickNewSupplier: "Adicionar fornecedor",
    pickNewNamed: "Adicionar “{{name}}” como novo contato",
    pickSearch: "Nome, e-mail ou NIF",
    pickCustomer: "Escolha ou adicione um cliente",
    openBalance: "Quanto o cliente ainda te deve",
    noOpenBalance: "Não há faturas por pagar",
    toBill: "Valor para o qual ainda precisas de emitir fatura",
    noToBill: "Nada por faturar",
    unpaidInvoices: "Deve a você",
    notYetInvoiced: "Por faturar",
    openOrder: "Abrir encomenda",
    noOrders: "Ainda não há encomendas",
    noInvoices: "Ainda não há faturas",
    orders: "Pedidos",
    relationship: "Visão geral",
    supplierRelationship:
      "As faturas deste fornecedor ficam na seção Documentos.",
    noRelationship: "Nada vendido a este contato ainda",
    reviewInvoice: "Revisar fatura vencida",
    documentMail: "E-mails enviados",
    noDocumentMail: "Nada enviado ainda",
    writeMail: "Escrever e-mail",
    mailSent: "Enviado",
    mailFailed: "Falha na entrega",
    tickets: "Chamados de suporte",
    back: "Voltar",
    cancel: "Cancelar",
    save: "Salvar contato",
    nextFirstSale: "O contacto está criado. Já podes preparar a proposta.",
    nextFirstQuote: "Este contato ainda não tem orçamento nem fatura.",
    nextDeal: 'A oportunidade "{{title}}" está em andamento.',
    openDeal: "Abrir oportunidade",
    newInvoice: "Nova fatura",
    newQuote: "Novo orçamento",
    newOrder: "Novo pedido",
    newBill: "Nova conta a pagar",
    import: "Importar",
    newContact: "Novo contato",
    addPerson: "Adicionar pessoa ou endereço",
    addAddress: "Adicionar endereço de cobrança",
    edit: "Editar",
    archive: "Arquivar",
    restore: "Restaurar",
    openContact: "Abrir contato",
    allContacts: "Todos os contatos",
    loading: "Carregando contatos",
    loadingOne: "Carregando contato",
    loadFailed: "Não foi possível carregar o contato",
    retry: "Tentar de novo",
    empty: "Nenhum contato ainda",
    emptyHint:
      "Cadastre seu primeiro cliente ou fornecedor. Orçamentos e faturas puxam os dados daqui.",
    noMatch: "Nenhum contato com esses filtros",
    clearFilters: "Limpar filtros",
    select: "Abrir",
    sectionIdentity: "Identificação",
    sectionContact: "Como falar",
    mainAddress: "Endereço principal",
    mainAddressHint:
      "As faturas para este cliente usam este endereço, a menos que você informe outro endereço de faturamento.",
    sectionAddress: "Endereço",
    sectionTax: "Dados fiscais e registro",
    sectionTerms: "Prazos e banco",
    sectionMore: "Mais dados",
    sectionNotes: "Observações",
    customerBadge: "Cliente",
    vendorBadge: "Fornecedor",
    userBadge: "Usuário",
    archivedBadge: "Arquivado",
    activeBadge: "Ativo",
    colName: "Nome",
    colReach: "E-mail e telefone",
    colPlace: "Cidade",
    colRole: "Papel",
    address: "Endereço",
    terms: "Prazo de pagamento",
    netDays: "{{days}} dias",
    dueOnReceipt: "À vista",
    noChildren: "Nenhuma pessoa ou endereço extra ainda.",
    childrenTitle: "Pessoas e endereços",
    documentsTitle: "Documentos",
    quotes: "Orçamentos",
    invoices: "Faturas",
    bills: "Contas a pagar",
    supplierSettings: "Ajustes de compra",
    archiveTitle: "Arquivar {{name}}?",
    archiveMessage:
      "Ele sai das listas de seleção. Orçamentos, faturas e contas já existentes continuam com ele.",
    archiveFailed: "Não foi possível arquivar o contato",
    alreadyArchived: "Este contato já está arquivado",
    restoreHint: "Restaure o contato para usá-lo em novos documentos.",
    count: "{{shown}} de {{total}}",
    pageOf: "Página {{page}} de {{pages}}",
    previous: "Anterior",
    next: "Próxima",
    vatLabel: "IVA",
    allOrders: "Todos os pedidos",
    allInvoices: "Todas as faturas",
    allBills: "Todas as contas a pagar",
    noBills: "Ainda não há faturas deste fornecedor",
  },
};
