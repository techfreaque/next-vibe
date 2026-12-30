import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { compliance: "Conformidade", tax: "Impostos" },
  enums: {
    vatTreatment: {
      domestic: "Venda nacional com IVA",
      reverseChargeDomestic: "Autoliquidação nacional",
      euServices: "Serviços para empresa da UE (autoliquidação)",
      euGoods: "Mercadorias para empresa da UE (isento)",
      euTriangular: "Operação triangular na UE (intermediário)",
      export: "Exportação para fora da UE (isento)",
      servicesOutsideEu: "Serviços a clientes fora da UE (sem IVA do vendedor)",
      euOss: "Venda a consumidor da UE com o IVA do país dele (OSS)",
      exempt: "Operação isenta de IVA",
    },
    severity: {
      error: "Bloqueia emissão",
      warning: "Verificar",
      info: "Nota",
    },
  },
  issues: {
    issuerAddressMissing:
      "Adicione rua, cidade e código postal da empresa. As faturas precisam mostrar o endereço completo.",
    issuerRegistrationMissing:
      "Adicione o número de registro da empresa (IČO). Ele precisa constar em todas as faturas.",
    issuerRegistrationInvalid:
      "O número de registro (IČO) não é válido. Ele tem 8 dígitos e um dígito verificador.",
    issuerTaxIdMissing:
      "Adicione o número fiscal (DIČ). Ele precisa constar em todas as faturas.",
    issuerTaxIdInvalid:
      "O número fiscal (DIČ) não é válido. Ele tem 10 dígitos.",
    issuerVatIdMissing:
      "Adicione o número de IVA (IČ DPH). Empresas registradas no IVA precisam imprimi-lo nas faturas.",
    issuerVatIdInvalid:
      "O número de IVA (IČ DPH) não é válido. É SK seguido de 10 dígitos.",
    customerVatIdMissing:
      "Adicione o número de IVA do cliente no endereço de cobrança. Operações com autoliquidação e na UE exigem isso.",
    customerVatIdInvalid: "O número de IVA do cliente não é válido.",
    customerNotForeignEu:
      "Tratamentos da UE exigem um número de IVA do cliente de outro país da UE.",
    customerNotDomestic:
      "A autoliquidação nacional exige um número de IVA do cliente do seu país.",
    treatmentNotAllowed:
      "Este tratamento de IVA não combina com o regime de IVA da empresa. Escolha outro tratamento ou atualize o regime.",
    treatmentRequiresZeroRate:
      "Operações isentas e com autoliquidação não têm IVA. Defina todas as linhas como 0 %.",
    rateNotValidOnDate:
      "A alíquota de {{rate}} % de IVA não vale em {{date}}. Use uma alíquota válida na data da operação.",
    zeroRateWithoutReason:
      "Uma linha está com 0 % de IVA em uma venda nacional. Escolha o tratamento de isenção ou autoliquidação aplicável.",
    issueDeadlinePassed:
      "Emitida {{days}} dias após a operação. O limite legal é de {{limit}} dias.",
    regimeNotElected:
      "Nenhum regime de IVA registrado. O ERP trata a empresa como contribuinte de IVA até você escolher um.",
    chartTemplateMismatch: "O plano de contas não vem do modelo deste país.",
    taxRatesMissing:
      "Faltam as alíquotas de imposto deste país. Adicione-as para que os documentos possam usá-las.",
    taxRatesOutdated:
      "Algumas alíquotas ativas não valem mais hoje. Desative-as ou defina uma data final.",
    fiscalProviderMissing:
      "Vendas em dinheiro e cartão exigem uma caixa registradora eKasa certificada. As vendas no PDV ficam bloqueadas até conectar uma.",
    eInvoicingUpcoming:
      "Faturas eletrônicas estruturadas passam a ser obrigatórias em {{date}}. A exportação Peppol UBL está pronta.",
    vatThresholdNear:
      "O faturamento neste ano civil é de {{turnover}}. O registro no IVA é obrigatório acima de {{threshold}}.",
    vatThresholdExceeded:
      "O faturamento neste ano civil é de {{turnover}}, acima do limite de IVA de {{threshold}}. Faça o registro no IVA.",
  },
  review: {
    title: "Verificação de conformidade por país",
    titleShort: "Verificação de conformidade",
    description:
      "Verifique dados configurados da empresa, regime de IVA, alíquotas de imposto e pendências de configuração para este país.",
    company: {
      label: "Empresa",
      description: "A empresa a verificar",
    },
    disclaimer:
      "Fornecemos a ferramenta, não consultoria tributária. Confira as declarações com seu contador.",
    country: "Regras do país",
    regime: "Regime de IVA",
    findings: "Pendências",
    findingCode: "Pendência",
    findingSeverity: "Gravidade",
    allClear:
      "Nenhuma pendência de configuração encontrada nas verificações deste país.",
    countries: {
      SK: "Eslováquia",
      DE: "Alemanha",
      AT: "Áustria",
      XX: "Genérico (sem regras de país)",
    },
    facts: {
      title: "O que o ERP prepara",
      vatReturn: "Rascunho e exportação da declaração de IVA",
      statements: "Rascunho das demonstrações financeiras do país",
      fiscal: "Recibos fiscais",
      eInvoicing: "Faturamento eletrônico obrigatório a partir de",
      yes: "Disponível",
      no: "Indisponível para este país",
      notRequired: "Não obrigatório",
      required: "Obrigatório, via caixa registradora eKasa certificada",
    },
    actions: {
      company: "Editar dados da empresa",
      regime: "Escolher regime de IVA",
      rates: "Revisar alíquotas de imposto",
      chart: "Configurar plano de contas",
      vatReturn: "Abrir declaração de IVA",
      fiscal: "Abrir configurações fiscais do PDV",
    },
    pickCompany: "Escolha uma empresa para verificar.",
    back: "Voltar",
    loading: "Executando verificações de configuração…",
    errors: {
      validation: {
        title: "Solicitação inválida",
        description: "Escolha uma empresa da qual você faça parte.",
      },
      unauthorized: {
        title: "É preciso entrar",
        description: "Entre para verificar a conformidade.",
      },
      forbidden: {
        title: "Sem acesso",
        description: "Você não faz parte desta empresa.",
      },
      notFound: {
        title: "Empresa não encontrada",
        description: "A empresa não existe ou está inativa.",
      },
      conflict: {
        title: "Conflito",
        description:
          "A empresa foi alterada durante a verificação. Tente de novo.",
      },
      server: {
        title: "Falha na verificação",
        description:
          "Não foi possível executar a verificação de conformidade. Tente de novo.",
      },
      network: {
        title: "Erro de rede",
        description: "Verifique sua conexão e tente de novo.",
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
      title: "Conformidade verificada",
      description: "As pendências refletem os dados atuais da empresa.",
    },
  },
};
