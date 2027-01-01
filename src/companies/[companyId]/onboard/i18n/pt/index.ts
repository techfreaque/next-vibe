import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    chart: {
      DE_SKR03: "SKR03",
      DE_SKR04: "SKR04",
    },
    country: {
      AT: "Áustria (AT)",
      DE: "Alemanha (DE)",
      XX: "Plano genérico (defina as alíquotas manualmente)",
      SK: "Eslováquia (SK)",
    },
  },
  tags: {
    companies: "Empresas",
    onboard: "Configuração inicial",
    setup: "Configuração",
  },
  post: {
    title: "Configurar contabilidade",
    titleShort: "Configurar contabilidade",
    description:
      "Configure o plano de contas e prepare as contas de caixa e bancos para receber lançamentos.",
    companyId: { label: "Empresa", description: "Empresa" },
    chart: "Plano de contas",
    country: {
      genericPreview:
        "Adiciona um plano genérico. Defina as alíquotas antes de emitir faturas.",
      regionalPreview:
        "Usa o plano de contas e as alíquotas de IVA predefinidas para o país.",
      label: "Modelo contábil",
      description:
        "Escolha Áustria ou Alemanha se a empresa estiver registrada em um desses países. Para os demais, use o plano genérico.",
      placeholder: "Escolha um modelo",
    },
    period: {
      title: "Primeiro período contábil",
      open: "Abrir este período durante a configuração",
      description:
        "O padrão é o mês atual. Altere as datas para usar um período personalizado ou anual.",
      name: "Nome do período",
      start: "Data inicial",
      end: "Data final",
      proposal: "Período sugerido {{name}}, de {{start}} a {{end}}",
      kept: "Seu calendário fiscal atual será mantido.",
      invalid:
        "Informe um nome para o período e uma data final igual ou posterior à inicial.",
      opened: "O período {{name}} está aberto para lançamentos.",
      view: "Ver períodos contábeis",
      viewHint: "Confira seu calendário fiscal.",
      createHint: "Defina as datas antes de efetivar o primeiro lançamento.",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira todos os campos.",
      },
      unauthorized: {
        title: "Sessão não iniciada",
        description: "Entre para configurar a contabilidade de uma empresa.",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Esta ação exige acesso de administrador.",
      },
      conflict: {
        title: "O plano atual usa o modelo de outro país",
        description: "Revise o plano atual antes de trocar o modelo contábil.",
      },
      profileMismatch:
        "Escolha o modelo contábil do país indicado no perfil da empresa.",
      server: {
        title: "Erro no servidor",
        description: "Não foi possível concluir a configuração.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: { title: "Erro de rede", description: "Confira sua conexão." },
      notFound: {
        title: "Empresa não encontrada",
        description: "Esta empresa não existe.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas.",
      },
    },
    success: {
      title: "Contabilidade configurada",
      description:
        "O plano de contas está pronto. Agora você pode abrir um período e começar a criar documentos.",
    },
    widget: {
      books: "Configuração contábil",
      setupCounts:
        "Contas prontas {{accounts}} · Alíquotas adicionadas {{rates}}",
      invoiceHint:
        "Prepare um rascunho para esta empresa. Você pode revisá-lo antes de emitir a fatura.",
      submit: "Configurar contabilidade",
      company: "Empresa: {{name}}",
      back: "Voltar",
      cashAndBankReady:
        "As contas de caixa e bancos já podem receber lançamentos.",
      nextHint: "Abra um período contábil antes de efetivar lançamentos.",
      period: "Criar período",
      invoice: "Criar rascunho de fatura",
    },
    response: {
      accountsCreated: "Contas adicionadas",
      accountsSkipped: "Contas existentes",
      taxRatesCreated: "Alíquotas adicionadas",
      cashAccountId: "ID da conta de caixa",
      bankAccountId: "ID da conta bancária",
      success: "Sucesso",
    },
  },
};
