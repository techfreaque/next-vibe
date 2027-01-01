import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { tax: "Impostos", vatReturn: "Declaração de IVA" },
  title: "Rascunho da declaração de IVA",
  titleShort: "Rascunho de IVA",
  description:
    "Prepare o rascunho da declaração de IVA e exporte os valores para revisão.",
  company: {
    label: "Empresa",
    description: "Empresa para a qual você quer preparar a declaração",
  },
  workflow: {
    filingDue: "Entregue a declaração até {{date}}, o prazo normal.",
    excludedNotice:
      "Faltam {{amount}} de imposto no rascunho. Confira os comprovantes sinalizados.",
    openOriginals: "Abrir comprovantes originais",
    handOver: "Entregar lançamentos e documentos (DATEV)",
    documents: "Ver notas e comprovantes",
    adviser: "Para sua contabilidade",
    overview: "Resumo",
    detail: "Declaração e envio",
    scope:
      "Veja os comprovantes registrados no período. O imposto de algumas compras é calculado à parte. Os valores excluídos estão sinalizados.",
    empty: "Nenhum comprovante encontrado.",
    search: "Buscar pelo número do comprovante",
    more: "Mostrar mais comprovantes",
    file: "Baixar planilha para sua contabilidade",
    saved:
      "A planilha está disponível para baixar. Envie-a à contabilidade com os comprovantes originais e esclareça os pontos marcados. A declaração ainda precisa ser entregue.",
    draft: "Rascunho · confira o valor antes de pagar",
    source: "Tipo de comprovante",
    date: "Data considerada",
    tax: "Valor do imposto",
    excluded: "Excluído do rascunho",
    separate: "Imposto calculado à parte",
    fileTooLarge:
      "A planilha é grande demais. Baixe a tabela da declaração e confira os comprovantes separadamente.",
    reference: "Número do comprovante",
    taxBase: "Valor sem imposto",
    noPayment: "Nada a pagar",
    periodError: "Escolha um período válido.",
  },
  period: {
    label: "Período",
    description:
      "Mês ou trimestre. As pequenas empresas alemãs também podem indicar o ano civil.",
    month: "{{month}} de {{year}}",
    quarter: "{{quarter}}º trimestre de {{year}}",
  },
  disclaimer:
    "Confira os valores antes de enviar a declaração pelo portal fiscal.",
  summary: "{{company}}, de {{from}} a {{to}}",
  formats: {
    DE_UST_ANNUAL: "Declaração anual de IVA alemão",
    SK_DPH: "Planilha da declaração de IVA da Eslováquia (modelo DPHv25)",
    DE_USTVA: "Declaração de IVA alemã (UStVA)",
    DE_EUR_SMALL_BUSINESS:
      "Resumo EÜR (regime de pequenas empresas, § 19 UStG)",
    AT_UVA: "Declaração de IVA austríaca (U30)",
    AT_EA_SMALL_BUSINESS:
      "Resumo de receitas e despesas (§ 6 Abs. 1 Z 27 UStG)",
    GENERIC_VAT: "Resumo da declaração de IVA por alíquota",
  },
  dueByFormat: {
    DE_UST_ANNUAL:
      "Digite os números na declaração anual de IVA no Mein ELSTER. Seus adiantamentos ainda serão descontados.",
    SK_DPH: "Envie por via eletrônica até o dia 25 do mês seguinte.",
    DE_USTVA: "Envie pelo ELSTER até o dia 10 do mês seguinte.",
    DE_EUR_SMALL_BUSINESS:
      "Envie o EÜR anual com a declaração de imposto de renda.",
    AT_UVA:
      "Envie pelo FinanzOnline até o dia 15 do segundo mês seguinte ao período.",
    AT_EA_SMALL_BUSINESS: "Resumo anual de receitas para pequenas empresas.",
    GENERIC_VAT: "Consulte o prazo de envio com a autoridade fiscal local.",
  },
  smallBusiness: {
    title:
      "O regime de isenção para pequenas empresas dispensa a declaração de IVA",
    body: {
      DE_UST_ANNUAL: "",
      SK_DPH: "Esta empresa não tem registro de IVA.",
      DE_USTVA: "Não é preciso enviar a UStVA periódica.",
      DE_EUR_SMALL_BUSINESS:
        "A isenção do § 19 aplica-se às suas vendas. Declare o IVA devido pelo § 13b nos períodos em causa. O resumo EÜR está abaixo.",
      AT_UVA: "Não é preciso enviar a UVA periódica.",
      AT_EA_SMALL_BUSINESS:
        "Esta empresa usa a isenção para pequenas empresas do § 6 Abs. 1 Z 27 UStG. Consulte abaixo o resumo de receitas e despesas do período.",
      GENERIC_VAT: "Este regime fiscal dispensa a declaração de IVA.",
    },
  },
  xmlSection: {
    SK_DPH: "Declaração de controle (KV DPH)",
    DE_USTVA: "XML da UStVA para o ELSTER",
    DE_EUR_SMALL_BUSINESS: "Exportação em XML",
    AT_UVA: "XML da UVA para o FinanzOnline (U30)",
    AT_EA_SMALL_BUSINESS: "Exportação em XML",
    GENERIC_VAT: "Exportação em XML",
  },
  enums: {
    vatXmlValidation: {
      noXml: "Este relatório só está disponível em CSV.",
      portalUpload:
        "Baixe o arquivo, entre no Mein ELSTER, abra a declaração provisória de IVA (UStVA) e escolha carregar dados do formulário. O portal preenche os campos e os confere. Compare os números e envie a declaração por lá. Antes disso ela não está entregue.",
      draftOnly: "Você pode baixar um rascunho XML sem validação para revisar.",
      unsupportedPeriod:
        "Não há um esquema XML disponível para este período. Use o formulário aplicável ao período selecionado.",
      validatorUnavailable:
        "O serviço de validação XML está indisponível. Tente novamente mais tarde.",
      schemaUnavailable:
        "O esquema XML local está indisponível. Tente novamente mais tarde.",
      invalid:
        "O XML não passou na validação XSD. Reveja os dados da empresa e as transações.",
      valid:
        "O XML passou na validação XSD. Confira os valores antes de enviar a declaração.",
    },
  },
  headline: {
    title: "Resumo",
    outputVat: "IVA nas vendas",
    outputVatHint: "Cobrado dos clientes, incluindo autoliquidação",
    inputVat: "IVA dedutível",
    inputVatHint: "Pago em faturas de fornecedores",
    netDue: "IVA a pagar",
    refund: "IVA a recuperar",
  },
  reconciliation: {
    openDocument: "Abrir documento",
    hide: "Ocultar",
    show: "Mostrar",
    uncheckedHint:
      "Foram lançados sem os dados fiscais, por exemplo por importação. Os valores estão na declaração. Compare o IVA com o documento original.",
    unchecked: "Não foi possível verificar sozinho: {{count}}",
    differences: "Não batem: {{count}}",
    allGood: "Todos os documentos batem com a contabilidade.",
    title: "Verificação antes de enviar",
    summary: "Vale olhar {{affected}} de {{checked}} documentos.",
    empty:
      "Não há faturas de venda nem de fornecedor contabilizadas neste período.",
    scope: "O IVA de cada fatura é comparado com o que foi lançado.",
    profileUnavailable:
      "Não há perfil de IVA específico para o país desta empresa.",
    sourceDelta: "Diferenças nos documentos {{amount}}",
    inputDelta: "Diferenças no IVA das compras {{amount}}",
    outputDelta: "Diferenças no IVA das vendas {{amount}}",
    reversal: "Estorno",
    taxDate: "Data fiscal {{date}}",
    line: "Linha {{number}}",
    openJournal: "Abrir lançamento",
    document: {
      invoice: "Fatura de venda",
      creditNote: "Nota de crédito",
      bill: "Fatura de fornecedor",
      expenseReport: "Relatório de despesas",
      supplierCreditNote: "Nota de crédito do fornecedor",
    },
    reason: {
      sourceAmount: "O IVA desta linha não é quantidade × preço × taxa.",
      postedAmount: "A contabilidade tem um IVA diferente do documento.",
      unresolvedRate: "Esta taxa de IVA está certa para o país e a data?",
      missingHistory: "Este documento não tem dados fiscais guardados.",
      missingLines: "Este documento não tem linhas para verificar.",
      sourceTotals: "As linhas não somam o total do documento.",
      missingPosting: "Este documento ainda não foi lançado.",
      postingLink:
        "Confira o vínculo entre o documento e o lançamento contábil.",
      postingPeriod:
        "A data do lançamento está fora do período contábil indicado.",
      postingCurrency:
        "O IVA foi contabilizado em moeda diferente da que consta no comprovante.",
      reversalLink: "Confira o vínculo com o lançamento original.",
      reverseCharge:
        "Confirme a base, a alíquota, a data ou o direito à dedução na autoliquidação.",
      reversalAmount: "O estorno de IVA difere dos lançamentos originais.",
    },
    amount: {
      source: "Calculado {{expected}} · Registrado {{actual}}",
      input: "IVA esperado nas compras {{expected}} · Contabilizado {{actual}}",
      output: "IVA esperado nas vendas {{expected}} · Contabilizado {{actual}}",
      review: "Esperado {{expected}} · Registrado {{actual}}",
    },
  },
  xmlValidation: {
    title: "Arquivo XML para envio",
    schema: "Esquema",
    worksheetOutOfPeriod:
      "A planilha segue o modelo DPHv25, válido a partir de julho de 2025. Consulte o formulário do período selecionado.",
  },
  lines: {
    title: "Campos da declaração",
    line: "Linha",
    meaning: "Descrição",
    rate: "Taxa",
    form: {
      deKz81: "Vendas tributadas a 19%",
      deKz86: "Vendas tributadas a 7%",
      deKz41: "Entregas isentas de bens a empresas da UE",
      deKz43: "Outras vendas isentas com direito a dedução (exportações)",
      deKz21: "Serviços a empresas da UE, não tributáveis na Alemanha",
      deKz45:
        "Outras vendas tributadas no estrangeiro (clientes fora da UE, OSS)",
      deKz48: "Vendas isentas sem direito a dedução",
      deKz46: "Serviços de fornecedores da UE (o IVA é pago por você)",
      deKz84: "Outras compras em que você paga o IVA (autoliquidação)",
      deKz66: "IVA dedutível das faturas de fornecedores",
      deKz67: "IVA dedutível nas compras com autoliquidação",
      deKz83: "IVA a pagar ou a reembolsar",
      deKz816: "IVA do ano antes de descontar os adiantamentos",
      deKz846: "Serviços de fornecedores da UE (o IVA é pago por você)",
      deKz877: "Outras compras em que você paga o IVA (autoliquidação)",
      deZeile74: "Total de IVA autoliquidado antes dos pagamentos antecipados",
      eurRevenue: "Total de receitas da atividade",
      eurExpenses: "Total de despesas da atividade",
      eurResult: "Lucro ou prejuízo",
      atKz000: "Valor líquido total de todas as vendas",
      atKz011: "Exportações isentas",
      atKz017: "Entregas isentas de bens a empresas da UE",
      atKz022: "Vendas à taxa normal de 20%",
      atKz029: "Vendas à taxa reduzida de 10%",
      atKz006: "Vendas à taxa reduzida de 13%",
      atKz057: "IVA devido nas compras com autoliquidação",
      atKz060: "Total de IVA dedutível",
      atKz095: "IVA a pagar ou a reembolsar",
      outRate: "Vendas tributadas a {{rate}}%",
      outZero: "Vendas à taxa zero, exportações e vendas isentas",
      reverseCharge: "Compras em que você paga o IVA (autoliquidação)",
      outTotal: "Total de IVA nas vendas",
      inputVat: "IVA dedutível",
      netPayable: "IVA a pagar",
      netRefundable: "IVA a reembolsar",
    },
    base: "Base de cálculo",
    amount: "Valor",
    r01: "Base de cálculo a 19%",
    r02: "IVA a 19%",
    r01a: "Base de cálculo a 5%",
    r02a: "IVA a 5%",
    r03: "Base de cálculo a 23%",
    r04: "IVA a 23%",
    r09: "Base de cálculo da autoliquidação a 19% (você recolhe o imposto)",
    r10: "IVA por autoliquidação a 19%",
    r09a: "Base de cálculo da autoliquidação a 5%",
    r10a: "IVA por autoliquidação a 5%",
    r09b: "Base de cálculo da autoliquidação a 23%",
    r10b: "IVA por autoliquidação a 23%",
    r13: "Operações isentas",
    r14: "inclui fornecimentos de bens dentro da UE (§ 43)",
    r15: "inclui exportações (§§ 46, 47)",
    r17: "Total de IVA sobre vendas",
    r18: "IVA deduzido nas compras à alíquota de 19%",
    r18a: "IVA deduzido nas compras à alíquota de 5%",
    r19: "IVA deduzido nas compras à alíquota de 23%",
    r20: "inclui faturas nacionais com IVA a 19%",
    r20a: "inclui faturas nacionais com IVA a 5%",
    r21: "inclui faturas nacionais com IVA a 23%",
    r24: "Ajustes na base de cálculo (notas de crédito, § 25)",
    r25: "Ajustes no IVA (notas de crédito, § 25)",
    r28: "Correção do IVA deduzido (§ 53)",
    r32: "IVA a pagar",
    r33: "Excedente da dedução (reembolso)",
  },
  sections: {
    title: "Declaração de controle",
    section: "Seção",
    count: "Linhas",
    A1: "A.1 Faturas emitidas para contribuintes do IVA",
    A2: "A.2 Faturas nacionais emitidas com autoliquidação",
    B1: "B.1 Faturas recebidas cujo imposto você recolhe",
    B2: "B.2 Faturas nacionais recebidas com dedução de IVA",
    B31: "B.3.1 Faturas simplificadas recebidas (total)",
    C1: "C.1 Notas de crédito emitidas",
    C2: "C.2 Notas de crédito recebidas",
    D1: "D.1 Receita registrada em caixa fiscal",
    D2: "D.2 Outras operações (clientes sem número de IVA)",
  },
  warnings: {
    direction: {
      sales: "Faturas emitidas",
      posSales: "Vendas no caixa",
      creditNotes: "Notas de crédito",
      purchases: "Contas de fornecedores",
      reverseCharge: "Autoliquidação",
      nonDeductible: "Não dedutível",
    },
    noRate: "sem taxa de IVA",
    rowAmounts: "{{net}} líquidos, {{tax}} de IVA",
    unclassifiedReverseCharge:
      "Antes de declarar, confira a base em EUR e o país do fornecedor em {{count}} lançamentos de autoliquidação.",
    noVatId:
      "A empresa não tem um número de IVA válido cadastrado. Adicione-o nas configurações da empresa antes do envio.",
    taxNumberState:
      "O número fiscal não corresponde ao estado federal da empresa, ou o estado está em falta. Confira ambos nos dados da empresa e criaremos o arquivo para o ELSTER.",
    noTaxId:
      "A empresa não tem número fiscal (Steuernummer) cadastrado. Adicione-o nas configurações da empresa antes do envio pelo ELSTER.",
    customerVatIds:
      "{{count}} faturas de clientes sem número de IVA entram na seção D.2.",
    unmappedRates:
      "{{count}} valores usam uma taxa de IVA sem linha nesta declaração. Eles faltam nos números abaixo.",
    b32Required:
      "O IVA deduzido de faturas simplificadas chegou a 3.000 EUR. Liste as faturas por fornecedor na seção B.3.2 antes do envio.",
    waitingCorrections:
      "Faturas pagas com desconto sem a fatura corrigida: {{count}}. O IVA é devolvido quando ela chegar. Informe-a na fatura.",
    correctionsWithoutDocument:
      "Correções de IVA lançadas sem fatura corrigida: {{count}}. Elas contam nesta declaração, mas não aparecem no demonstrativo de controle.",
    exemptDocuments:
      "{{count}} documentos de venda foram emitidos sem IVA no regime anterior. Lance o IVA de vendas passadas no regime de IVA da empresa; sem isso, ele falta aqui.",
    taxWithoutDocument:
      "Lançamentos com IVA, mas sem fatura no sistema: {{count}}. O imposto deles não está no valor acima. Adicione a fatura ou combine com seu contador como declará-los.",
    missingRates:
      "Falta a taxa de câmbio de {{count}} meses de vendas em moeda estrangeira. Elas não aparecem abaixo. Carregue antes as taxas do BCE.",
  },
  actions: {
    downloadValidatedXml: "Baixar XML validado",
    downloadPortalXml: "Baixar arquivo para o ELSTER",
    copyPortalXml: "Copiar arquivo para o ELSTER",
    downloadDraftXml: "Baixar rascunho XML",
    copyValidatedXml: "Copiar XML validado",
    copyDraftXml: "Copiar rascunho XML",
    downloadEur: "Descarregar o CSV da EÜR",
    openFilings: "Abrir registro de entregas",
    openPortal: "Abrir {{portal}}",
    downloadXml: "Baixar XML",
    downloadCsv: "Baixar CSV",
    openCompanySettings: "Abrir configurações da empresa",
    showXml: "Mostrar XML",
    hideXml: "Ocultar XML",
    copy: "Copiar",
    copied: "Copiado",
    copyError:
      "Não foi possível copiar. Selecione o texto e copie manualmente.",
    openLedgerVat: "Ver IVA no razão contábil",
    openJournal: "Abrir diário contábil",
  },
  back: "Voltar",
  loading: "Preparando rascunho da declaração de IVA…",
  pickCompany:
    "Escolha uma empresa para preparar o rascunho da declaração de IVA.",
  empty: "Nenhum documento relevante neste período.",
  errors: {
    validation: {
      title: "Solicitação inválida",
      description: "Escolha uma empresa e informe um mês ou trimestre válido.",
    },
    unauthorized: {
      title: "Entre para continuar",
      description: "Entre na sua conta para preparar declarações de IVA.",
    },
    forbidden: {
      title: "Sem acesso",
      description: "Você não faz parte dessa empresa.",
    },
    notFound: {
      title: "Empresa não encontrada",
      description: "A empresa não existe ou está inativa.",
    },
    conflict: {
      title: "Conflito",
      description: "Os dados mudaram durante a preparação. Tente de novo.",
    },
    server: {
      title: "Falha ao preparar a declaração",
      description:
        "Não foi possível preparar a declaração de IVA. Tente de novo.",
    },
    network: {
      title: "Erro de rede",
      description: "Confira sua conexão e tente de novo.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Algo deu errado. Tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro.",
    },
  },
  success: {
    title: "Declaração de IVA preparada",
    description:
      "Os campos da declaração e os arquivos exportados refletem os documentos salvos.",
  },
};
