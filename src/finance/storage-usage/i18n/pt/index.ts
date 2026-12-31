import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    storageProjectedBytes: "Armazenamento previsto em 12 meses",
    storageProjectedCost: "Custo mensal de armazenamento em 12 meses",
    storageCostNow: "Custo mensal de armazenamento hoje",
    storageQuota: "Limite de armazenamento",
  },
  title: "Espaço usado e custo",
  titleShort: "Armazenamento",
  description:
    "Consulte os arquivos armazenados pela sua empresa e estime o custo de armazenamento.",
  submit: "Atualizar relatório",
  success: "Armazenamento calculado",
  noPrice: "Custo indisponível sem tarifa",
  noFiles: "Nenhum arquivo armazenado ainda.",
  duplicateNote:
    "Cópias adicionais em anexos ativos: {{count}} ({{size}}). Anexos removidos continuam ocupando espaço até a exclusão definitiva.",
  unknown: "Desconhecido",
  loading: "Carregando o relatório…",
  estimates: "Estimativas de custo e capacidade",
  scope:
    "As três categorias entram no total. O relatório soma os tamanhos dos arquivos sem contar backups nem o espaço adicional do banco de dados.",
  growthScope:
    "O último mês está incompleto. O relatório conta apenas arquivos ainda armazenados no momento da medição.",
  usage: "{{size}} · Arquivos: {{count}}",
  growthRow:
    "Adicionado: {{added}} ({{count}} arquivos) · Armazenado: {{total}}",
  fileRow: "{{store}} · {{date}} · {{size}}",
  utc: "{{time}} UTC",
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
    snapshotAt: "Medição em",
    currencyPlaceholder: "Moeda da empresa",
    moreOptions: "Tarifa e limite de armazenamento",
    companyId: "Empresa",
    pricePerGbMonth: "Preço por GiB por mês",
    pricePerGbMonthHelp:
      "Informe a tarifa para estimar o custo mensal dos arquivos do relatório.",
    priceCurrency: "Moeda do preço",
    priceCurrencyHelp: "Vazio: moeda da empresa.",
    quotaMb: "Limite de armazenamento (MiB)",
    quotaMbHelp:
      "Opcional. Avisa a partir de 80 % e mostra quando o limite será atingido.",
    reportCompanyName: "Empresa",
    totalBytes: "Total armazenado",
    totalFiles: "Arquivos",
    stores: "Resumo do armazenamento",
    store: "Tipo",
    files: "Arquivos",
    size: "Tamanho",
    duplicateBytes: "Cópias duplicadas",
    duplicateFiles: "Arquivos duplicados",
    growth: "Arquivos mantidos adicionados por mês",
    month: "Mês",
    addedFiles: "Arquivos novos",
    addedBytes: "Adicionado",
    cumulativeBytes: "Armazenado até esse mês",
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
