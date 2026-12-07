import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Declaração recapitulativa de IVA",
  description:
    "Confira as vendas dentro da UE por número de IVA do destinatário e tipo de operação.",
  company: "Empresa",
  coverage:
    "O relatório cobre as faturas emitidas. Concilie à parte as operações declaráveis registradas em outras fontes.",
  chooseCompany: "Selecione a empresa cujas vendas deseja conferir.",
  jurisdiction: "Jurisdição fiscal",
  period: "Período da declaração",
  periodFormat: "Informe um mês (2026-10) ou trimestre (2026-Q4).",
  issuer: "Número de IVA do emitente",
  loaded: "Declaração recapitulativa carregada",
  back: "Voltar",
  vatReturn: "Declaração de IVA",
  dateRange: "De {{from}} a {{to}}",
  filingVatId: "Número de IVA do emitente {{vatId}}",
  groups: "Vendas por destinatário",
  unresolved: "Faturas a conferir",
  noGroups: "Nenhuma venda classificada neste período",
  vies: "Os números de IVA vêm das faturas emitidas. A verificação no VIES está pendente.",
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
    unresolved: "Resolva as pendências antes de preparar o XML.",
    empty: "Não há itens a declarar para este número de IVA e período.",
    roundingReview:
      "O saldo dessas operações é zero ou resulta em zero euros após o arredondamento. Confira os comprovantes antes de entregar a declaração manualmente.",
    profile:
      "Para este país, é possível conferir as faturas. O XML oficial não está disponível.",
    jurisdiction: "A empresa não tem uma jurisdição fiscal da UE configurada.",
    period: "O formulário oficial não está disponível para o período.",
    frequency:
      "Confira a frequência de entrega e o registro de IVA no período.",
    open: "O período selecionado ainda está em aberto.",
    schema: "O esquema XML oficial da Eslováquia não está disponível.",
  },
  issues: {
    snapshot: "Faltam os dados fiscais registrados na emissão da fatura.",
    original:
      "A fatura original ou seu vínculo com a nota de crédito está ausente ou inconsistente.",
    issuer:
      "O número de IVA ou o país de registro do emitente está ausente ou inconsistente.",
    recipient:
      "O número de IVA do destinatário está ausente ou fora do regime europeu aplicável à operação.",
    regime:
      "O tratamento do IVA é incompatível com o regime vigente na data do fornecimento.",
    void: "Uma fatura emitida foi cancelada. Confira o ajuste tributário correspondente.",
    notice:
      "Falta comprovar a data em que o destinatário recebeu a comunicação sobre a correção.",
    amount: "O total da fatura não bate com a soma dos itens sem IVA.",
    currency: "Falta o comprovante da conversão legal para euros.",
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
