import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Item",
    positionNumberHelp: "Número do item, por exemplo 01.020.",
    section: "Seção",
    sectionHelp: "Seção sob a qual a linha fica.",
    unit: "Unidade",
    unitHelp:
      "Unidade da quantidade como código UN/ECE: H87 peça, HUR hora, DAY dia, MTR metro, MTK metro quadrado, MTQ metro cúbico, KGM kg, TNE tonelada, LTR litro, KMT km, SET jogo, LS verba, C62 unidade.",
  },
  figureNames: {
    matchingOrders: "Número de pedidos de venda",
  },
  category: "Vendas",
  tags: {
    sales: "Vendas",
    order: "Pedido de venda",
    delivery: "Entrega",
    invoice: "Fatura",
  },
  enums: {
    deliveryKind: { delivery: "Entrega", return: "Devolução" },
    returnSettlement: {
      credit: "Nota de crédito",
      replace: "Enviar substituição",
      stockOnly: "Só devolver ao estoque",
    },
    saleStep: {
      deal: "Oportunidade",
      quote: "Orçamento",
      order: "Pedido",
      delivery: "Entrega",
      return: "Devolução",
      invoice: "Fatura",
      creditNote: "Nota de crédito",
    },
    saleStepStatus: {
      running: "Em andamento",
      won: "Ganha",
      lost: "Perdida",
      draft: "Rascunho",
      withCustomer: "Com o cliente",
      accepted: "Aceito",
      declined: "Recusado",
      expired: "Expirado",
      unpaid: "Em aberto",
      partlyPaid: "Parcialmente paga",
      paid: "Paga",
    },
    orderStatus: {
      draft: "Rascunho",
      confirmed: "Confirmado",
      partiallyDelivered: "Entregue em parte",
      delivered: "Entregue",
      cancelled: "Cancelado",
    },
    invoiceStatus: {
      nothing: "Ainda nada a faturar",
      toInvoice: "A faturar",
      partiallyInvoiced: "Faturado em parte",
      invoiced: "Faturado por completo",
    },
    invoiceKind: {
      regular: "Fatura",
      downPayment: "Fatura de adiantamento",
    },
    invoiceMode: {
      delivered: "Quantidades entregues",
      downPayment: "Adiantamento",
      lines: "Quantidades escolhidas",
    },
  },
  errors: {
    stockShort:
      "{{product}}: você quer entregar {{needed}}, mas em {{warehouse}} só há {{available}} disponíveis.",
    stockShortElsewhere:
      "{{product}}: você quer entregar {{needed}}, mas em {{warehouse}} só há {{available}} disponíveis. {{other}} tem {{otherAvailable}}. Escolha esse depósito ou entregue menos.",
    overReturn:
      "Você só pode receber de volta o que o cliente recebeu e ainda não devolveu.",
    returnReplay: "Este ID de devolução já foi usado com outras quantidades.",
    returnDraftInvoice:
      "Esta mercadoria está em um rascunho de fatura. Emita a fatura primeiro ou exclua o rascunho.",
    returnNoInvoice:
      'Nenhuma fatura corresponde a esta mercadoria. Escolha "Só devolver ao estoque" e crie a nota de crédito pela fatura.',
    validation: {
      title: "Confira o pedido",
      description: "Alguns dados estão faltando ou fora do limite.",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Entre na sua conta para trabalhar com pedidos de venda.",
    },
    forbidden: {
      title: "Sem acesso",
      description: "Seu perfil nesta empresa não permite essa ação.",
    },
    notFound: {
      title: "Pedido não encontrado",
      description: "O pedido não existe ou pertence a outra empresa.",
    },
    conflict: {
      title: "Não é possível neste status",
      description: "O pedido foi alterado. Recarregue e tente de novo.",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível salvar o pedido. Tente de novo.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Algo deu errado. Tente de novo.",
    },
    network: {
      title: "Sem conexão",
      description: "Verifique sua conexão e tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro.",
    },
    invalidReference:
      "Cliente, endereço de entrega, depósito ou produto não pertence a esta empresa.",
    invalidLine:
      "Cada item precisa de descrição, quantidade acima de 0, preço de 0 ou mais, desconto de 0 a 100 % e alíquota de 0 a 100 %.",
    invalidCurrency: "Esta moeda não é aceita em faturas.",
    notDraft: "Só pedidos em rascunho podem ser editados.",
    notOpen:
      "Confirme o pedido primeiro. Pedidos cancelados não podem ser entregues nem faturados.",
    noLines: "Adicione pelo menos um item antes de confirmar.",
    cancelBlocked:
      "Já houve entrega ou faturamento. Não é mais possível cancelar.",
    overDelivery:
      "Não é possível entregar mais do que o saldo em aberto do item.",
    noWarehouse: "Escolha o depósito de onde a mercadoria sai.",
    insufficientStock: "Estoque insuficiente no depósito para esta entrega.",
    noCogsAccounts:
      "Configure uma conta de custo das mercadorias vendidas (CMV) e uma conta de estoque antes de entregar itens estocáveis.",
    posting:
      "Não foi possível lançar o CMV. Verifique se o período contábil está aberto.",
    nothingToInvoice: "Ainda não há nada a faturar neste pedido.",
    overInvoice:
      "Não é possível faturar mais do que o saldo em aberto do item.",
    downPaymentInvalid:
      "Informe um percentual de adiantamento acima de 0 ou um valor fixo acima de 0, não os dois.",
    downPaymentTooLarge:
      "Os adiantamentos passariam do valor em aberto do pedido.",
    finalNotPositive:
      "Depois de abater os adiantamentos, esta fatura ficaria em 0 ou menos. Fature uma quantidade maior.",
    deliveryReplay: "Este ID de entrega já foi usado com outras quantidades.",
  },
  fields: {
    returnId: {
      label: "ID da devolução",
      description:
        "Envie o mesmo ID para repetir uma devolução sem registrá-la duas vezes.",
    },
    returnLines: {
      label: "Quantidades devolvidas",
      description: "Item do pedido e quantidade que o cliente devolve.",
    },
    returnReason: {
      label: "Motivo",
      description: "Aparece na nota de crédito.",
      placeholder: "ex.: Chegou riscado",
    },
    settlement: {
      label: "O que o cliente recebe?",
      description: "Uma nota de crédito, uma substituição ou nada.",
    },
    returnWarehouseId: {
      label: "Devolver para",
      description:
        "Deixe vazio para a mercadoria voltar ao depósito de onde saiu.",
    },
    recordType: {
      label: "Tipo de documento",
      description: "O documento de onde você parte.",
    },
    recordId: {
      label: "Documento",
      description: "ID do documento de onde você parte.",
    },
    companyId: {
      label: "Empresa",
      description: "A empresa que vende.",
      placeholder: "Selecione a empresa",
    },
    orderId: {
      label: "Pedido de venda",
      description: "O pedido em que você vai trabalhar.",
    },
    partnerId: {
      label: "Cliente",
      description: "O cliente dos seus contatos.",
      placeholder: "Selecione o cliente",
    },
    deliveryPartnerId: {
      label: "Endereço de entrega",
      description:
        "Entregar em outro endereço do cliente. Em branco, entrega no endereço do cliente.",
      placeholder: "Mesmo do cliente",
    },
    projectId: {
      label: "Projeto",
      description: "O trabalho a que pertence",
      placeholder: "Escolha um projeto",
    },
    warehouseId: {
      label: "Sai do depósito",
      description: "O depósito que entrega os itens estocáveis.",
      placeholder: "Selecione o depósito",
    },
    currency: {
      label: "Moeda",
      description:
        "Moeda dos preços e faturas. Em branco, usa a moeda da empresa.",
      placeholder: "Moeda da empresa",
    },
    commitmentDate: {
      label: "Data de entrega",
      description: "A data prometida ao cliente.",
      placeholder: "Escolha uma data",
    },
    customerReference: {
      label: "Referência do cliente",
      description:
        "O número do pedido de compra do cliente, impresso nas faturas.",
      placeholder: "ex.: PC 4711",
    },
    paymentTermsDays: {
      label: "Prazo de pagamento (dias)",
      description:
        "Dias até o vencimento das faturas. Em branco, usa o prazo do cliente.",
      placeholder: "ex.: 30",
    },
    notes: {
      label: "Observações",
      description: "Observações internas do pedido.",
      placeholder: "Opcional",
    },
    lines: {
      replaceDescription:
        "A nova lista completa de linhas. Omita para manter as salvas.",
      label: "Itens",
      description:
        "Produtos ou serviços com quantidade, preço, desconto e alíquota.",
    },
    lineId: {
      label: "Item",
      description: "O item do pedido.",
    },
    productId: {
      label: "Produto",
      description: "Produto do catálogo. Produtos físicos saem do estoque.",
      placeholder: "Item de texto livre",
    },
    description: {
      label: "Descrição",
      description: "Texto exibido no pedido e na fatura.",
      placeholder: "ex.: Mesa de carvalho 180 cm",
    },
    quantity: {
      label: "Quantidade",
      description: "Unidades pedidas.",
      placeholder: "1",
    },
    unitPrice: {
      label: "Preço unitário",
      description:
        "Preço líquido por unidade antes do desconto. Depois de escolher um produto, deixe vazio para usar a tabela de preços do cliente.",
      placeholder: "0.00",
    },
    discountPercent: {
      label: "Desconto %",
      description:
        "Desconto do item em percentual, aplicado antes dos impostos.",
      placeholder: "0",
    },
    taxRate: {
      label: "Alíquota",
      description: "Alíquota do imposto em decimal, ex.: 0.18 para 18 %.",
      placeholder: "0.18",
    },
    status: {
      label: "Status",
      description: "Status de entrega do pedido.",
      placeholder: "Todos os status",
    },
    invoiceStatus: {
      label: "Faturamento",
      description: "Quanto do pedido já foi faturado.",
      placeholder: "Todos",
    },
    search: {
      label: "Buscar",
      description: "Número do pedido, cliente ou referência do cliente.",
      placeholder: "Buscar pedidos",
    },
    page: { label: "Página", description: "Número da página." },
    pageSize: { label: "Por página", description: "Pedidos por página." },
    deliveryId: {
      label: "ID da entrega",
      description:
        "Envie o mesmo ID de novo para repetir uma entrega sem duplicar.",
    },
    deliveryLines: {
      label: "Quantidades a entregar",
      description: "Item do pedido e a quantidade enviada agora.",
    },
    mode: {
      label: "O que faturar",
      description:
        "Quantidades entregues, um adiantamento ou quantidades escolhidas.",
    },
    downPaymentPercent: {
      label: "Adiantamento %",
      description: "Percentual do valor líquido do pedido.",
      placeholder: "ex.: 30",
    },
    downPaymentAmount: {
      label: "Valor do adiantamento",
      description:
        "Valor líquido fixo antes dos impostos, dividido pelas alíquotas do pedido.",
      placeholder: "ex.: 500",
    },
    invoiceLines: {
      label: "Quantidades a faturar",
      description: "Item do pedido e a quantidade faturada agora.",
    },
    dueDate: {
      label: "Vencimento",
      description: "Em branco, usa o prazo de pagamento do pedido.",
      placeholder: "Escolha uma data",
    },
  },
  response: {
    returnNumber: "Devolução",
    creditNotes: "Notas de crédito",
    steps: "Etapas",
    id: "ID do pedido",
    orderNumber: "Pedido",
    partnerName: "Cliente",
    status: "Status",
    invoiceStatus: "Faturamento",
    orderDate: "Data do pedido",
    commitmentDate: "Data de entrega",
    currency: "Moeda",
    subtotal: "Líquido",
    taxAmount: "Impostos",
    total: "Total",
    createdAt: "Criado em",
    customerReference: "Referência do cliente",
    projectName: "Projeto",
    warehouseName: "Sai do depósito",
    deliveryPartnerName: "Endereço de entrega",
    paymentTermsDays: "Prazo de pagamento (dias)",
    estimateId: "Orçamento",
    lines: "Itens",
    deliveries: "Entregas",
    invoices: "Faturas",
    deliveryNumber: "Romaneio",
    deliveryId: "ID da entrega",
    journalEntryId: "Lançamento contábil",
    totalCogs: "CMV",
    invoiceId: "ID da fatura",
    invoiceAmount: "Total da fatura",
    invoiceKind: "Tipo",
    lineCount: "Itens",
    canWrite: "Pode editar",
    canInvoice: "Pode faturar",
  },
  orderCreate: {
    title: "Novo pedido",
    titleShort: "Novo pedido",
    description:
      "Informe o que o cliente pediu, com preços, descontos e impostos. Fica como rascunho até você confirmar.",
    success: {
      title: "Pedido criado",
      description: "O rascunho do pedido foi salvo.",
    },
    widget: {
      more: "Mais detalhes",
      addLine: "Adicionar item",
      removeLine: "Remover",
      submit: "Criar pedido",
      openOrder: "Abrir pedido",
      back: "Voltar",
      lineTotal: "Líquido do item",
    },
  },
  orderList: {
    title: "Pedidos de venda",
    titleShort: "Pedidos",
    description:
      "Pedidos de venda por cliente, status de entrega e de faturamento.",
    success: {
      title: "Pedidos carregados",
      description: "A lista de pedidos está atualizada.",
    },
    widget: {
      newOrder: "Novo pedido",
      empty: "Nenhum pedido de venda ainda.",
      emptyFiltered: "Nenhum pedido atende a esses filtros.",
      clearFilters: "Limpar filtros",
      loading: "Carregando pedidos",
      back: "Voltar",
      order: "pedido",
      orders: "pedidos",
      toInvoice: "A faturar",
      presetDrafts: "Rascunhos",
      presetToDeliver: "A entregar",
      presetToInvoice: "A faturar",
      colOrder: "Pedido",
      colDate: "Data",
      colTotal: "Total",
      colStatus: "Status",
      retry: "Tentar de novo",
    },
  },
  orderGet: {
    title: "Pedido de venda",
    titleShort: "Pedido",
    description: "Um pedido de venda com itens, entregas e faturas.",
    success: {
      title: "Pedido carregado",
      description: "O pedido está atualizado.",
    },
    widget: {
      takeBack: "Receber devolução",
      colReturned: "Devolvido",
      openQuote: "Abrir orçamento",
      nextConfirm: "Confirme o pedido. Depois você pode entregar e faturar.",
      nextAddLine: "Adicione o primeiro item.",
      nextDeliver: "Ainda há mercadoria para entregar.",
      nextInvoice:
        "O cliente tem mercadoria que ainda não está em nenhuma fatura.",
      nextIssue: "O rascunho da fatura ainda não foi emitido.",
      nextPayment: "O cliente ainda deve {{amount}} a você.",
      select: "Abrir pedido",
      back: "Voltar",
      edit: "Editar",
      addLine: "Adicionar item",
      removeLine: "Remover",
      confirm: "Confirmar pedido",
      cancel: "Cancelar pedido",
      deliver: "Entregar",
      invoice: "Criar fatura",
      tabLines: "Itens",
      tabDeliveries: "Entregas",
      tabInvoices: "Faturas",
      noLines: "Nenhum item ainda. Adicione o primeiro produto ou serviço.",
      noDeliveries: "Nada entregue ainda.",
      noInvoices: "Nenhuma fatura ainda.",
      colDescription: "Descrição",
      colQuantity: "Qtd.",
      colPrice: "Preço unit.",
      colDiscount: "Desc.",
      colTax: "Imposto",
      colNet: "Líquido",
      colDelivered: "Entregue",
      colInvoiced: "Faturado",
      customer: "Cliente e entrega",
      orderDetails: "Pedido",
      deliveryDetails: "Entrega",
      fromQuote: "Do orçamento",
      openInvoice: "Abrir fatura",
      printDeliveryNote: "Imprimir romaneio",
      deliveryNote: "Romaneio de entrega",
      deliveredOn: "Entregue em",
      cogs: "Custo lançado",
      shipTo: "Entregar em",
      signature: "Recebido por (nome, assinatura, data)",
      noValue: "-",
    },
  },
  orderUpdate: {
    title: "Editar pedido de venda",
    titleShort: "Editar pedido",
    description:
      "Altere cliente, datas, condições ou observações de um pedido em rascunho.",
    success: {
      title: "Pedido salvo",
      description: "Suas alterações foram salvas.",
    },
    widget: {
      submit: "Salvar alterações",
      back: "Voltar ao pedido",
      blocked: "Só pedidos em rascunho podem ser editados.",
    },
  },
  orderLineAdd: {
    title: "Adicionar item ao pedido",
    titleShort: "Adicionar item",
    description: "Adicione um produto ou serviço a um pedido em rascunho.",
    success: {
      title: "Item adicionado",
      description: "Os totais do pedido foram atualizados.",
    },
    widget: {
      submit: "Adicionar item",
      back: "Voltar ao pedido",
    },
  },
  orderLineRemove: {
    title: "Remover item do pedido",
    titleShort: "Remover item",
    description: "Remova um item de um pedido em rascunho.",
    success: {
      title: "Item removido",
      description: "Os totais do pedido foram atualizados.",
    },
    widget: {
      consequence: "O item sai do pedido e os totais são recalculados.",
      submit: "Remover item",
    },
  },
  orderConfirm: {
    title: "Confirmar pedido",
    titleShort: "Confirmar",
    description:
      "Confirme um pedido em rascunho. Os itens ficam travados e o pedido pode ser entregue e faturado.",
    success: {
      title: "Pedido confirmado",
      description: "Agora você pode entregar e faturar.",
    },
    widget: {
      consequence:
        "Itens e preços ficam travados. Entregas e faturas já podem começar.",
      blocked:
        "Só pedidos em rascunho com pelo menos um item podem ser confirmados.",
    },
  },
  orderCancel: {
    title: "Cancelar pedido",
    titleShort: "Cancelar",
    description: "Cancele um pedido que ainda não tem entregas nem faturas.",
    success: {
      title: "Pedido cancelado",
      description: "O pedido continua na lista como cancelado.",
    },
    widget: {
      consequence:
        "O pedido é encerrado. Nada foi entregue nem faturado, então estoque e contabilidade não mudam.",
      blocked:
        "Já houve entrega ou faturamento, por isso o pedido não pode ser cancelado.",
    },
  },
  orderDeliver: {
    title: "Entregar mercadorias",
    titleShort: "Entregar",
    description:
      "Entregue todo ou parte do saldo em aberto. A mercadoria sai do estoque e o CMV é lançado.",
    success: {
      title: "Entrega registrada",
      description: "Baixa de estoque e CMV lançados.",
    },
    widget: {
      inStock: "em estoque",
      open: "em aberto",
      submit: "Registrar entrega",
      nothingOpen: "Tudo neste pedido já foi entregue.",
      consequence: "A mercadoria sai do estoque. O lançamento é feito sozinho.",
    },
  },
  orderReturn: {
    title: "Receber devolução",
    titleShort: "Devolução",
    description:
      "Receba de volta mercadoria entregue. Ela volta ao estoque e o cliente recebe uma nota de crédito ou uma substituição.",
    success: {
      title: "Devolução recebida",
      description: "Estoque e pedido voltaram a bater.",
    },
    widget: {
      origin: "De onde saiu",
      submit: "Receber devolução",
      open: "com o cliente",
      nothingOpen: "O cliente não tem mercadoria deste pedido para devolver.",
      openCreditNote: "Abrir nota de crédito",
      consequenceCredit:
        "A mercadoria volta ao estoque. O que já foi faturado vira nota de crédito.",
      consequenceReplace:
        "A mercadoria volta ao estoque. No pedido ela fica de novo pendente para você entregar a substituição.",
      consequenceStock:
        "A mercadoria volta ao estoque. O cliente não recebe nota de crédito.",
    },
  },
  saleTrail: {
    title: "Caminho de uma venda",
    titleShort: "Caminho",
    description:
      "Mostra todos os documentos de uma venda em ordem: oportunidade, orçamento, pedido, entregas, faturas e notas de crédito.",
    success: {
      title: "Caminho carregado",
      description: "Todos os documentos desta venda estão aqui.",
    },
    widget: { heading: "Esta venda" },
  },
  orderInvoice: {
    title: "Faturar pedido",
    titleShort: "Faturar",
    description:
      "Crie um rascunho de fatura para quantidades entregues, um adiantamento ou quantidades escolhidas. Os adiantamentos são abatidos na fatura final.",
    success: {
      title: "Rascunho de fatura criado",
      description: "Revise e envie a partir da fatura.",
    },
    widget: {
      submit: "Criar rascunho de fatura",
      openInvoice: "Abrir fatura",
      open: "em aberto",
      downPaymentDeduction: "Adiantamento abatido",
      downPaymentLine: "Adiantamento",
      downPaymentHint:
        "Informe um percentual ou um valor líquido fixo. Os impostos entram conforme as alíquotas do pedido.",
      nothingOpen: "Nada a faturar.",
    },
  },
  measurement: {
    rules: {
      none: "Descontar todos os vãos",
      vobPlaster: "VOB/C DIN 18350 reboco: vãos até 2,5 m² não são descontados",
      vobPaint: "VOB/C DIN 18363 pintura: vãos até 2,5 m² não são descontados",
      vobTiles: "VOB/C DIN 18352 azulejos: vãos até 0,1 m² não são descontados",
    },
    name: "Medição em obra",
    fields: {
      sheetId: "Folha de medição",
      orderId: "Pedido",
      orderIdHelp: "O pedido cujas posições você mede",
      projectId: "Projeto",
      projectIdHelp: "Sem pedido: meça para todos os pedidos de um projeto",
      title: "Nome da folha",
      titleHelp: "Por exemplo o andar ou a parte do prédio",
      measuredOn: "Medido em",
      overMeasure: "Regra de vãos",
      overMeasureHelp:
        "Escolha uma regra VOB/C apenas se o contrato incluir a VOB/C. Vale para m² e não pode ser mudada depois.",
      entryId: "Linha de medição",
      orderLineId: "Posição",
      orderLineIdHelp:
        "A linha do pedido que você mede. Deixe vazio para uma posição surgida na obra.",
      positionNumber: "Número da posição",
      description: "O que é medido",
      unit: "Unidade",
      place: "Cômodo ou local",
      placeExample: "Banheiro, parede norte",
      formula: "Fórmula",
      formulaHelp: "Por exemplo 4,20 x 2,60. Vírgula ou ponto.",
      openings: "Vãos a descontar",
      openingsHelp:
        "Um por sinal de mais, por exemplo 1,01 x 2,13 + 1,20 x 1,40",
    },
    response: {
      order: "Pedido",
      project: "Projeto",
      customer: "Cliente",
      rows: "Linhas",
      billedRows: "Linhas faturadas",
      sheets: "Folhas de medição",
      positions: "Posições",
      entries: "Linhas de medição",
      quantity: "Quantidade",
      deducted: "Descontado",
      positionTotal: "Total da posição",
      filename: "Nome do arquivo",
      deleted: "Excluído",
    },
    create: {
      title: "Nova folha de medição",
      description: "Inicie uma medição para um pedido ou projeto",
      submit: "Começar a medir",
      success: "Folha criada",
    },
    list: {
      title: "Medições",
      description: "As folhas de medição de um pedido ou projeto",
      empty: "Nada medido ainda",
      loaded: "Folhas carregadas",
    },
    get: {
      title: "Folha de medição",
      description: "Posições com locais, fórmulas e somas",
      loaded: "Folha carregada",
      add: "Medir",
      pdf: "PDF para assinar",
      delete: "Excluir folha",
      none: "Sem linhas. Toque em Medir para adicionar a primeira.",
      ordered: "Encomendado",
      measured: "Medido",
      allSheets: "Todas as folhas",
      billed: "Em uma fatura",
      edit: "Alterar",
      remove: "Remover",
      notDeducted: "Não descontado",
      outsideOrder: "Fora do pedido. Adicione a um pedido para faturar.",
    },
    entry: {
      title: "Medir",
      editTitle: "Alterar linha",
      description: "Registre uma medida: local, fórmula e vãos",
      submit: "Salvar linha",
      success: "Salvo",
      newPosition: "Outra posição",
      back: "Voltar à folha",
    },
    entryRemove: {
      title: "Remover linha",
      description: "Remova uma linha de medição da folha",
      success: "Linha removida",
    },
    delete: {
      title: "Excluir folha",
      description: "Exclua uma folha de medição com todas as linhas",
      success: "Folha excluída",
      consequence: "As linhas e quantidades serão perdidas.",
    },
    pdf: {
      title: "Medição em PDF",
      description: "A folha em PDF com espaço para as duas assinaturas",
      success: "PDF criado",
      download: "Baixar PDF",
    },
    formulaErrors: {
      empty: "{{field}}: digite um número ou uma fórmula.",
      character:
        "{{field}}: “{{found}}” no caractere {{position}} não é reconhecido.",
      number:
        "{{field}}: “{{found}}” não é um número. Só uma vírgula ou ponto, sem separador de milhar.",
      incomplete: "{{field}}: falta um número no final.",
      bracket: "{{field}}: parêntese sem par no caractere {{position}}.",
      divideByZero: "{{field}}: divisão por zero no caractere {{position}}.",
      tooLarge: "{{field}}: a fórmula ou o resultado é grande demais.",
      notPositive:
        "Nada sobra: os descontos são iguais ou maiores que a medida.",
    },
    errors: {
      billedRow: "Esta linha está em uma fatura. Anule-a para alterar.",
      orderOrProject: "Escolha um pedido ou um projeto.",
      foreignLine: "Esta posição não pertence ao pedido ou projeto da folha.",
      descriptionRequired: "Diga o que mede ou escolha uma posição.",
      nothingMeasured: "Nada deste pedido foi medido ainda.",
      belowInvoiced:
        "{{position}}: já foram faturados {{invoiced}}, mais que os {{measured}} medidos. Anule ou credite a fatura antes.",
    },
    invoice: {
      mode: "Quantidades medidas",
      final: "A medição está completa",
      finalHelp:
        "As posições medidas ficam faturadas por completo, mesmo abaixo do pedido, e os adiantamentos são descontados. Desligue para uma fatura parcial.",
      note: "Quantidades conforme a medição:",
      noteLine: "{{position}}: medido {{measured}}, encomendado {{ordered}}",
      now: "Faturado agora",
      invoiced: "Faturado",
    },
  },
};
