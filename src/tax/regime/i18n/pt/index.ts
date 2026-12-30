import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    validation: {
      title: "Erro de validação",
      description:
        "Confira o país da empresa, o tratamento de IVA e a data de início da vigência.",
    },
    unauthorized: {
      title: "Acesso não autorizado",
      description: "Entre na sua conta para continuar",
    },
    forbidden: {
      title: "Acesso negado",
      description:
        "Apenas proprietários e administradores da empresa podem mudar o regime de IVA.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Empresa não encontrada",
    },
    conflict: {
      title: "Já existe um regime para esta data",
      description: "Esta empresa já tem um regime de IVA para essa data.",
    },
    server: {
      title: "Erro no servidor",
      description: "Ocorreu um erro interno",
    },
    network: {
      title: "Erro de rede",
      description: "Ocorreu um erro de rede",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações pendentes",
    },
  },
  reviewDescription:
    "Veja quais regras de IVA se aplicam a esta empresa na data selecionada.",
  view: "Consultar regime de IVA",
  asOf: "Na data de",
  change: "Alterar regime tributário",
  regimes: {
    standard: "IVA padrão",
    german: "Alemanha: pequenas empresas (§ 19 UStG)",
    austrian: "Áustria: pequenas empresas (§ 6 Abs. 1 Z 27 UStG)",
    slovak: "Eslováquia: empresa sem registro de IVA",
    slovakSection7:
      "Eslováquia: registro de IVA pelo § 7 (sem condição de contribuinte)",
    slovakSection7a:
      "Eslováquia: registro de IVA pelo § 7a (sem condição de contribuinte)",
  },
  title: "Regime de IVA da empresa",
  description:
    "Escolha como aplicar o IVA aos documentos a partir de uma data.",
  company: "Empresa",
  from: "Vigência a partir de",
  save: "Salvar regime tributário",
  regime: "Tratamento de IVA",
  saved: "O regime tributário vale a partir da data selecionada.",
  conflict: "Escolha outra data ou revise o regime já escolhido.",
  foreign:
    "Consulte seu assessor fiscal sobre serviços no exterior. A autoliquidação pode se aplicar mesmo com a isenção para pequenas empresas.",
  saleConflict:
    "O IVA sobre vendas entra em conflito com a isenção da empresa. Revise os itens antes de emitir a fatura.",
  choose: "Escolha um tratamento de IVA",
  back: "Voltar",
  appliesOn: "Tratamento de IVA em {{date}}",
  invoiceText: "Texto nas faturas",
  savedTitle: "{{regime}} vale a partir de {{date}}",
  pickCompany: {
    title: "Escolha uma empresa",
    message:
      "Veja quais regras de IVA se aplicam às faturas da empresa na data que você escolher.",
  },
  hints: {
    standard:
      "As faturas cobram IVA conforme as alíquotas da empresa. O IVA pago a fornecedores é dedutível.",
    german: "As faturas saem sem IVA e informam a isenção do § 19 UStG.",
    austrian:
      "As faturas saem sem IVA e informam a isenção austríaca para pequenas empresas.",
    slovak: "As faturas saem sem IVA porque a empresa não tem registro de IVA.",
    slovakSection7:
      "As faturas nacionais saem sem IVA. Nas compras de bens da UE acima do limite, você recolhe o imposto com seu número eslovaco de IVA.",
    slovakSection7a:
      "As faturas nacionais saem sem IVA. Para serviços prestados a empresas da UE, aplica-se a autoliquidação com seu número eslovaco de IVA.",
  },
  restate: {
    label: "Lançar o IVA de vendas passadas",
    hint: "As vendas faturadas sem IVA neste período já têm o imposto no preço. As faturas emitidas não mudam.",
    dryRun: "Mostrar só o efeito",
    dryRunHint: "Calcula tudo e não altera nada.",
    title: "Vendas passadas",
    previewTitle: "Prévia: {{documents}} vendas passadas",
    appliedTitle: "IVA lançado de {{documents}} vendas passadas",
    openTitle: "{{documents}} vendas passadas ainda sem IVA",
    openHint: "Salve de novo com “Lançar o IVA de vendas passadas” ativado.",
    unchanged: "Nada foi alterado.",
    own: "{{count}} compras do proprietário ficam de fora.",
    documents: "Vendas",
    gross: "Pago",
    vat: "IVA incluído",
    total: "Total",
    basis: {
      home: "País do vendedor",
      euConsumerBelowThreshold: "Consumidores da UE abaixo de 10.000 EUR",
      euConsumerOss: "Consumidores da UE com o IVA do país deles (OSS)",
      euBusiness: "Empresas da UE (autoliquidação)",
      outsideEu: "Fora da UE",
      countryUnknown: "País desconhecido, IVA do vendedor",
    },
    blocked: {
      noRules: "Não há regras de IVA para o país da empresa.",
      exchangeRate: "Falta a taxa de câmbio de uma das vendas.",
      accounts:
        "Uma venda não tem lançamento de receita, ou faltam no plano de contas as contas de receita com IVA.",
      periodClosed: "Um período contábil dessas vendas está fechado.",
    },
  },
};
