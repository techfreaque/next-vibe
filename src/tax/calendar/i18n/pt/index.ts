import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Calendário de Obrigações Fiscais",
  titleShort: "Calendário Fiscal",
  description:
    "Prazos fiscais legais guiados pelo perfil do país, verificação de declarações registradas e atalhos diretos para rascunhos.",
  companyId: {
    label: "Empresa",
    description: "Empresa para gerar o calendário fiscal",
    placeholder: "Selecionar empresa",
  },
  asOfDate: {
    label: "Data de referência",
    description: "Data base para cálculo de status dos vencimentos (UTC)",
    placeholder: "AAAA-MM-DD",
  },
  horizonDays: {
    label: "Horizonte (dias)",
    description: "Dias à frente para projetar obrigações fiscais (30–400)",
    placeholder: "120",
  },
  tags: {
    tax: "Impostos",
    calendar: "Calendário Fiscal",
    compliance: "Conformidade",
  },
  response: {
    company: "Empresa",
    country: "Perfil de país",
    genericProfile: "Perfil fiscal geral (prazos estimados)",
    taxRegime: "Regime tributário",
    asOfDate: "Data de referência",
    horizonDays: "Horizonte (dias)",
    windowFrom: "Início da janela",
    windowTo: "Fim da janela",
    disclaimer: "Aviso legal",
    total: "Total de obrigações",
    overdueCount: "Atrasadas",
    dueSoonCount: "Próximo do vencimento",
    upcomingCount: "Próximas",
    preparedCount: "Preparadas",
    filedCount: "Entregues",
    id: "ID da obrigação",
    kind: "Obrigação",
    periodLabel: "Período",
    periodFrom: "Início do período",
    periodTo: "Fim do período",
    statutoryDate: "Data legal",
    dueDate: "Vencimento",
    shiftedFromWeekend: "Ajuste de fim de semana",
    daysUntilDue: "Dias restantes",
    status: "Status",
    filingId: "ID da declaração",
    submittedAt: "Entregue em",
    receiptReference: "Referência do recibo",
    toolAlias: "Ferramenta",
    formCode: "Formulário",
    ruleNote: "Regra legal",
  },
  disclaimer:
    "Calendário de planejamento baseado nas regras legais padrão. Confirme prorrogações, opções trimestrais e feriados com seu contador.",
  kinds: {
    VAT_RETURN: "Declaração de IVA",
    VAT_CONTROL_STATEMENT: "Declaração de Controle de IVA",
    EC_SALES_LIST: "Declaração Recapitulativa UE",
    ANNUAL_INCOME_TAX: "Declaração Anual de Imposto de Renda",
    FINANCIAL_STATEMENTS: "Demonstrações Financeiras Anuais",
    QUARTERLY_TAX_ADVANCE: "Adiantamento Fiscal Trimestral",
  },
  statuses: {
    OVERDUE: "Atrasada",
    DUE_SOON: "Vence em breve",
    PREPARED: "Preparada",
    UPCOMING: "Próxima",
    FILED: "Entregue",
  },
  widget: {
    back: "Voltar",
    selectCompany: "Selecione uma empresa para ver o calendário fiscal.",
    selectCompanyHint:
      "Os prazos adaptam-se ao perfil do país e ao regime tributário ativo.",
    windowRange: "Janela: {{from}} – {{to}}",
    disclaimerTitle: "Aviso de planejamento",
    filterAll: "Todas ({{count}})",
    filterAction: "Ação necessária ({{count}})",
    filterFiled: "Entregues ({{count}})",
    colObligation: "Obrigação",
    colPeriod: "Período",
    colDueDate: "Vencimento",
    colStatus: "Status",
    colAction: "Ação",
    weekendShifted:
      "O prazo de {{statutory}} foi adiado por cair no fim de semana.",
    daysOverdue: "Venceu há {{days}}",
    dueToday: "Vence hoje",
    filedOn: "Entregue {{date}}",
    emptyFiltered:
      "Nenhuma obrigação fiscal corresponde ao filtro selecionado.",
    openDraft: "Abrir rascunho",
    openFilings: "Ver declarações",
    downloadCsv: "Baixar CSV",
    copyCsv: "Copiar CSV",
    copiedCsv: "Copiado",
    copyFailed: "Falha ao copiar",
    horizonPreset: "{{days}} dias",
  },
  errors: {
    unauthorized: {
      title: "Não autorizado",
      description: "Faça login para ver o calendário fiscal.",
    },
    forbidden: {
      title: "Acesso negado",
      description:
        "Você não tem permissão para ver o calendário fiscal desta empresa.",
    },
    validation: {
      title: "Parâmetros inválidos",
      description:
        "Informe empresa, data e horizonte válidos entre 30 e 400 dias.",
    },
    notFound: {
      title: "Empresa não encontrada",
      description: "A empresa solicitada não foi encontrada.",
    },
    conflict: {
      title: "Conflito",
      description:
        "Não foi possível concluir a solicitação do calendário fiscal.",
    },
    server: {
      title: "Erro no servidor",
      description: "Falha ao calcular o calendário de obrigações fiscais.",
    },
    network: {
      title: "Erro de rede",
      description: "Não foi possível conectar ao servidor.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Ocorreu um erro inesperado ao gerar o calendário fiscal.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Existem alterações não salvas neste formulário.",
    },
  },
  success: {
    title: "Calendário fiscal carregado",
    description: "Obrigações fiscais calculadas com sucesso.",
  },
};
