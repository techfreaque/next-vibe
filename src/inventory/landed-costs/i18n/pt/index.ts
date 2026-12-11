import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    method: {
      value: "Por valor",
      quantity: "Por quantidade",
      weight: "Por peso",
    },
  },
  tags: {
    inventory: "estoque",
    landedCost: "custos de aquisição",
  },
  list: {
    title: "Custos de aquisição",
    titleShort: "Custos de aquisição",
    description:
      "Frete, imposto de importação e outros custos de compra somados ao estoque recebido. O que ainda está em estoque fica com custo unitário maior, e o que já foi vendido vai para o custo das mercadorias vendidas (CMV).",
    success: "Custos de aquisição carregados",
    show: "Ver",
    add: "Lançar frete ou imposto",
    addCost: "Adicionar custo",
    empty: "Nenhum custo de aquisição ainda",
    emptyMessage:
      "Vincule uma nota de frete ou de despesas aduaneiras a uma entrega para saber o custo real do seu estoque.",
    booked: "Contabilizado",
    notBooked: "Não contabilizado",
  },
  allocate: {
    title: "Somar frete ou imposto ao estoque",
    titleShort: "Lançar custo de aquisição",
    description:
      "Rateia um custo de frete, alfândega ou manuseio entre os lotes de uma entrega. Calcule primeiro a prévia, depois desligue a prévia para contabilizar.",
    success: "Custo de aquisição salvo",
    submit: "Calcular",
    done: "{{reference}} somado ao estoque",
    previewTitle: "Prévia: nada contabilizado ainda",
    summary:
      "{{inventory}} no estoque disponível, {{cogs}} no CMV, saindo de {{account}}.",
    sourceSection: "Custo",
    lotsSection: "Entrega",
    bookingSection: "Lançamento",
    defaultReference: "Custo de aquisição",
    journalDescription: "Custo de aquisição {{reference}}",
    cogsDescription:
      "Custo de aquisição {{reference}} sobre mercadoria já vendida",
    skip: {
      noPeriods:
        "Não contabilizado: esta empresa não usa períodos contábeis. Os custos unitários foram aumentados.",
    },
    errors: {
      billNotFound: "Esta conta a pagar não existe na empresa.",
      billNotBooked:
        "Só contas recebidas, aprovadas ou pagas podem ir para o estoque. Registre a conta primeiro.",
      billFullyAllocated:
        "O valor líquido desta conta já foi todo somado ao estoque.",
      amountRequired:
        "Informe o valor ou escolha a nota de frete ou de alfândega.",
      overBill:
        "O valor passa do que resta da conta: {{remaining}} {{currency}}.",
      badLots:
        "Não foi possível ler os lotes. Um lote por linha, com peso opcional: LOT-001 = 120.",
      noLots:
        "Nenhum lote encontrado. Informe a referência do recebimento ou os números de lote.",
      lotNotFound: "O lote {{lot}} não existe nesta empresa.",
      lotAmbiguous:
        "O número de lote {{lot}} aparece mais de uma vez. Use o ID do lote.",
      weightMissing: "Falta o peso do lote {{lot}}.",
      noLotValue:
        "O lote {{lot}} não tem custo na moeda da empresa. Rateie por quantidade ou por peso.",
      zeroBasis: "Todos os lotes têm valor, quantidade ou peso zero.",
      badAccount: "Esta conta não aceita lançamentos nesta empresa.",
      accountRequired:
        "Escolha a conta em que o frete ou o imposto foi lançado. A nota não tem linha de custo contabilizada de onde tirar isso.",
      periodClosed:
        "O período contábil desta data está fechado. Escolha uma data em um período aberto.",
      noPeriod: "Nenhum período contábil cobre esta data. Abra um primeiro.",
      missingAccounts:
        "Crie primeiro no plano de contas uma conta de estoque e uma conta de CMV.",
      postingFailed: "Não foi possível registrar o lançamento.",
    },
  },
  fields: {
    companyId: "Empresa",
    currency: "Moeda",
    allocations: "Custos somados",
    lots: "Lotes",
    billId: "Nota de frete ou alfândega",
    billIdHint:
      "A nota de onde vem o custo. Sem valor informado, usa o valor líquido dela.",
    amount: "Valor",
    amountHint: "Valor líquido na moeda da empresa, sem impostos recuperáveis.",
    method: "Ratear por",
    methodHint:
      "Valor: pelo valor de compra de cada lote. Quantidade: por unidade. Peso: pelos pesos que você informar.",
    receipt: "Referência do recebimento",
    receiptHint:
      "Todos os lotes recebidos com esta referência entram no rateio.",
    lotsInput: "Lotes",
    lotsInputHint:
      "Números ou IDs de lote, um por linha. Para ratear por peso, inclua o peso: LOT-001 = 120",
    lotsPlaceholder: "LOT-2026-001 = 120\nLOT-2026-002 = 80",
    counterAccountId: "Custo lançado em",
    counterAccountIdHint:
      "Onde o frete ou o imposto está agora. Em branco, usa a conta de despesa da nota.",
    reference: "Referência",
    referenceHint: "Aparece no lançamento. Em branco, usa o número da nota.",
    date: "Data do lançamento",
    dateHint: "AAAA-MM-DD. Em branco significa hoje.",
    datePlaceholder: "2026-12-31",
    note: "Observação",
    preview: "Só prévia",
    previewHint:
      "Mostra o rateio sem contabilizar. Desligue para contabilizar.",
    inventoryAmount: "No estoque",
    cogsAmount: "No CMV",
    journalEntry: "Lançamento contábil",
    skipReason: "Não contabilizado porque",
    supplier: "Fornecedor",
    lotCount: "Lotes",
    lotNumber: "Lote",
    product: "Produto",
    warehouse: "Depósito",
    receivedAt: "Recebido em",
    onHand: "Em estoque / recebido",
    unitCost: "Custo unitário",
    landedSoFar: "Somado até agora",
    basis: "Base",
    unitCostChange: "Custo unitário antes → depois",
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
        "Para lançar custos de aquisição você precisa de permissão de contador, administrador ou dono nesta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Esta empresa ou este lote não existe.",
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
      description:
        "O período está fechado ou os dados mudaram. Recarregue e tente de novo.",
    },
  },
};
