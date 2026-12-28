import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Espaço usado e custo",
  titleShort: "Armazenamento",
  description:
    "Quanto espaço seus recibos, documentos originais e anexos ocupam, quão rápido isso cresce e quanto custa por mês.",
  submit: "Ver armazenamento",
  success: "Armazenamento calculado",
  noPrice: "Informe um preço",
  noFiles: "Nenhum arquivo armazenado ainda.",
  duplicateNote:
    "{{count}} anexos são cópias idênticas de outro arquivo ({{size}}). Remova-os nos respectivos registros para liberar espaço.",
  tags: {
    storage: "Armazenamento",
    costs: "Custos",
  },
  enums: {
    store: {
      originals: "Documentos contábeis originais",
      attachments: "Anexos",
      deletedAttachments:
        "Anexos removidos (mantidos para a trilha de auditoria)",
    },
    quota: {
      noQuota: "Sem limite definido",
      ok: "Dentro do limite",
      near: "Perto do limite",
      over: "Acima do limite",
    },
  },
  fields: {
    currencyPlaceholder: "Moeda da empresa",
    moreOptions: "Mais opções",
    companyId: "Empresa",
    pricePerGbMonth: "Preço por GB por mês",
    pricePerGbMonthHelp:
      "Quanto seu provedor de armazenamento cobra, incluindo backups. Vazio: só tamanhos, sem custo.",
    priceCurrency: "Moeda do preço",
    priceCurrencyHelp: "Vazio: moeda da empresa.",
    quotaMb: "Limite de armazenamento (MB)",
    quotaMbHelp:
      "Opcional. Avisa a partir de 80 % e mostra quando o limite será atingido.",
    reportCompanyName: "Empresa",
    totalBytes: "Total armazenado",
    totalFiles: "Arquivos",
    stores: "Por tipo",
    store: "Tipo",
    files: "Arquivos",
    size: "Tamanho",
    duplicateBytes: "Cópias duplicadas",
    duplicateFiles: "Arquivos duplicados",
    growth: "Crescimento por mês",
    month: "Mês",
    addedFiles: "Arquivos novos",
    addedBytes: "Adicionado",
    cumulativeBytes: "Total no fim do mês",
    averageMonthlyGrowthBytes: "Crescimento médio mensal (últimos 6 meses)",
    projectedBytes12Months: "Previsto em 12 meses",
    monthlyCost: "Custo mensal atual",
    projectedMonthlyCost12Months: "Custo mensal em 12 meses",
    usedPercent: "Limite usado",
    quotaStatus: "Limite",
    monthsUntilFull: "Meses até atingir o limite",
    largestFiles: "Maiores arquivos",
    filename: "Arquivo",
    storedAt: "Armazenado em",
  },
  errors: {
    validation: {
      title: "Confira os dados",
      description: "Alguns valores estão faltando ou são inválidos.",
    },
    network: {
      title: "Problema de conexão",
      description: "A solicitação não chegou ao servidor. Tente de novo.",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Entre para ver o espaço usado.",
    },
    forbidden: {
      title: "Sem acesso",
      description: "Seu papel nesta empresa não permite isso.",
    },
    notFound: {
      title: "Não encontrado",
      description: "A empresa não existe aqui.",
    },
    server: {
      title: "Erro no servidor",
      description: "O cálculo falhou. Tente mais tarde.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Algo deu errado. Tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro.",
    },
    conflict: {
      title: "Conflito",
      description: "Os dados mudaram durante a leitura. Tente de novo.",
    },
  },
};
