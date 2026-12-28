import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Declaração recapitulativa de IVA",
  description:
    "Vendas a empresas de outros países da UE, uma linha por NIF do cliente.",
  company: "Empresa",
  coverage:
    "Só contam as faturas emitidas aqui. Acrescente as vendas registadas noutro lado.",
  chooseCompany: "Selecione a empresa cujas vendas deseja conferir.",
  jurisdiction: "Jurisdição fiscal",
  period: "Período da declaração",
  periodFormat: "Informe um mês (2026-10) ou trimestre (2026-Q4).",
  issuer: "O seu NIF, se tiver vários",
  loaded: "Declaração recapitulativa carregada",
  back: "Voltar",
  vatReturn: "Declaração de IVA",
  dateRange: "De {{from}} a {{to}}",
  filingVatId: "Vendido com o NIF {{vatId}}",
  groups: "Vendas por destinatário",
  unresolved: "Faturas a conferir",
  noGroups: "Sem vendas a empresas da UE neste período",
  vies: "Os NIF vêm das faturas. Não foram verificados no registo da UE (VIES).",
  originalInvoice: "Fatura original",
  tags: {
    tax: "Tributos",
    eu: "Vendas dentro da UE",
  },
  categories: {
    goods: "Fornecimento de bens dentro da UE",
    services: "Serviços com inversão do sujeito passivo",
    triangular: "Operações triangulares",
  },
  availability: {
    review: "Após conferir os documentos, você pode preparar o XML eslovaco.",
    unresolved:
      "Resolva primeiro as faturas abaixo; depois pode preparar o ficheiro XML.",
    empty: "Nada a declarar neste período.",
    roundingReview:
      "O saldo dessas operações é zero ou resulta em zero euros após o arredondamento. Confira os comprovantes antes de entregar a declaração manualmente.",
    profile:
      "Para este país tem aqui os valores e entrega-os no site das finanças. Não há ficheiro pronto.",
    jurisdiction: "A empresa não tem uma jurisdição fiscal da UE configurada.",
    period: "O formulário oficial não está disponível para o período.",
    frequency:
      "Confira a frequência de entrega e o registro de IVA no período.",
    open: "O período selecionado ainda está em aberto.",
    schema: "O esquema XML oficial da Eslováquia não está disponível.",
  },
  issues: {
    snapshot: "Faltam os dados fiscais guardados na emissão desta fatura.",
    original:
      "Esta nota de crédito não está claramente ligada à fatura que corrige.",
    issuer: "Falta o seu NIF ou o país nesta fatura, ou não coincidem.",
    recipient: "Falta o NIF do cliente ou não serve para uma venda na UE.",
    regime:
      "O tratamento do IVA é incompatível com o regime vigente na data do fornecimento.",
    void: "Uma fatura emitida foi cancelada. Confira o ajuste tributário correspondente.",
    notice:
      "Falta comprovar a data em que o destinatário recebeu a comunicação sobre a correção.",
    amount: "O total da fatura não coincide com as linhas sem IVA.",
    currency: "Falta a taxa de câmbio para euros desta fatura.",
    advance:
      "Foi registrado um adiantamento por um serviço. Confira os valores tributáveis e as datas.",
    taxPoint: "Faltam provas da data em que o IVA se tornou exigível.",
  },
  filing: {
    title: "Preparar XML eslovaco",
    description:
      "Crie a declaração original SVDPHv20 com base nas faturas conferidas.",
    reference: "Referência da documentação de conciliação",
    confirm:
      "Conciliei a primeira declaração para este registro de IVA e período.",
    checklist:
      "Confira os registros de IVA nas datas aplicáveis, as provas de fornecimento, os avisos de correção, os adiantamentos de serviços e a frequência de entrega. Concilie também as operações fora do faturamento. Use o formulário oficial para estoques à ordem, transferências de bens próprios, representação fiscal e retificações.",
    download: "Baixar XML",
    copy: "Copiar XML",
    copied: "XML copiado",
    copyError: "Não foi possível copiar o XML",
    ready: "XML SVDPHv20 validado",
    evidence: "Documentação da declaração",
    prepare: "Validar e preparar XML",
  },
  errors: {
    validation:
      "Confira o período, o número de IVA e a documentação da declaração.",
    unauthorized: "Entre para consultar a declaração recapitulativa.",
    forbidden: "Você não tem acesso a esta empresa ou a esta operação.",
    notFound: "Empresa indisponível.",
    conflict: "A documentação mudou. Recarregue o relatório.",
    server: "Não foi possível preparar a declaração recapitulativa.",
    network: "Confira sua conexão e tente novamente.",
    unknown: "Não foi possível concluir a solicitação.",
    unsaved: "Há alterações não salvas.",
    tooMany: "A seleção inclui faturas demais.",
    review: "Confirme a conciliação e informe a referência da documentação.",
    xml: "O XML não passou na validação do esquema oficial. Nenhum arquivo foi gerado.",
  },
};
