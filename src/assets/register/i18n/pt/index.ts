import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "ativo imobilizado",
    lowValue: "bens de pequeno valor",
    transfers: "transferências de bens",
    counts: "inventário de bens",
  },
  enums: {
    countStatus: {
      open: "Contagem em andamento",
      approved: "Aprovado",
    },
    countResult: {
      pending: "Ainda não contado",
      found: "No lugar",
      moved: "Em outro lugar",
      damaged: "Danificado",
      missing: "Faltando",
      unregistered: "Fora do cadastro",
    },
    transferSource: {
      transfer: "Transferência",
      count: "Inventário",
      edit: "Edição da ficha",
    },
    lowValueState: {
      candidate: "Ainda não lançado",
      expensed: "Lançado como despesa",
      capitalized: "Imobilizado",
    },
  },
  fields: {
    companyId: "Empresa",
    assetId: "Bem",
    inventoryNumber: "Nº de patrimônio",
    name: "Bem",
    acquisitionCost: "Custo de aquisição",
    currency: "Moeda",
    acquiredOn: "Adquirido em",
    location: "Local",
    responsiblePerson: "Responsável",
    department: "Departamento",
    custodian: "Usuário",
    state: "Situação",
    expensedOn: "Lançado em",
    journalEntry: "Lançamento",
    threshold: "Limite de pequeno valor",
    thresholdHelp:
      "Bens até este valor vão direto para despesa e continuam controlados fora do balanço.",
    thresholdSource: "Limite definido por",
    legalBasis: "Base legal",
    eventDate: "Data do lançamento",
    expenseAccountId: "Conta de despesa",
    clearingAccountId: "Conta onde está a compra",
    clearingAccountHelp:
      "Normalmente a conta transitória de aquisições em que a nota do fornecedor foi lançada.",
    notes: "Observações",
    transferDate: "Data da transferência",
    toLocation: "Novo local",
    toResponsible: "Novo responsável",
    toResponsibleHelp: "Deixe em branco para usar o nome do novo usuário.",
    toDepartmentId: "Novo departamento",
    toEmployeeId: "Novo usuário",
    reason: "Motivo",
    source: "Origem",
    from: "De",
    to: "Para",
    countDate: "Data do inventário",
    countNumber: "Inventário",
    scopeLocation: "Só este local",
    scopeDepartmentId: "Só este departamento",
    status: "Status",
    lineId: "Linha",
    result: "Resultado",
    observedLocation: "Onde foi encontrado",
    note: "Observação",
    description: "Descrição do item",
    expected: "Esperados",
    found: "Encontrados",
    moved: "Mudaram de lugar",
    damaged: "Danificados",
    missing: "Faltando",
    unregistered: "Fora do cadastro",
    pending: "A contar",
    missingCost: "Custo dos bens faltantes",
    total: "Total",
    items: "Bens",
    transfers: "Transferências",
    counts: "Inventários",
    lines: "Linhas",
    approvalNote: "Observação da aprovação",
    approvedBy: "Aprovado",
  },
  lowValue: {
    list: {
      title: "Bens de pequeno valor",
      titleShort: "Pequeno valor",
      description:
        "Bens abaixo do seu limite: despesa na hora e controle contínuo para inventário e responsáveis.",
      success: "Bens de pequeno valor carregados",
      show: "Mostrar",
      empty: "Nenhum bem de pequeno valor",
      emptyMessage:
        "Nenhum bem nesta moeda fica abaixo do limite. Cadastre um bem novo ou aumente o limite.",
      sourceCompany: "Sua política contábil",
      sourceProfile: "Padrão do país (rascunho, confirme com seu contador)",
      sourceNone: "Não definido",
      noThreshold:
        "Esta empresa ainda não tem limite de pequeno valor. Defina um para classificar os bens.",
      otherCurrency:
        "Bens em outra moeda, sem comparação com o limite: {{count}}",
      expense: "Lançar como despesa",
      setPolicy: "Definir limite",
    },
    policy: {
      title: "Limite de pequeno valor",
      titleShort: "Definir limite",
      description:
        "Sua política contábil: bens até este valor viram despesa na compra e seguem controlados fora do balanço.",
      success: "Limite salvo",
      submit: "Salvar limite",
    },
    expense: {
      title: "Lançar bem de pequeno valor como despesa",
      titleShort: "Lançar como despesa",
      description:
        "Lança o custo inteiro em um só lançamento numa conta de despesa. O bem continua cadastrado para inventário e responsáveis, sem depreciação.",
      success: "Lançado como despesa",
      submit: "Lançar despesa",
      replay: "Já lançado antes",
    },
  },
  transfers: {
    list: {
      title: "Transferências de bens",
      titleShort: "Transferências",
      description:
        "Quem estava com cada bem, onde e desde quando: cada mudança entre locais, pessoas e departamentos.",
      success: "Transferências carregadas",
      show: "Mostrar",
      empty: "Nenhuma transferência ainda",
      emptyMessage: "Transfira um bem para começar o histórico dele.",
      newTransfer: "Transferir um bem",
    },
    create: {
      title: "Transferir um bem",
      titleShort: "Transferir",
      description:
        "Passa um bem para outro local, pessoa ou departamento. A atribuição antiga e a nova ficam no histórico.",
      success: "Bem transferido",
      submit: "Transferir",
    },
  },
  counts: {
    list: {
      title: "Inventário de bens",
      titleShort: "Inventários",
      description:
        "Contagem física do ativo imobilizado: o que foi encontrado, o que mudou de lugar, o que falta.",
      success: "Inventários carregados",
      show: "Mostrar",
      empty: "Nenhum inventário ainda",
      emptyMessage:
        "Comece um inventário para conferir o cadastro com o que existe.",
      newCount: "Começar inventário",
      open: "Abrir",
    },
    create: {
      title: "Começar inventário de bens",
      titleShort: "Começar inventário",
      description:
        "Lista todos os bens do cadastro na data do inventário (ou um local ou departamento) para marcar no local.",
      success: "Inventário iniciado",
      submit: "Começar inventário",
    },
    detail: {
      title: "Inventário de bens",
      titleShort: "Inventário",
      description:
        "Marque cada bem e aprove o inventário quando todas as linhas estiverem prontas.",
      success: "Inventário carregado",
      record: "Registrar",
      addFind: "Adicionar item fora do cadastro",
      approve: "Aprovar o inventário",
      retire: "Dar baixa",
      allCounted:
        "Todas as linhas foram contadas. Aprove o inventário para aplicar as mudanças de local.",
      pendingLeft: "Linhas a contar: {{count}}",
      missingHint:
        "Bens faltantes continuam no cadastro até você dar baixa com um motivo.",
      approvedOn: "Aprovado em {{date}}",
    },
    record: {
      title: "Registrar resultado do inventário",
      titleShort: "Registrar",
      description:
        "O que você encontrou para este bem? Para um item fora do cadastro, deixe a linha vazia e descreva o item.",
      success: "Resultado registrado",
      submit: "Salvar resultado",
    },
    approve: {
      title: "Aprovar o inventário de bens",
      titleShort: "Aprovar",
      description:
        "Fecha o inventário. Bens encontrados em outro lugar passam para o local registrado; os faltantes são listados para baixa.",
      success: "Inventário aprovado",
      submit: "Aprovar",
      moved: "Bens que passaram para o novo local: {{count}}",
      skipped:
        "Mudanças ignoradas porque o bem foi transferido após o início: {{count}}",
    },
  },
  errors: {
    validation: {
      title: "Confira os dados",
      description: "Alguns campos estão faltando ou são inválidos.",
    },
    network: {
      title: "Erro de rede",
      description: "Não foi possível falar com o servidor. Tente de novo.",
    },
    unauthorized: {
      title: "Faça login",
      description: "Entre na conta para trabalhar com o cadastro de bens.",
    },
    forbidden: {
      title: "Sem acesso",
      description:
        "Você precisa do papel de contador, administrador ou dono nesta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Este bem ou inventário não existe nesta empresa.",
    },
    server: {
      title: "Algo deu errado",
      description: "Não foi possível atualizar o cadastro. Tente de novo.",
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
      title: "Agora não é possível",
      description:
        "O registro mudou ou está na situação errada. Recarregue e tente de novo.",
    },
    noThreshold:
      "Defina primeiro um limite de pequeno valor para esta empresa.",
    aboveThreshold: "Este bem custa mais que o limite de pequeno valor.",
    currencyMismatch: "O bem está em outra moeda que o limite.",
    notAcquired:
      "Só bens que ainda não entraram em uso podem ser lançados como despesa de pequeno valor.",
    alreadyPosted: "Este bem já tem imobilização ou outro lançamento.",
    periodClosed: "A data do lançamento cai em um período fechado.",
    accountsInvalid:
      "Escolha duas contas diferentes, ativas e que aceitem lançamentos nesta empresa.",
    journalPostFailed: "Não foi possível fazer o lançamento.",
    retired: "Um bem baixado não pode ser transferido.",
    nothingChanged: "Mude pelo menos o local, a pessoa ou o departamento.",
    dateBeforeAcquired: "A data é anterior à aquisição do bem.",
    dateBeforeLastTransfer: "A data é anterior à última transferência do bem.",
    dateInFuture: "A data não pode estar no futuro.",
    departmentInvalid: "Escolha um departamento ativo desta empresa.",
    employeeInvalid: "Escolha um funcionário ativo desta empresa.",
    countClosed: "Este inventário já foi aprovado.",
    pendingLines: "Conte todas as linhas antes de aprovar.",
    lineInvalid: "Escolha uma linha deste inventário.",
    descriptionRequired: "Descreva o item encontrado.",
    observedLocationRequired: "Informe onde o bem foi encontrado.",
    unregisteredNoLine:
      "Um item fora do cadastro não tem linha: deixe a linha vazia.",
    noAssetsInScope: "Nenhum bem do cadastro corresponde a este inventário.",
  },
};
