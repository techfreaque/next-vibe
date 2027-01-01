import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pagamentos",
  subCategory: "Condições de pagamento",
  tags: {
    paymentTerms: "condições de pagamento",
  },
  defaults: {
    immediate: "À vista",
    days14: "14 dias",
    days30: "30 dias",
    days30Discount2: "30 dias, 2% de desconto até 10 dias",
    half30: "50% de entrada, 50% em 30 dias",
  },
  describe: {
    now: "{{percent}}% à vista",
    days: "{{percent}}% em {{days}} dias",
    endOfMonth: "{{percent}}% no fim do mês após {{days}} dias",
    discount: "{{discount}}% de desconto para pagamento em até {{days}} dias",
  },
  schedule: {
    heading: "Condições de pagamento: {{name}}",
    instalment: "{{amount}} com vencimento em {{date}}",
    discount:
      "Pague {{amount}} até {{date}} ({{percent}}% de desconto por pagamento antecipado)",
  },
  fields: {
    companyId: {
      label: "Empresa",
      description: "A empresa à qual estas condições de pagamento pertencem.",
      placeholder: "Escolha uma empresa",
    },
    termId: {
      label: "Condições de pagamento",
      description: "As condições de pagamento que você quer alterar.",
    },
    name: {
      label: "Nome",
      description:
        "Aparece nas faturas e nas listas de seleção, por exemplo 30 dias.",
      placeholder: "30 dias",
    },
    note: {
      label: "Texto nos documentos",
      description:
        "Impresso nas faturas. Deixe em branco para imprimir as parcelas.",
      placeholder: "Pagamento em 30 dias, sem desconto.",
    },
    lines: {
      label: "Parcelas",
      description:
        "Cada parcela é uma parte do total que vence após um número de dias. As partes somam 100%.",
    },
    percent: { label: "Parte (%)" },
    days: { label: "Dias" },
    endOfMonth: { label: "Fim do mês" },
    discountPercent: { label: "Desconto (%)" },
    discountDays: { label: "Prazo do desconto (dias)" },
  },
  response: {
    id: "ID",
    name: "Nome",
    summary: "Parcelas",
    note: "Texto nos documentos",
    isActive: "Ativa",
    isDefault: "Padrão",
    canWrite: "Pode editar",
    lineCount: "Parcelas",
  },
  list: {
    title: "Condições de pagamento",
    titleShort: "Condições de pagamento",
    description:
      "Prazos, parcelas e descontos por pagamento antecipado usados nas suas faturas.",
    success: {
      title: "Condições de pagamento carregadas",
      description: "As condições de pagamento da empresa estão listadas.",
    },
    widget: {
      add: "Nova condição de pagamento",
      edit: "Editar",
      archive: "Arquivar",
      empty: "Nenhuma condição de pagamento ainda.",
      standardBadge: "Padrão",
    },
  },
  create: {
    title: "Nova condição de pagamento",
    titleShort: "Nova condição",
    description:
      "Defina as parcelas e, se quiser, um desconto por pagamento antecipado.",
    success: {
      title: "Condição de pagamento criada",
      description: "Escolha-a em um contato ou em uma fatura.",
    },
  },
  update: {
    title: "Editar condição de pagamento",
    titleShort: "Editar condição",
    description:
      "As alterações valem para novas faturas. Faturas já emitidas mantêm seus vencimentos.",
    success: {
      title: "Condição de pagamento salva",
      description: "As novas faturas usam a condição alterada.",
    },
  },
  archive: {
    title: "Arquivar condição de pagamento",
    titleShort: "Arquivar",
    description: "Oculta esta condição nas listas de seleção.",
    success: {
      title: "Condição de pagamento arquivada",
      description: "Ela não aparece mais nas listas de seleção.",
    },
    widget: {
      consequence:
        "Contatos que usam esta condição continuam com ela até você escolher outra. Faturas já emitidas não mudam.",
    },
  },
  lineEditor: {
    add: "Adicionar parcela",
    remove: "Remover",
    total: "Total: {{percent}}%",
  },
  widget: {
    back: "Voltar",
    cancel: "Cancelar",
    create: "Criar",
    save: "Salvar",
  },
  errors: {
    sumNot100: "As partes das parcelas precisam somar exatamente 100%.",
    discountDays:
      "O prazo do desconto não pode passar do prazo de vencimento da parcela.",
    termNotFound: "Esta condição de pagamento não existe nesta empresa.",
    noCompany: "Você ainda não faz parte de nenhuma empresa.",
    validation: {
      title: "Confira os dados",
      description:
        "Alguns valores estão faltando ou fora do intervalo permitido.",
    },
    network: {
      title: "Erro de rede",
      description: "Não foi possível conectar ao servidor. Tente de novo.",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Entre na sua conta para gerenciar condições de pagamento.",
    },
    forbidden: {
      title: "Sem acesso",
      description:
        "Seu papel nesta empresa não permite alterar condições de pagamento.",
    },
    notFound: {
      title: "Não encontrada",
      description: "Esta condição de pagamento não existe nesta empresa.",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível processar a condição de pagamento.",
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
      description:
        "A condição de pagamento foi alterada nesse meio tempo. Recarregue e tente de novo.",
    },
  },
  missedDiscount: {
    late: "O desconto terminou em {{date}} e o pagamento chegou depois. O resto continua em aberto.",
    short:
      "Foi pago menos do que o necessário para o desconto. O resto continua em aberto.",
  },
};
