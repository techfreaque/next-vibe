import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  saleType: "Venda",
  feeType: "Tarifa do processador",
  refundType: "Reembolso",
  chargebackType: "Contestação de pagamento",

  title: "Contabilidade de pagamentos",
  review: "Revisar ou contabilizar pagamentos verificados",
  configure: "Configurar uma oferta do catálogo",
  company: "Empresa",
  product: "Produto do catálogo",
  providerStripe: "Stripe",
  providerNow: "NOWPayments",
  providerWhop: "Whop",
  currencyEur: "EUR",
  currencyUsd: "USD",
  currencyPln: "PLN",
  currencyGbp: "GBP",
  provider: "Provedor",
  merchant: "Identificação verificada do estabelecimento",
  offer: "ID da oferta ou do preço no provedor",
  currency: "Moeda",
  recognition: "Reconhecimento da receita",
  immediate: "Reconhecer na venda",
  deferred: "Diferir como passivo",
  receivable: "Conta a receber",
  clearing: "Conta transitória do processador",
  consideration: "Conta de receita ou passivo",
  vat: "Conta de IVA sobre vendas",
  expense: "Conta de despesa com tarifas",
  zeroTax: "Contabilizar vendas sem discriminação do IVA com alíquota de 0%",
  ids: "IDs dos comprovantes verificados",
  dryRun: "Apenas prévia",
  submit: "Executar",
  findEvidence: "Buscar comprovantes",
  evidencePage: "Página de comprovantes",
  moreEvidence: "Próxima página",
  previousEvidence: "Página anterior",
  evidencePageNumber: "Página {{page}}",
  evidenceEmpty:
    "Vincule uma oferta a esta empresa para ver aqui os pagamentos verificados.",
  evidenceSearchEmpty: "Confira a referência ou limpe a busca.",
  clearEvidenceSearch: "Limpar busca",
  searchReference: "Pesquisar pela referência de pagamento",
  salesOnly: "Apenas vendas",
  selectEvidence: "Selecionar comprovativo de pagamento",
  selectedEvidence: "Pagamento selecionado {{number}}",
  removeEvidence: "Remover da seleção",
  openEvidence: "Abrir comprovativos verificados",
  sources: "Comprovantes verificados",
  gross: "Valor bruto",
  tax: "Valor do imposto",
  fee: "Tarifa do provedor",
  receipt: "Referências da fatura e do lançamento contábil",
  posted: "Contabilizado",
  ready: "Pronto para contabilizar",
  saved: "Oferta vinculada",
  alreadyPosted: "Já contabilizado",
  forbidden: "Você não tem permissão nesta empresa.",
  missingEvidence: "O comprovante verificado está indisponível.",
  missingMapping:
    "Vincule a oferta do estabelecimento ao produto correspondente no catálogo.",
  unsupportedCurrency: "Confira a moeda e concilie a conversão à parte.",
  unmatchedTransaction:
    "Vincule o pagamento local verificado antes de contabilizar.",
  unverifiedTax:
    "Obtenha a discriminação verificada dos impostos ou configure a oferta com alíquota zero, se elegível.",
  invalidAccounts:
    "Confira se as contas da empresa estão ativas e se correspondem às funções contábeis.",
  periodMissing:
    "Nenhum período contabilístico abrange esta data. Abra primeiro o período.",
  periodClosed: "Abra o período contábil ou concilie a data do comprovante.",
  unverifiedRefundAllocation:
    "Obtenha o rateio verificado do reembolso ou concilie o reembolso com a venda original.",
  creditsGranted: "Créditos concedidos",
  creditsConsumed: "Créditos usados",
  deferredRefundNeedsReview:
    "Confira quanto do serviço ou pacote de créditos original foi usado. Concilie o reembolso com o passivo restante e a receita reconhecida.",
  feeBillLinked: "Fatura do fornecedor vinculada",
  openFeeEntry: "Conciliar fatura da tarifa",
  openJournal: "Abrir lançamento contábil",
  openInvoice: "Abrir fatura",
  openFeeBill: "Abrir fatura do fornecedor",
  feeNeedsBill:
    "Registre a fatura das tarifas do provedor em Faturas de fornecedores. Confira o imposto antes de contabilizar.",
  taxRegimeConflict:
    "O comprovante indica cobrança de IVA enquanto a empresa era isenta. Concilie o comprovante.",
  inconsistentEvidence:
    "Os dados do comprovante divergem do pagamento registrado no sistema.",
  postingFailed:
    "Não foi possível contabilizar o lançamento. Revise o comprovante e tente de novo.",
  missingProduct:
    "Escolha um produto ativo do catálogo da empresa com SKU e alíquota correta.",
  conflict: "A oferta deste estabelecimento já está vinculada.",
  empty: "Nenhum comprovante verificado corresponde à busca.",
  intro:
    "Vincule um produto do catálogo a uma oferta verificada do estabelecimento para consultar os comprovantes de venda.",
  stripeTest: "Estabelecimento de teste no Stripe",
  stripeLive: "Estabelecimento de produção no Stripe",
  nowMerchant: "Estabelecimento no NOWPayments",
  listError: "Não foi possível carregar os comprovantes contábeis",
  detail: "Confira a empresa e os dados informados. Depois, tente de novo.",
  recognizedRevenue: "Receita reconhecida",
  remainingLiability: "Saldo do passivo",
  recognitionTitle: "Reconhecer receita recebida antecipadamente",
  recognitionDescription:
    "Informe a política de reconhecimento da receita e a data de início da vigência. Para prévia do consumo verificado de créditos, deixe esses campos em branco.",
  recognitionFrom: "Início da vigência da política (YYYY-MM-DD)",
  recognitionAccount: "Conta de receita reconhecida",
  recognitionServicePeriods:
    "Reconhecer receita de períodos de assinatura verificados",
  recognitionExpiry: "Reconhecer créditos expirados elegíveis",
  recognitionEntries: "Movimentações no razão de créditos",
  recognitionPreview: "Prévia do reconhecimento pronta",
  recognitionPosted: "Receita contabilizada",
  recognitionCurrent: "Nenhuma nova movimentação elegível",
  recognitionPolicySaved: "Política de reconhecimento salva",
  recognitionPolicyConflict:
    "A data coincide com a vigência de outra política ou com uma apropriação já contabilizada.",
  recognitionPolicyMissing:
    "Adicione uma política vigente na data da movimentação.",
  recognitionEvidenceMissing:
    "Confira a venda original, o comprovante e a movimentação de créditos.",
  recognitionExpiryReview:
    "Verifique a data de expiração e a política aplicável aos créditos não utilizados.",
  recognitionServiceConflict:
    "O processador enviou datas de prestação de serviço ou valores divergentes. Confira a fatura original antes de reconhecer a receita.",
  recognitionSubscriptionReview:
    "Para reconhecer a receita da assinatura, verifique a alocação por período de prestação do serviço.",
  recognitionInvalidAccounts:
    "Selecione contas ativas de passivo e receita para esta empresa.",
  recognitionPeriodClosed: "Abra o período contábil desta movimentação.",
  recognitionForbidden:
    "Você não tem permissão para reconhecer receita nesta empresa.",
  recognitionFailed:
    "Não foi possível reconhecer a receita. Revise o comprovante e tente de novo.",
  chooseProvider: "Selecione o provedor",
  chooseCurrency: "Selecione a moeda",
  chooseRecognition: "Escolha quando reconhecer a receita",
  noVatAccount:
    "Adicione uma conta ativa de IVA sobre vendas ao plano de contas da empresa para selecioná-la aqui.",
  saveOffer: "Salvar oferta",
  sectionOffer: "Oferta",
  sectionBooks: "Lançamentos contábeis",
  sectionTax: "Impostos",
  chooseAccount: "Selecione uma conta",
  chooseProduct: "Selecione um produto",
  chooseCompanyFirst: "Selecione uma empresa primeiro",
  noMatchingAccount:
    "Nenhuma conta correspondente no plano de contas desta empresa.",
  noMatchingProduct: "Aqui aparecem apenas produtos ativos com SKU.",
  productHint:
    "Produto vendido nesta oferta. O SKU deve corresponder à oferta no processador.",
  receivableHint:
    "Saldo a receber do cliente até a liquidação pelo processador.",
  clearingHint:
    "Registra o valor que o processador já recebeu e ainda precisa repassar.",
  considerationHint:
    "Use uma conta de receita para reconhecimento na venda ou de passivo para receita diferida.",
  vatHint: "Opcional. Necessária quando o provedor informa IVA.",
  expenseHint: "Opcional. Registra as tarifas do processador.",
  merchantHelp: "ID do estabelecimento ou da conta no painel do provedor.",
  merchantPlaceholder: "acct_1Nxxxxxxxx",
  offerHelp: "ID do preço ou produto desta oferta no provedor.",
  offerPlaceholder: "price_1Pxxxxxxxx",
  zeroTaxHelp:
    "Use apenas para produtos com alíquota zero. Sem essa opção, as vendas ficam pendentes de revisão até o provedor enviar um valor de IVA verificado.",
};
