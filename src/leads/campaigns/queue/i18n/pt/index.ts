import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Fila de campanhas",
  description: "Leads ativos em campanhas de e-mail",
  enums: {
    delivery: {
      stuck: "Envios com reserva travada",
      dueNow: "Na hora de enviar",
      overdue: "24 h ou mais de atraso",
      scheduled: "Agendado",
      failed: "Falhou",
      sent: "Enviado",
      opened: "Enviado e aberto",
      clicked: "Enviado com clique",
      unsubscribed: "Inscrição cancelada",
      bounced: "Devolvido",
    },
    emailJourneyVariantFilter: {
      all: "Todos",
      uncensoredConvert: "Conversão sem censura",
      sideHustle: "Renda extra",
      quietRecommendation: "Recomendação discreta",
      signupNurture: "Acompanhamento após o cadastro",
      retention: "Retenção",
      winback: "Reconquista",
      newsletterMay2026: "Newsletter de maio de 2026",
      newsletterNov2026: "Newsletter de novembro de 2026",
    },
    emailCampaignStageFilter: {
      all: "Todas",
    },
    emailCampaignStage: {
      notStarted: "Não iniciada",
      initial: "Primeiro contato",
      followup1: "1º retorno",
      followup2: "2º retorno",
      followup3: "3º retorno",
      nurture: "Relacionamento",
      reactivation: "Reativação",
    },
    campaignType: {
      leadCampaign: "Campanha de leads",
      newsletter: "Newsletter",
      signupNurture: "Acompanhamento após o cadastro",
      retention: "Retenção",
      winback: "Reconquista",
      transactional: "Transacional",
      notification: "Notificação",
      system: "Sistema",
    },
    campaignTypeFilter: {
      all: "Todos",
    },
  },
  get: {
    title: "Fila de campanhas",
    titleShort: "Fila de campanhas",
    description:
      "Consulte a lista paginada de leads ativos em campanhas de e-mail",
    fields: {
      delivery: {
        label: "Status do e-mail",
        description:
          "Leads com e-mail neste status. O intervalo de datas vale para envios, aberturas, cliques, cancelamentos de inscrição, devoluções e falhas.",
        placeholder: "Qualquer status",
      },
      journeyVariant: {
        label: "Variante da sequência",
        description: "Mostra apenas e-mails desta sequência",
        placeholder: "Qualquer sequência",
      },
      stage: {
        label: "Etapa",
        description: "Mostra apenas e-mails desta etapa da campanha",
        placeholder: "Qualquer etapa",
      },
      locale: {
        label: "Idioma e região",
        description:
          "Idioma e região do e-mail (de-DE) ou apenas o idioma (de)",
        placeholder: "Qualquer idioma ou região",
      },
      eventFrom: {
        label: "De",
        description: "Primeiro dia do período de eventos de e-mail",
      },
      eventTo: {
        label: "Até",
        description: "Último dia do período de eventos de e-mail",
      },
      page: {
        label: "Página",
        description: "Número da página",
      },
      pageSize: {
        label: "Itens por página",
        description: "Número de registros por página",
      },
      campaignType: {
        label: "Tipo de campanha",
        description: "Filtre pelo tipo de campanha",
      },
    },
    response: {
      matchedAt: "Último evento correspondente",
      matchedSubject: "Assunto do e-mail correspondente",
      daysOverdue: "Dias de atraso",
      nextSubject: "Assunto do e-mail agendado",
      leadId: "ID do lead",
      leadEmail: "E-mail",
      businessName: "Empresa",
      campaignType: "Tipo de campanha",
      journeyVariant: "Variante da sequência",
      currentStage: "Etapa atual",
      nextScheduledAt: "Próximo e-mail",
      emailsSent: "Enviados",
      emailsOpened: "Abertos",
      emailsClicked: "Com cliques",
      startedAt: "Data de início",
      total: "Total",
      page: "Página",
      pageSize: "Itens por página",
      items: "Itens da fila",
    },
    errors: {
      unauthorized: {
        title: "Acesso restrito",
        description: "Entre na sua conta para ver a fila de campanhas",
      },
      forbidden: {
        title: "Sem permissão",
        description: "Você não tem permissão para ver a fila de campanhas",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível carregar a fila de campanhas",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros inválidos",
      },
    },
    success: {
      title: "Fila carregada",
      description: "A fila de campanhas está disponível",
    },
  },
  widget: {
    matchedEvents:
      "Cada lead aparece uma vez, com o evento mais recente que atende aos filtros.",
    overdueDays: "{{days}} dias de atraso. O e-mail ainda não saiu.",
    titleWithCount: "Fila de campanhas ({{count}})",
    eventWindow: "Eventos de e-mail de {{from}} a {{to}}",
    title: "Fila de campanhas",
    refresh: "Atualizar",
    noData: "A fila de campanhas está vazia",
    emptyDescription:
      "Aqui aparecem os e-mails na fila e os leads em campanhas ativas.",
    back: "Voltar",
    loading: "Carregando fila de campanhas",
    selectedLead: "Lead selecionado",
    clearFilters: "Limpar filtros",
    leadEmpty: "Nenhum item na fila para este lead",
    firstPage: "Ir para a primeira página",
    scheduledFor: "Agendado para {{date}}",
    noScheduledEmail: "Nenhum e-mail agendado",
    deliveryStats:
      "{{sent}} enviados · {{opened}} abertos · {{clicked}} com cliques",
    startedOn: "Início em {{date}}",
    openLead: "Abrir lead",
    openLeadNamed: "Abrir lead {{recipient}}",
    previous: "Anterior",
    next: "Próxima",
    pagination: "Página {{page}} de {{totalPages}} · {{total}} leads",
  },
};
